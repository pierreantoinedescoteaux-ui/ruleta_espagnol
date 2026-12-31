"""Build the knowledge base: PROPOSE with the 2B model (row reading), VERIFY with the 4B model (concrete sentences).
usage: build.py OUT.json split[,split...]   (resumable: every answer is cached in cache.db)"""
import json, os, re, sys, time
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lexicon as X, relations as K, questions as Q
from witness import Witness
MD = os.environ.get('MODELS', os.path.expanduser('~/k/models')); CACHE = os.environ.get('CACHE', os.path.expanduser('~/k/cache.db'))
SMALL, BIG = f'{MD}/gemma-4-E2B-it-Q4_0.gguf', f'{MD}/gemma-4-E4B-it-Q4_0.gguf'
ESTAR = "Completa con un estado pasajero normal.\nLa puerta está abierta\nEl niño está enfermo\nLa sopa está fría\nLas camisas están sucias\nEl banco está cerrado\nLos zapatos están rotos\nLa botella está vacía\n"
SER = "Completa con una cualidad normal.\nEl elefante es grande\nLa nieve es blanca\nLos limones son amargos\nLa película es interesante\nEl martillo es duro\nLas flores son bonitas\nEl avión es rápido\n"
CAUSE = ("Completa con lo que uno hace por esa razón.\nLa puerta está abierta, así que la voy a cerrar\nEl abuelo está solo, así que lo voy a visitar\nLas camisas están sucias, así que las voy a lavar\n"
         "El teléfono está dañado, así que lo voy a arreglar\nLa habitación está libre, así que la voy a reservar\nLos zapatos son caros, así que no los voy a comprar\n")
PLACE = ("Completa con lo que uno hace normalmente en ese lugar.\nVoy al banco para sacar dinero\nVoy a la playa para nadar\nVoy a la peluquería para cortarme el pelo\nVoy a la oficina para trabajar\nVoy al taller para arreglar el carro\nVoy al bar para tomar una cerveza\n")
NEED = ("Completa con la cosa necesaria.\nPara cortar el pan necesito el cuchillo\nPara abrir la botella necesito el abridor\nPara escribir una carta necesito el papel\nPara nadar necesito la piscina\nPara tomar una foto necesito la cámara\nPara dormir necesito la cama\nPara viajar al extranjero necesito el pasaporte\n")
MOOD = ("Completa con lo que uno hace por ese motivo.\nEstoy sucio, así que voy a ducharme\nEstoy solo, así que voy a llamar a un amigo\nEstoy borracho, así que no voy a manejar\nEstoy dormido, así que voy a tomar un café\nEstoy perdido, así que voy a mirar el mapa\n")
CHECK = K.PHRASE_H.rstrip('\n') + ("\nLa sopa está fría. → sí\nLa mesa está enferma. → no\nEl limón es amargo. → sí\nLa piedra es simpática. → no\nLa ventana está casada. → no\nLos zapatos están rotos. → sí\n"
 "La puerta está abierta, así que la voy a cerrar. → sí\nLa sopa está fría, así que la voy a leer. → no\nLas camisas están sucias, así que las voy a lavar. → sí\nLa habitación está libre, así que la voy a beber. → no\n"
 "Voy a la playa para nadar. → sí\nVoy a la playa para cocinar el examen. → no\nVoy al banco para sacar dinero. → sí\nVoy al dentista para comprar pan. → no\n"
 "Necesito el cuchillo para cortar el pan. → sí\nNecesito el sombrero para abrir la puerta. → no\nNecesito el pasaporte para viajar. → sí\nNecesito la lluvia para escribir una carta. → no\n"
 "Estoy solo, así que voy a llamar a un amigo. → sí\nEstoy enfermo, así que voy a correr un maratón. → no\n")
SHOP = "Completa con el lugar donde se compra normalmente.\nCompro el queso en la tienda\nCompro el billete en la estación\nCompro la camisa en el centro comercial\nCompro la medicina en la farmacia\nCompro las flores en la floristería\nCompro el martillo en la ferretería\n"
def cap(s): return s[0].upper() + s[1:]
def pron(r): return {(0, 0): 'lo', (1, 0): 'la', (0, 1): 'los', (1, 1): 'las'}[r['fem'], r['pl']]
def be(r, v): return {'estar': ('está', 'están'), 'ser': ('es', 'son')}[v][r['pl']]

