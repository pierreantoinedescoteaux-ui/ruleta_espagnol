"""Replay from temporary inputs. No third party text or offsets leave this process."""
import hashlib
import json
from pathlib import Path
import re
import runpy
import subprocess
import sys
import zipfile

here = Path(__file__).resolve().parent
root = Path(sys.argv[1])
probe = runpy.run_path(str(here.parents[1] / 'scripts/lexical-probe.py'))
for name, digest in {**probe['DIGESTS'], 'opus.zip': '4c0f6b7d034ba37dce35b34bc1e81ade975accbddc7ea17d77dceb9da061e95e'}.items():
    if hashlib.sha256((root/name).read_bytes()).hexdigest() != digest:
        raise ValueError(name)
es = probe['index'](root/'wn-data-spa.tab', 'spa')
fr = probe['index'](root/'wn-data-fra.tab', 'fra')
groups = probe['noun_categories'](root/'data.noun', probe['ROOTS'] | probe['EXPANDED_ROOTS'])
branch = dict(wear=groups['clothing'], produce=groups['food'] | groups['fruit'])
with zipfile.ZipFile(root/'opus.zip') as corpus:
    sentences = corpus.read('Tatoeba.es-fr.es').decode().lower().splitlines()


def senses(text, table):
    value = re.sub(r'^(?:el |la |las |los |un |una |une |le |les |l[’\x27])', '', text)
    value = re.sub(r' \(.*?\)$', '', value)
    candidates = {value}
    if text.startswith(('las ', 'los ', 'les ')):
        candidates.add(value.removesuffix('s'))
        if value.endswith('es'):
            candidates.add(value[:-2])
    return set().union(*(table[probe['key'](c)] for c in candidates))


def mine(row):
    role = row['role']
    spanish = senses(row['es'], es)
    shared = spanish & senses(row['fr'], fr)
    # Literal short windows are weak evidence. No aligned sentences imported.
    action = 'poner(?:me|te|se|nos)|pongo|pones|pone|ponemos|ponen|puso|puse' if role == 'wear' else 'comer|como|comes|come|comemos|comen|comió|comí'
    word = re.escape(row['es'].split(' ', 1)[1])
    match = re.compile(r'\b(?:' + action + r') (?:\w+ ){0,2}' + word + r'\b')
    return dict(es=row['es'], anyES=bool(spanish & branch[role]),
                bilingual=bool(shared & branch[role]),
                unique=len(shared) == 1 and bool(shared & branch[role]),
                corpus=sum(bool(match.search(s)) for s in sentences))


cards = json.loads(subprocess.check_output(['node', here/'nouns.mjs']))
print(json.dumps([mine(c) for c in cards], ensure_ascii=False, indent=1))
