"""Add the French side: hidden genders, agreement, the joining word, which gloss fits, and a sense check.
usage: french.py KB.json   (updates it in place)"""
import json, os, re, sys, time
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lexicon as X, relations as K, build as B
from witness import Witness
VOW = re.compile(r"^(?!h(aut|éros|aricot|andi|ockey|asard|amac|ibou))[aeiouyhéèêâîôûœ]", re.I)
def fr_def(g):                                             # "un jus de fraise" -> ("le", "jus de fraise", plural?)
    m = re.match(r"^(les?|la|l’|une?|des|du|de la|de l’) ?(.+)$", g)
    if not m: return None
    a, n = m.groups(); pl = a in ('les', 'des')
    gender = {'le': 'm', 'un': 'm', 'du': 'm', 'la': 'f', 'une': 'f', 'de la': 'f'}.get(a)
    return dict(n=n, pl=pl, g=gender)
def art(d): return ('les ' if d['pl'] else 'l’' if VOW.match(d['n']) else 'la ' if d['g'] == 'f' else 'le ') + d['n']
def join(prep, d):                                         # à + le = au, de + les = des
    s = art(d)
    for p, x, y in (('à', 'au ', 'aux '), ('de', 'du ', 'des ')):
        if prep == p: return x + s[3:] if s.startswith('le ') else y + s[4:] if s.startswith('les ') else p + ' ' + s
    return (prep + ' ' + s).strip()
KEEP = ('poser une question', 'faire', 'prendre', 'avoir', 'aller')
def verb_fr(g):
    outs = []
    for x in re.sub(r'\s*\([^)]*\)', '', g).split(','):
        x = x.strip()
        if not x.startswith(KEEP): x = re.sub(r"( quelqu’un| quelque chose| (un|une|deux|son|sa|le|la) .*| là-bas| ici)$", '', x)
        x = re.sub(r"^aller chercher .*", 'aller chercher', x)
        if x.split(' ')[0].endswith(('er', 'ir', 're')) or x.startswith(('se ', 's’')): outs.append(x)
    return outs or [X.clean_fr(g)]
def adj_cands(a):
    c = [a, a + 'e', a + a[-1] + 'e']
    for x, y in (('eux', 'euse'), ('f', 've'), ('er', 'ère'), ('eau', 'elle'), ('eur', 'euse'), ('c', 'che'), ('c', 'que'), ('g', 'gue'), ('teur', 'trice'), ('ou', 'olle'), ('ux', 'uce'), ('ux', 'usse'), ('et', 'ète'), ('ais', 'aîche'), ('ieux', 'ieille')):
        if a.endswith(x): c.append(a[:-len(x)] + y)
    return [a] if a.endswith('e') else list(dict.fromkeys(c))
ADJ_H = "Mets au féminin.\nil est petit, elle est petite\nil est heureux, elle est heureuse\nil est neuf, elle est neuve\nil est rouge, elle est rouge\nil est cher, elle est chère\nil est blanc, elle est blanche\nil est gentil, elle est gentille\nil est doux, elle est douce\n"
GEN_H = "Quel article ?\nl’école → une\nl’arbre → un\nles chaussures → une\nl’eau → une\nl’hôtel → un\nles yeux → un\nl’idée → une\nl’œuf → un\nles lunettes → une\nl’avion → un\n"
LNK_H = ("Traduis en français avec le bon petit mot.\ncenar en el restaurante = dîner au restaurant\nabrir la puerta = ouvrir la porte\njugar al tenis = jouer au tennis\ndormir en la cama = dormir dans le lit\nllamar a la hermana = appeler la sœur\n"
         "preguntar al médico = demander au médecin\ncortar con el cuchillo = couper avec le couteau\nir en el avión = aller en avion\nhablar de los problemas = parler des problèmes\ntocar la guitarra = jouer de la guitare\nsalir de la escuela = sortir de l’école\nir a la playa = aller à la plage\ncaminar por la calle = marcher dans la rue\nobedecer a los padres = obéir aux parents\nescribir en la mesa = écrire sur la table\n")
CHECK_FR = ("Est-ce une phrase correcte qui a du sens en français ? Réponds par oui ou non.\nJe veux manger le pain. → oui\nJe veux manger le restaurant. → non\nJe veux dîner au restaurant. → oui\nJe veux appeler le médecin. → oui\nJe veux boire la table. → non\n"
 "Je veux jouer au tennis. → oui\nJe veux gagner le joueur. → non\nJe veux chercher la clé. → oui\nJe veux cuisiner la chanson. → non\nLa soupe est froide. → oui\nLa table est malade. → non\nLe citron est acide. → oui\nLa fenêtre est mariée. → non\n"
 "La porte est ouverte, alors je vais la fermer. → oui\nLa soupe est froide, alors je vais la lire. → non\nJe vais à la plage pour nager. → oui\nJe vais chez le dentiste pour acheter du pain. → non\nJ’ai besoin du couteau pour couper le pain. → oui\nJ’ai besoin de la pluie pour écrire une lettre. → non\n"
 "Je suis seul, alors je vais appeler un ami. → oui\nJe suis malade, alors je vais courir un marathon. → non\n")
def el(w, x): return w[:-1] + '’' + x if VOW.match(x) else w + ' ' + x     # je/de/la + vowel

