"""Frozen, deliberately narrow consumer. A request must bind the intended argument.
All generated turns are ungraded. Semantic plausibility never filters an answer.
"""
import re

def de(fr):
    return ('d’' if fr[0].lower() in 'aeiouéèêâîôûœ' else 'de ')+fr

def slot(f,role,edge):
    es,fr = f['es'],f['fr'].replace("'",'’')
    fr = re.sub(r' \((?:Colombie|Espagne|récipient|langue|masculin|féminin)\)$','',fr)
    if re.search(r'[/;()…?!]|\b(?:quelqu’un|quelque chose|alguien|algo)\b',es+' '+fr):
        return None
    if role in ('activity','duration'):
        if role=='activity' and f['features'].get('attached'):
            es = re.sub(r'^([a-záéíóúñ]+r)se\b',r'\1me',es)
            fr = re.sub('^se ','me ',fr).replace('s’','m’',1) if fr.startswith(('se ','s’')) else fr
    elif not f['features'].get('frHead'):
        return None
    a,b = edge['action']
    return (a+' '+es).strip(),(b+' '+fr).strip()

def request(f,role,mode):
    if f['roles'].get(role) is not True:
        return {'skip':'role'}
    edge = f.get('edges',{}).get(role,{})
    fields = ['action','property']
    if mode=='plan' and role!='pain':
        fields.extend(['condition','reason'])
    for field in fields:
        if not edge.get(field):
            return {'skip':field}
    value = slot(f,role,edge)
    if not value:
        return {'skip':'bilingual form'}
    x,y = value
    if role=='pain':
        det = f['features']['frArticle']
        link = {'le':'au ','la':'à la ','les':'aux ','l’':'à l’'}.get(det)
        if not link:
            return {'skip':'article'}
        x = ('me duelen ' if f['features']['esNumber']=='p' else 'me duele ')+f['es']
        y = 'j’ai mal '+link+f['features']['frHead']
        if mode=='plan':
            es,fr = f'Si {x}, voy a descansar.', f'Si {y}, je vais me reposer.'
        else:
            es,fr = f'No puedo ir porque {x}.',f'Je ne peux pas y aller parce que {y}.'
    elif mode=='plan':
        c,d = edge['condition']
        e,g = edge['reason']
        es,fr = f'Si {c}, voy a {x} porque {e}.',f'Si {d}, je vais {y} parce que {g}.'
    elif mode=='desire':
        es,fr = f'Tengo ganas de {x}. ¿Y tú?',f'J’ai envie {de(y)}. Et toi ?'
    else:
        raise ValueError(mode)
    return dict(key=f['key'],mode=mode,role=role,es=es,fr=fr,edge=edge,credit=None)

def emit(f):
    return [request(f,r,m) for r in f['edges'] for m in ('plan','desire')]

# A genuinely new operation on a frozen property. No membership edits.
def pack(f):
    edge = f.get('edges',{}).get('carry',{})
    if edge.get('property') not in ('portable','orientation','shelter') or not slot(f,'carry',edge):
        return {'skip':'packable object'}
    return dict(es='¿Dónde guardo '+f['es']+'?',fr='Où est-ce que je range '+f['fr']+' ?',credit=None)

def paint(f,colors,role,move=False):
    if role not in ('wear','carry','buy'):
        return {'skip':'unsupported role'}
    use = 'carry' if role=='buy' else role
    edge = f.get('edges',{}).get(use)
    if not edge or not edge.get('condition') or not edge.get('action') or not f['roles'].get(use):
        return {'skip':'role'}
    if len(colors)!=2 or len({c['es'] for c in colors})!=2 or not all(c['roles'].get('color') for c in colors):
        return {'skip':'two colors'}
    fs = f['features']
    if fs.get('esArticle') not in ('el','la','los','las') or not fs.get('esGender'):
        return {'skip':'definite noun'}
    # French plural and elided determiners hide gender. Require another source.
    gender = fs.get('frGender')
    if not gender or fs.get('frArticle') not in ('le','la','les','l’'):
        return {'skip':'French gender'}
    def adj(c):
        es,fr = c['es'],c['fr']
        if fr not in ('rouge','noir','vert','bleu','jaune','gris','blanc'):
            raise ValueError('unsupported color inflection')
        if fs['esGender']=='f' and es.endswith('o'):
            es = es[:-1]+'a'
        if fs['esNumber']=='p':
            es += 's' if es[-1] in 'aeiou' else 'es'
        if gender=='f' and not fr.endswith('e'):
            fr = 'blanche' if fr=='blanc' else fr+'e'
        if fs['frNumber']=='p' and not fr.endswith('s'):
            fr += 's'
        return es,fr
    try:
        (a,b),(c,d) = map(adj,colors)
    except ValueError:
        return {'skip':'color inflection'}
    x,y = edge['action']
    p,q = edge['condition']
    if role=='buy':
        x,y,p,q='comprar','acheter','la tienda está abierta','le magasin est ouvert'
    plan = 'me voy a poner' if move and role=='wear' else 'voy a '+x
    art = fs['esArticle']
    n = 'n' if fs['esNumber']=='p' else ''
    pl = fs['frNumber']=='p'
    agr = ('e' if gender=='f' else '')+('s' if pl else '')
    pron = ('elle' if gender=='f' else 'il')+('s' if pl else '')
    det = 'les' if pl else 'la' if gender=='f' else 'le'
    return dict(es=f"Si {p}, {plan} {f['es']} {a} que compré ayer porque me gusta{n} más que {art} {c}.",
                fr=f"Si {q}, je vais {y} {f['fr']} {b} que j’ai acheté{agr} hier parce qu’{pron} me {'plaisent' if pl else 'plaît'} plus que {det} {d}.",credit=None)
