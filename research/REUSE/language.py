"""Bounded bilingual morphology and diagnostics. Never used to assign credit."""
from collections import defaultdict
from functools import lru_cache
from pathlib import Path
import json
import re
import subprocess
from parts import patterns
from derivation import grammatical
from signals import ART, clean, DATA

@lru_cache(None)
def resources():
    path = Path(__file__).with_name('forms.mjs')
    data = json.loads(subprocess.check_output(['node',str(path)]))
    forms = data['forms']
    inverse = defaultdict(set)
    for root,variants in forms.items():
        for v in variants[:3]:
            if v:
                inverse[v].add(root)
    return forms,inverse,data['pos']

def analyze(text):
    forms,rev,_ = resources()
    word = clean(text)
    parses = []
    # Include unsplit readings. A bare se is only a spelling observation.
    if word in forms:
        parses.append([word])
    parses.extend([v] for v in sorted(rev[word]))
    for match in re.finditer(r'(?=((?:me|te|se|nos|le|les)(?:las?|los?)?|las?|los?)$)',word):
        suffix = match.group(1)
        stem = word[:-len(suffix)].translate(str.maketrans('áéíóú','aeiou'))
        parts = re.findall('nos|me|te|se|les?|las?|los?',suffix)
        if stem in forms:
            parses.append([stem,*parts])
        short = {'di':'decir','haz':'hacer','ve':'ir','pon':'poner','sal':'salir',
                 'sé':'ser','ten':'tener','ven':'venir','da':'dar'}
        roots = [short[stem]] if stem in short else sorted(v for v in rev[stem] if forms[v][1]==stem)
        for v in roots:
            parses.append([v,*parts])
    return dict(analyses=parses,unique=len(parses)==1,reflexive=None)

def direct(text):
    """Restricted affirmative/negated active clauses. Skip relative/embedded structures."""
    _,rev,pos = resources()
    edges = []
    for part in re.split(r'[,.;!?]|\b(?:pero|sino)\b',clean(text)):
        words = part.split()
        if any(w in words for w in ('que','si','nunca','ni','tampoco','nadie','sin')):
            continue
        for i,w in enumerate(words[:-1]):
            verbs = [v for v in sorted(rev[w]) if resources()[0][v][0] == w]
            if len(verbs)!=1 or (i and words[i-1] in ('el','la','un','una')):
                continue
            tail = words[i+1:]
            if tail[0] in 'el la los las un una unas unos'.split():
                tail = tail[1:]
            if not tail or tail[0] in 'a en por para con de al del sobre'.split():
                continue
            edges.append(dict(verb=verbs[0],head=tail[0],positive='no' not in words[:i],surface=w))
    return edges

@lru_cache(None)
def french():
    forms = defaultdict(set)
    if DATA and (DATA/'fr.tsv').exists():
        with (DATA/'fr.tsv').open() as src:
            for line in src:
                word,_,_,pos,g,n = line.split('\t',6)[:6]
                if pos=='NOM' and g in ('m','f'):
                    forms[word,n].add(g)
    return forms

def noun_parts(es,fr):
    esmatch = re.fullmatch(ART,es)
    frmatch = re.fullmatch(r'(le |la |les |un |une |des |du |de la |de l’|l’)(.+)',fr)
    if not esmatch:
        return {}
    a,h = esmatch.groups()
    features = dict(esHead=h,esArticle=a,esNumber='p' if a.endswith('s') else 's',
                    esGender='f' if a in ('la','las','una','unas') else 'm')
    if h.split()[0] in ('agua','águila','aula','hambre','arma','alma','área','hacha','arte'):
        features['esGender'] = None if h=='arte' else 'f'
    if frmatch:
        det,head = frmatch.groups()
        features.update(frArticle=det.strip(),frHead=head,
                        frNumber='p' if det in ('les ','des ') else 's',
                        frGender={'le ':'m','la ':'f','un ':'m','une ':'f'}.get(det))
        if not features['frGender']:
            genders = french()[head.split()[0],features['frNumber']]
            if len(genders)==1:
                features.update(frGender=next(iter(genders)),frSource='Lexique383')
    return features