def main(path):
    kb = json.load(open(path)); N, V, A, acts, F = (kb[k] for k in ('N', 'V', 'A', 'acts', 'facts')); t0 = time.time()
    w = Witness(B.SMALL, cache=B.CACHE); b = None
    for r in N:
        r['F'] = fr_def(X.clean_fr(r['fr']))
    q = [r for r in N if r['F'] and not r['F']['g']]
    for r, p in zip(q, w.ask(GEN_H, [('les ' if r['F']['pl'] else 'l’') + r['F']['n'] + ' →' for r in q], (' une', ' un'))): r['F']['g'] = 'f' if p[0] > .5 else 'm'
    for r in N:
        if r['F']: r['F'].update(d=art(r['F']), a=join('à', r['F']), de=join('de', r['F']))
    for a in A:
        m = X.clean_fr(a['fr']); c = adj_cands(m); f = m
        if len(c) > 1: f = c[int(np.argmax(w.read(ADJ_H, [f"il est {m}, elle est"], [' ' + x for x in c], floor=-20)[0]))]
        pl = lambda x: x if x[-1] in 'sx' else x[:-2] + 'aux' if x.endswith('al') else x + 'x' if x.endswith('eau') else x + 's'
        a['F'] = [m, f, pl(m), pl(f)]
        a['E'] = [X.adj_form(a['es'], g, n) for n in (0, 1) for g in (0, 1)]
    for v in V: v['F'] = verb_fr(v['fr'])
    links = [f for f in F if f['rel'] == 'link' and f['p'] > .5 and N[f['n']]['F']]
    # which gloss (prendre / boire) and which joining word
    multi = {}
    for f in links:
        v = V[f['v']]
        if len(v['F']) > 1: multi.setdefault(f['v'], []).append(f)
        f['g'] = v['F'][0]
    for j, fs in multi.items():
        p = w.read(LNK_H, [f['s'][7:-1] + ' =' for f in fs], [' ' + g for g in V[j]['F']], floor=-20)
        for f, row in zip(fs, p): f['g'] = V[j]['F'][int(np.argmax(row))]
    T = {' à': 'à', ' au': 'à', ' aux': 'à', ' dans': 'dans', ' en': 'en', ' sur': 'sur', ' avec': 'avec', ' de': 'de', ' du': 'de', ' des': 'de', ' par': 'par', ' chez': 'chez', ' le': '', ' la': '', ' les': '', ' l': ''}
    free = [f for f in links if not f['g'].endswith((' de', ' à'))]
    for f, row in zip(free, w.ask(LNK_H, [f"{f['s'][7:-1]} = {f['g']}" for f in free], tuple(T))):
        c = {}
        for o, x in zip(T.values(), row): c[o] = c.get(o, 0) + x
        f['k'] = max(c, key=c.get)
    for f in links:
        n = N[f['n']]['F']
        if 'k' not in f: g, k = f['g'].rsplit(' ', 1); f['F'] = f"{g} {join(k, n)}"
        elif f['k'] == 'en': f['F'] = f"{f['g']} en {n['n']}"
        else: f['F'] = f"{f['g']} {join(f['k'], n)}"
    print('french links', len(links), round(time.time() - t0), 's', w.tokens, flush=True)
    obj = {(f['v'], f['n']): f for f in links if f['l'] == 'OBJ'}
    for a in acts:
        if 'n' in a: a['fr'] = obj.get((a['v'], a['n']), {}).get('F')
        elif 'v' in a: a['fr'] = V[a['v']]['F'][0]
    def pron(n, vf): return 'les' if n['pl'] else ('la' if n['g'] == 'f' else 'le')
    for f in F:
        if f['p'] <= .5: continue
        n = N[f['n']]['F'] if 'n' in f else None
        if 'n' in f and not n: continue
        ag = (1 if n['g'] == 'f' else 0) + 2 * n['pl'] if n else 0
        be = 'sont' if n and n['pl'] else 'est'; r = f['rel']
        if r == 'link': f['f'] = 'Je veux ' + f['F'] + '.'
        elif r in ('estar', 'ser'): f['f'] = f"{B.cap(n['d'])} {be} {A[f['a']]['F'][ag]}."
        elif r == 'cause':
            g = V[f['v']]['F'][0]; l = obj.get((f['v'], f['n'])); g = l['g'] if l else g
            if g.endswith((' de', ' à')) or g.startswith(('se ', 's’', 'aller', 'poser', 'avoir', 'faire ')) : continue
            p = pron(n, g); f['g'] = g; f['f'] = f"{B.cap(n['d'])} {be} {A[f['a']]['F'][ag]}, alors je vais {el(p, g) if p != 'les' else 'les ' + g}."
        elif r == 'place': f['f'] = f"Je vais {n['a']} pour {acts[f['act']]['fr']}."
        elif r == 'need' and acts[f['act']].get('fr'): f['f'] = f"J’ai besoin {n['de']} pour {acts[f['act']]['fr']}."
        elif r == 'shop' and N[f['at']]['F']: f['f'] = f"J’achète {n['d']} {N[f['at']]['F']['a']}."
        elif r == 'mood':
            x = acts[f['act']]['fr']; x = re.sub(r"^se ", 'me ', x); x = re.sub(r"^s’", 'm’', x); f['f'] = f"Je suis {A[f['a']]['F'][0]}, alors je vais {x}."
    b = Witness(B.BIG, cache=B.CACHE); c = [f for f in F if 'f' in f]
    for f, p in zip(c, b.ask(CHECK_FR, [f['f'] + ' →' for f in c], (' oui', ' non'))[:, 0]): f['q'] = round(float(p), 4)
    kb['cost']['french'] = (round(w.secs + b.secs), w.tokens + b.tokens, round(time.time() - t0))
    json.dump(kb, open(path, 'w'), ensure_ascii=False); print('done', len(c), kb['cost'])
if __name__ == '__main__': main(sys.argv[1])
