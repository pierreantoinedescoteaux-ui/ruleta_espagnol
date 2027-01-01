"""Offline experiment only. Run from the repository root with the supplied pack."""
import collections
import gzip
import json
import random
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

BASE = 'b4c6b814f299a0ddd2a3f6158a9c09d572625d79'
HERE = Path(__file__).parent
ARTICLES = set('el la los las un una unos unas'.split())
# Reproduce the supplied sense-test population, including its tokenization limits.
def multi(es):
    return sum(w.lower() not in ARTICLES for w in es.replace('¿','').split()) > 1

def tokens(s):
    return re.findall(r"[^\W\d_]+", s.lower())

def stem(s):
    s = ''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c))
    return s[:5] if len(s)>5 else s.rstrip('sx')

def rough(s):
    return {stem(w) for w in tokens(s) if len(w)>2} - set('une les des de du pour dan avec qui que'.split())

def unqualified(s):
    return re.sub(r'\(.*?\)', '', s)

def read_data(path):
    src = """
        import {uniqueCards} from './js/catalog.js'
        import {entries} from './js/dictionary-data.js'
        console.log(JSON.stringify([uniqueCards,entries]))
    """
    catalog, dictionary = json.loads(subprocess.check_output(['node','--input-type=module','-e',src]))
    cards = {(x['es'],x['fr']):x for x in catalog}
    with gzip.open(path) as f:
        pack = json.load(f)
    assert len(cards) == len(catalog) == len(pack['entries']) == 2520
    # Only use Spanish segmentation and exact card lookup, never pack['fr'].
    assert set(cards) == {(x['es'],x['fr']) for x in pack['entries']}
    candidates = collections.defaultdict(list)
    for i,(es,fr,pos,*_) in enumerate(dictionary):
        candidates[es.lower()].append(('dict',i,fr,pos))
    links = []
    classes = {'Nom':'n','Verbe':'v','Adjectif':'a','Adverbe':'d','Numéral':'num'}
    for entry in pack['entries']:
        card = cards[entry['es'],entry['fr']]
        words = {}
        for i in entry['items']:
            item = pack['names'][i]
            if item.startswith('W:') and not item.endswith('|f'):
                words.setdefault(item[2:-2],set()).add(item[-1].lower())
        for w in sorted(words):
            if multi(card['es']):
                links.append((entry['id'],card['es'],card['fr'],w,''.join(sorted(words[w]))))
            else:
                tag = classes.get(card.get('pos'),''.join(sorted(words[w])))
                candidates[w].append(('card',card['es'],card['fr'],tag))
    assert len(links) == len(set(links)) == 1218
    return sorted(links), candidates

# Fixed before drawing the sample. Whole French translations, with limited
# article and inflection handling. Avoid auxiliary/light verbs and clitic frames.
RISK = set('ser estar tener haber hacer dar ir poder deber poner llevar tomar pasar quedar ver salir venir volver decir saber querer'.split())
IGNORE = set('pas non plus que qui des les une avec pour dans par sans sur aux du son ses leur notre votre tout tous toute très bien comme même lui elle ils elles nous vous mon ton être avoir faire'.split())
def choose(link, candidates):
    _,es,fr,w,pos = link
    cue = unqualified(fr)
    hit = [c for c in candidates if rough(c[2]) & rough(cue)]
    # The original test returns a set. For comparison, force one choice:
    # catalog first and then source order, with no invented sense tie-break.
    loose = next((c for c in hit if c[0]=='card'),hit[0] if hit else None)
    def skip(reason):
        return loose, None, reason
    if not candidates:
        return skip('absent')
    if pos not in ('v','n','a') or w in RISK:
        return skip('context')
    if pos=='v' and (set(tokens(es)) & {'me','te','se','nos'} or w.endswith('se')):
        return skip('pronominal')
    targets = set(tokens(cue)) - IGNORE
    eligible = []
    for c in candidates:
        source,key,gloss,tag = c
        if tag!=pos:
            continue
        if source=='card' and [t for t in tokens(key) if t not in ARTICLES]!=[w]:
            continue
        for alt in re.split('[,;/]',gloss):
            words = tokens(unqualified(alt))
            if words and words[0] in ('l','le','la','les','un','une','des','du','s','se'):
                words.pop(0)
            if len(words)!=1 or len(words[0])<3 or words[0] in IGNORE:
                continue
            term = words[0]
            forms = {term,term+'s'}
            if pos=='a':
                forms.update([term+'e',term+'es'])
            if forms & targets:
                eligible.append((c,term))
    if not eligible:
        return skip('no full match')
    if len({term for c,term in eligible})!=1:
        return skip('multiple')
    for source in ('card','dict'):
        options = {c for c,term in eligible if c[0]==source}
        if len(options)>1:
            return skip('multiple')
    if any('(' in c[2] for c,term in eligible):
        return skip('qualified')
    pick = next((c for c,term in eligible if c[0]=='card'),eligible[0][0])
    return loose,pick,'linked'

def sample_rows(path):
    links, pool = read_data(path)
    sample = random.Random(int(BASE,16)).sample(links,100)
    return [(link,*choose(link,pool[link[3]])) for link in sample]

if __name__ == '__main__':
    rows = sample_rows(sys.argv[1])
    for i,(link,loose,pick,reason) in enumerate(rows,1):
        print(i,*link,sep=' | ',end='\n' if '--blind' in sys.argv else ' | ')
        if '--blind' not in sys.argv:
            print(loose or '-',pick or '-',reason,sep=' | ')