def main(out, splits):
    t0 = time.time(); w = Witness(SMALL, cache=CACHE); R = X.typed(X.load(*splits), w); log = {}
    def uniq(k, key='es'): return list({r[key] + '|' + X.clean_fr(r['fr']): r for r in R if r['kind'] == k}.values())
    N, V, A, VP = uniq('noun', 'def'), uniq('verb'), uniq('adj'), uniq('action')
    V = [v for v in V if v['es'] not in ('ser', 'estar', 'haber', 'poder', 'deber', 'soler', 'llover', 'nevar', 'apellidarse', 'llamarse', 'significar', 'gustar', 'encantar', 'doler', 'interesar')]
    vw = sorted({v['es'] for v in V}); vi = {}
    for j, v in enumerate(V): vi.setdefault(v['es'], j)
    P = w.read(K.OBJ_N, [K.obj_n(r) for r in N], [' ' + v for v in vw]); prior = np.log(np.exp(P).mean(0) + 1e-6); S = P - .6 * prior
    facts = []                                            # dict(rel, ids..., s=sentence to verify)
    link_q = {}
    for i, r in enumerate(N):
        for j in np.argsort(-S[i])[:8]: link_q.setdefault(r['def'].split()[0], []).append((i, vi[vw[j]], float(S[i, j])))
    links = []; print("objects read", round(time.time() - t0), "s", w.tokens, flush=True)
    for a, c in link_q.items():
        p = w.ask(K.LINK_H, [K.link_item(V[j], N[i]) for i, j, _ in c], K.link_opts(N[c[0][0]]))
        links += [(i, j, s, q) for (i, j, s), q in zip(c, p)]
    # adjectives, by agreement group
    adj = {}
    for name, H, vb in (('estar', ESTAR, 'estar'), ('ser', SER, 'ser')):
        for fem in (0, 1):
            for pl in (0, 1):
                idx = [i for i, r in enumerate(N) if (r['fem'], r['pl']) == (bool(fem), bool(pl))]
                if not idx: continue
                forms = [X.adj_form(a['es'], fem, pl) for a in A]
                p = w.read(H, [f"{cap(N[i]['def'])} {be(N[i], vb)}" for i in idx], [' ' + f for f in forms]); s = p - .5 * np.log(np.exp(p).mean(0) + 1e-6)
                for i, row in zip(idx, s):
                    for j in np.argsort(-row)[:5]: facts.append(dict(rel=name, n=i, a=int(j), r=float(row[j]), s=f"{cap(N[i]['def'])} {be(N[i], vb)} {forms[j]}."))
    acts = [dict(es=v['es'], fr=X.clean_fr(v['fr']), v=j) for j, v in enumerate(V)] + [dict(es=a['es'], fr=X.clean_fr(a['fr'])) for a in VP]
    log['small'] = (round(w.secs), w.tokens, w.cells)
    p = w.read(MOOD, [f"Estoy {a['es']}, así que voy a" for a in A], [' ' + a['es'] for a in acts]); s = p - .5 * np.log(np.exp(p).mean(0) + 1e-6)
    for i, row in enumerate(s):
        for j in np.argsort(-row)[:8]: facts.append(dict(rel='mood', a=i, act=int(j), r=float(row[j]), s=f"Estoy {A[i]['es']}, así que voy a {acts[j]['es']}."))
    b = Witness(BIG, cache=CACHE)
    isa = {q: b.ask(Q.noun_header(q), [Q.noun_item(r['es'], r['fr']) for r in N])[:, 0] for q in ('person', 'place', 'animal')}
    for i, r in enumerate(N): r['person'] = bool(isa['person'][i] > .5); r['place'] = bool(isa['place'][i] > .5); r['animal'] = bool(isa['animal'][i] > .5)
    L = ['OBJ', 'en', 'a', 'al', 'con', 'de', 'por', 'SUBJ', 'SUBJ', 'none']
    for i, j, s, q in links:
        l = L[int(np.argmax(q))]
        if l == 'none': continue
        if l == 'al' or (l == 'a' and N[i]['person']): l = 'a' if l == 'al' or V[j]['es'] in ('preguntar',) else 'OBJ'
        if l == 'SUBJ':                                 # "vender: he does it" -> still test it as an object for people
            l = 'OBJ'
        facts.append(dict(rel='link', n=i, v=j, l=l, r=s, lp=float(q.max()), s='Quiero ' + K.link_phrase(V[j], N[i], l, N[i]['person']) + '.'))
    def verify(fs):
        p = b.ask(CHECK, [f['s'] + ' →' for f in fs])[:, 0]
        for f, x in zip(fs, p): f['p'] = round(float(x), 4)
        return fs
    print('first pass', len(facts), 'facts', round(time.time() - t0), 's', flush=True)
    verify(facts)
    print('verified', round(time.time() - t0), 's', b.tokens, flush=True)
    # second layer: facts about facts
    ok = [f for f in facts if f['p'] > .8]; two = []
    obj = sorted((f for f in ok if f['rel'] == 'link' and f['l'] == 'OBJ'), key=lambda f: -f['r'])
    best = {}
    for f in obj: best.setdefault(f['n'], []).append(f)
    for i, fs in best.items():
        for f in fs[:2]: acts.append(dict(es=K.link_phrase(V[f['v']], N[i], 'OBJ', N[i]['person']), v=f['v'], n=i))
    c = [f for f in ok if f['rel'] in ('estar',) and not N[f['n']]['person']]
    p = w.read(CAUSE, [f"{f['s'][:-1]}, así que {pron(N[f['n']])} voy a" for f in c], [' ' + v for v in vw]); s = p - .5 * np.log(np.exp(p).mean(0) + 1e-6)
    for f, row in zip(c, s):
        for j in np.argsort(-row)[:4]: two.append(dict(rel='cause', n=f['n'], a=f['a'], v=vi[vw[j]], r=float(row[j]), s=f"{f['s'][:-1]}, así que {pron(N[f['n']])} voy a {vw[j]}."))
    pl = [i for i, r in enumerate(N) if r['place']]; short = [k for k, a in enumerate(acts) if 'n' not in a]
    p = w.read(PLACE, [K.contract(f"Voy a {N[i]['def']} para") for i in pl], [' ' + acts[k]['es'] for k in short]); s = p - .5 * np.log(np.exp(p).mean(0) + 1e-6)
    for i, row in zip(pl, s):
        for j in np.argsort(-row)[:8]: two.append(dict(rel='place', n=i, act=short[j], r=float(row[j]), s=K.contract(f"Voy a {N[i]['def']} para {acts[short[j]]['es']}.")))
    aa = [k for k, a in enumerate(acts) if ' ' in a['es']]
    for art, idx in K.by_article(N).items():
        idx = [i for i in idx if ' ' not in N[i]['bare']]; words = sorted({N[i]['bare'] for i in idx}); at = {N[i]['bare']: i for i in idx}
        p = w.read(NEED, [f"Para {acts[k]['es']} necesito {art}" for k in aa], [' ' + x for x in words], floor=-5.0); s = p - .5 * np.log(np.exp(p).mean(0) + 1e-6)
        for k, row in zip(aa, s):
            for j in np.argsort(-row)[:4 if art in ('el', 'la') else 2]:
                if words[j] not in acts[k]['es']: two.append(dict(rel='need', act=k, n=at[words[j]], r=float(row[j]), s=f"Necesito {art} {words[j]} para {acts[k]['es']}."))
    sold = sorted({f['n'] for f in ok if f['rel'] == 'link' and f['l'] == 'OBJ' and V[f['v']]['es'] == 'comprar' and not N[f['n']]['place']})
    for art in ('el', 'la'):
        at = {N[i]['bare']: i for i in pl if N[i]['def'].split()[0] == art}; words = sorted(at)
        p = w.read(SHOP, [f"Compro {N[i]['def']} en {art}" for i in sold], [' ' + x for x in words]); s = p - .5 * np.log(np.exp(p).mean(0) + 1e-6)
        for i, row in zip(sold, s):
            for j in np.argsort(-row)[:3]: two.append(dict(rel='shop', n=i, at=at[words[j]], r=float(row[j]), s=f"Compro {N[i]['def']} en {art} {words[j]}."))
    print('second pass', len(two), round(time.time() - t0), 's', w.tokens, flush=True)
    verify(two); facts += two
    json.dump(dict(N=N, V=V, A=A, acts=acts, facts=facts, cost=dict(small=(round(w.secs), w.tokens, w.cells), big=(round(b.secs), b.tokens, b.cells), wall=round(time.time() - t0))), open(out, 'w'), ensure_ascii=False)
    print('done', len(facts), {r: (sum(f['rel'] == r for f in facts), sum(f['rel'] == r and f['p'] > .8 for f in facts)) for r in ('link', 'estar', 'ser', 'mood', 'cause', 'place', 'need', 'shop')}, round(time.time() - t0), 's')
if __name__ == '__main__': main(sys.argv[1], sys.argv[2].split(','))