# These are productive *forms*, not inferred equivalences between catalog IDs.
PALETTE = dict(rojo='rouge', azul='bleu', amarillo='jaune', verde='vert', blanco='blanc',
               negro='noir', morado='violet', gris='gris', rosado='rose', anaranjado='orange',
               marrón='marron', violeta='violet', dorado='doré', plateado='argenté')
SPAN = r'(?:un[ao]?|media?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|cuarenta|sesenta|\d+) (?:segundos?|minutos?|horas?|días?|semanas?|mes(?:es)?|años?)(?: y media)?'
FREE = set('pagar cobrar cerrar merendar conversar conducir atender hablar viajar salir pasear entrar salir andar caminar trotar correr nadar bailar entrenar descansar viajar cantar dormir cocinar salir jugar trabajar leer estudiar escribir llegar esquiar patinar almorzar cenar desayunar pasear comer beber charlar bucear trabajar explorar volver regresar esperar ayudar aprender practicar saltar meditar dibujar pintar montar pedalear volar respirar competir subir bajar reír jugar visitar parar acampar descansar nadar remar'.split())
REFLEX = set('levantarse ducharse vestirse sentarse acostarse bañarse despertarse acostarse relajarse entrenarse irse divertirse mudarse prepararse quedarse'.split())

def language(es,fr):
    forms,_,pos = resources()
    first,*tail = es.split()
    root = first.removesuffix('se')
    features = noun_parts(es,fr)
    part=patterns(es,fr,forms) or grammatical(es,fr,forms)
    if part:
        return part
    if re.fullmatch(SPAN,es):
        return 'duration',features
    if PALETTE.get(es) == fr:
        return 'color',features
    if re.match(r'^(el |los )?(lunes|martes|miércoles|jueves|viernes|sábado|domingo)$|^a la(s)? |^por la (noche|mañana|tarde)$',es):
        return 'clock',features
    if es in ('caliente','frío','tibio','helado','fresco','cálido') and not features:
        return 'thermal',features
    if features:
        return 'noun',features
    if (root in forms or 'v' in pos.get(root,[]) and root.endswith(('ar','er','ir'))) and first.endswith(('r','rse')):
        reflex = first!=root
        features.update(lemma=root,attached='se' if reflex else None,
                        yo=forms.get(root,[None])[0],tail=' '.join(tail))
        if (first in REFLEX or first in FREE or
            (reflex and re.match('^(se |s’)',fr) and not tail) or
            tail and
            (tail[0] in 'un una el la los las al en por de con a'.split() and len(tail)>1 or 'n' in pos.get(tail[0],[]))) and (
            root not in ('situar','recibir','cometer') and not re.search(r'[/();…]|\b(?:algo|alguien|alguien|usted|ustedes|tu|tus)\b',es+' '+fr)
            and es.split()[-1] not in 'a de por para en con que'.split()
            and re.match(r"^(?:se |s’)?\w+(?:er|re|ir|oir)\b",fr)):
            return 'activity',features
        return 'verb',features
    if es.startswith('¿') and es.endswith('?') and '?' in fr:
        return 'question',dict(mode='open' if re.search(r'\b(qué|quién|cómo|cuándo|cuánto|cuál|dónde)\b',es) else 'polar')
    if es.endswith('mente') and fr.endswith('ment'):
        return 'adverb',dict(stem=es[:-5])
    if es.startswith(('sin ','con ')) and fr.startswith(('sans ','avec ')):
        return 'modifier',dict(polarity=es.split()[0])
    if es.startswith(('al lado de','en ','frente a','cerca de','junto a','detrás de','debajo de','a la izquierda de')):
        return 'location',dict(link=first)
    if es.startswith(('hace ','desde ','durante ')):
        return 'time',dict(link=first)
    if es.endswith((' de',' a',' para',' que')):
        return 'frame',dict(link=es.split()[-1])
    if len(pos.get(es,[]))==1:
        return 'pos',dict(pos=pos[es][0])
    return 'unknown',{}
