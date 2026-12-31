"""A versioned local sense index. Facts suggest exercises, never mark answers."""
from collections import Counter
import hashlib
import json
import os
from pathlib import Path
import re
from frames import bind
from language import language, analyze
from signals import clean, signals, strip_article, DATA
from sources import coarse

HERE = Path(__file__).parent
VERSION = hashlib.sha256(b''.join((HERE/n).read_bytes() for n in (
    'engine.py','frames.py','signals.py','language.py','sources.py','forms.mjs'))).hexdigest()[:12]
# One ordinary literal class may participate in several independent frames.
TYPES = {
    'wearable': 'wear carry', 'warm':'wear carry', 'boots':'wear carry',
    'rainGear':'carry', 'guide':'carry consult', 'portable':'carry',
    'beverage':'drink', 'edible':'eat', 'transport':'ride',
    'site':'visit photograph', 'animal':'photograph', 'person':'talk',
    'body':'pain', 'text':'read', 'activity':'activity',
    'duration':'duration','color':'color',
}
ROLES = sorted({r for roles in TYPES.values() for r in roles.split()})
# A finite lookup competitor and exception layer, at head level, never keyed by test.
HEADS = {
    'portable':'botella termo frasco copa taza lata bolsa maletín billetera cartera cuaderno bolígrafo lápiz estuche papel tijeras tenedor cuchillo cuchara',
    'beverage':'café té infusión jugo zumo batido leche cerveza vino gaseosa refresco limonada chocolate avena',
    'site':'tienda papelería aeropuerto terminal estación puerto parada parqueadero garaje taller panadería librería farmacia biblioteca cafetería supermercado',
    'person':'taxista conductor piloto pasajero ciclista chofer viajero cajero repartidor',
    'other':'hora minuto mes semana talla tamaño color precio tarifa velocidad tráfico ruta distancia pasaje boleto billete clima temperatura lluvia turno noche fecha',
    'wearable':'ropa pantalón camiseta sombrero pijama gafas jeans suéter sandalia camisa chaleco falda',
    'transport':'tren avión barco autobús coche carro camioneta camión moto tranvía',
    'edible':'pera piña sandía naranja papaya lechuga cebolla zanahoria papa fruta pan carne pescado pollo queso ensalada arroz arepa',
    'text':'novela cuento revista periódico informe contrato libro artículo',
}
LOOKUP = {h:k for k,v in HEADS.items() for h in v.split()}

def choose(es,fr,obs,method):
    graph = obs.get('wn3',{})
    senses = graph.get('senses',{})
    candidates = [k for k in senses if k not in ('other','event','plant')]
    groups = {coarse(k) for k in candidates}
    vector = obs.get('mini2',{})
    train = obs.get('ridge2',[])
    head = strip_article(es).split()[0]
    match = next((LOOKUP[h] for h in (head,head.removesuffix('s'),head.removesuffix('es')) if h in LOOKUP),None)
    preferred = next((k for k in ('guide','rainGear','boots','warm') if k in candidates),None)
    prior = preferred or (candidates[0] if len(groups)==1 else None)
    top,score = train[0] if train else (None,0)
    near,cos = vector['nearest'][0] if vector else (None,0)
    if method=='lookup' or not obs:
        return match,'lexicon','draft'
    if method=='graph':
        return prior,'graph','draft'
    if method=='embedding':
        return near if cos>=.4 else None,'prototype','draft'
    if method=='trained':
        return top if score>=.27 else None,'ridge','draft'
    if method=='corpus':
        keys = obs.get('opus1',{})
        return max(keys,key=lambda k:keys[k][0]) if keys else None,'corpus','observed pair'
    if method=='qwen':
        return obs['qwen3'][0][0],'qwen','draft'
    if method=='withoutGraph':
        prior,groups,candidates = None,set(),[]
    if method=='withoutVectors':
        top,score,near,cos = None,0,None,0
    if method=='withoutLookup':
        match = None
    if match:
        if match in groups or match==top:
            return match,'head + class','supported'
        return match,'head','draft'
    if preferred and prior and graph.get('shared'):
        return preferred,'specific ancestor','supported'
    if top in groups and (score>=.22 or graph.get('shared')):
        return next(k for k in candidates if coarse(k)==top),'graph + ridge','supported'
    if prior and graph.get('shared'):
        return prior,'common ancestor','draft'
    if prior and (score<.36 or coarse(prior)==near):
        return prior,'ancestor','draft'
    if score>=.36 or (top==near and score>=.23 and cos>.4):
        return top,'ridge','draft'
    if method=='broad':
        return top or near,'low margin','draft'
    return None,'insufficient evidence','unknown'

def confidence(kind, source):
    if source == 'observed pair':
        return 'observed in corpus'
    return 'inferred' if kind else 'unknown'

def infer(card,obs,method='hybrid'):
    es,fr = clean(card['es']), clean(card['fr'])
    family,features = language(es,fr)
    kind,source,level = family,'forms','structural'
    if family=='noun':
        kind,source,level = choose(es,fr,obs,method)
        if method=='strict' and level!='supported':
            kind = None
    if family=='unknown':
        kind,level = None,'unknown'
    positive = set(TYPES.get(kind,'').split())
    # Negatives only express scope within this set of literal frames.
    roles = {r:r in positive for r in ROLES} if kind and (
        positive or kind in ('other','event','plant','furniture','verb')) else {}
    # These are grammar boundaries, not deductions from missing semantic data.
    if family=='noun':
        roles.update(activity=False,color=False)
    if family in ('clock','thermal'):
        roles.update(duration=False,color=False)
    rank = {}
    if family=='noun':
        rank = {k:round(v*.35,4) for k,v in obs.get('mini2',{}).get('context',{}).items()}
        boosts = {'boots':{'rain':.82,'cold':.6}, 'warm':{'cold':.92},
                  'guide':{'navigate':.9},'rainGear':{'rain':.95},'beverage':{'thirst':.8},
                  'transport':{'travel':.9},'edible':{'hunger':.85},'animal':{'wildlife':.95},
                  'text':{'read':.8}}
        rank.update(boosts.get(kind,{}))
    return bind(dict(key=card['key'],es=card['es'],fr=card['fr'],family=family,kind=kind,
                features=features,roles=roles,rank=rank,source=source+'@'+VERSION,
                status=confidence(kind,level),reliability=level,
                limits='literal draft only, never credit or reject',evidence=obs))

def build(rows,previous=None,method='hybrid'):
    """Authoritative snapshot. Removed keys disappear. Edited senses lose overrides."""
    if len({c['key'] for c in rows})!=len(rows):
        raise ValueError('duplicate identity')
    cfg = [VERSION,method,bool(DATA)]
    old = {} if not previous or previous['config']!=cfg else previous['index']
    reuse,delta = {},[]
    for c in rows:
        if not all(isinstance(c[k],str) and c[k].strip() for k in ('key','es','fr')):
            raise ValueError('missing bilingual identity')
        before = old.get(c['key'])
        if before and all(c[k]==before[k] for k in ('es','fr')):
            reuse[c['key']] = before
        else:
            delta.append(c)
    labels = [(clean(r['es']),clean(r['fr'])) for r in delta]
    evidence = signals(labels,method=='qwen')
    for c,pair in zip(delta,labels):
        reuse[c['key']] = infer(c,evidence[pair],method)
    return dict(config=cfg,index={c['key']:reuse[c['key']] for c in rows}),len(delta)

def query(snapshot, role, context='',limit=10):
    matches = [r for r in snapshot['index'].values() if r['roles'].get(role) is True]
    return sorted(matches,key=lambda r:(-r['rank'].get(context,0),r['key']))[:limit]

def diagnostic(snapshot, word):
    parses = analyze(word)
    roots = {p[0] for p in parses['analyses']}
    cards = [c for c in snapshot['index'].values() if c['features'].get('lemma') in roots]
    return dict(**parses,related=[c['key'] for c in cards],credit=None)
