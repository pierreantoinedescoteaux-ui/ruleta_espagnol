"""Compile an offline reverse index of source-attested Spanish inflections."""
import argparse
from collections import defaultdict
import hashlib
import json
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
args = argparse.ArgumentParser(description=__doc__)
args.add_argument('source', type=Path)
args.add_argument('--check', action='store_true')
opts = args.parse_args()
data = (root/'js/dictionary-data.js').read_bytes()
entries = json.loads(data.decode().split('export const entries = ')[1].strip().removesuffix(';'))
key = {('noun','n'),('adj','a'),('verb','v')}
pos = dict(key)
first = {}
for i,(es,fr,kind) in enumerate(entries):
    first.setdefault((es,kind),i)
lemmas = defaultdict(set)
valid = re.compile('[a-záéíóúüñ]+').fullmatch
def attach(lemma, kind, word):
    i=first.get((lemma,kind))
    if i is None or word==lemma or not valid(word) or not valid(lemma):
        return
    lemmas[i].add(word)

digest = hashlib.sha256()
with opts.source.open('rb') as inp:
    for raw in inp:
        digest.update(raw)
        item=json.loads(raw)
        kind=pos.get(item.get('pos'))
        if not kind or item.get('lang_code')!='es':
            continue
        word=item['word']
        for sense in item.get('senses',[]):
            if 'form-of' not in sense.get('tags',[]):continue
            for link in sense.get('form_of',[]):
                attach(link['word'],kind,word)
        if kind in ('a','n') and (word,kind) in first:
            for form in item.get('forms',[]):
                if set(form.get('tags',[])) & {'singular','plural'}:
                    attach(word,kind,form['form'])
if digest.hexdigest().encode() not in data:
    raise ValueError('Unexpected source. Use the same snapshot as dictionary-data.js.')

# Group identical sets of endings. Every resulting surface must have appeared
# explicitly at this lemma in the source. No inference from a regular suffix.
patterns=defaultdict(list)
for i,words in sorted(lemmas.items()):
    lemma=entries[i][0]
    stem=lemma
    for word in words:
        while not word.startswith(stem):stem=stem[:-1]
    endings=tuple(sorted(w[len(stem):] for w in words))
    patterns[(len(lemma)-len(stem),endings)].append(i)
    assert {stem+suffix for suffix in endings}==words
out=root/'js/dictionary-forms.js'
def dump(obj):
    return json.dumps(obj,ensure_ascii=False,separators=(',',':'))
header="""// SPDX-License-Identifier: CC-BY-SA-4.0
// French Wiktionary via Kaikki. See docs/DICTIONARY.md and scripts/import-forms.py.
"""
content=header+'// Dictionary SHA-256 '+hashlib.sha256(data).hexdigest()+'\nexport const formGroups=[\n'
for (cut,endings),indices in patterns.items():
    content+=dump([cut,endings,indices])+',\n'
content+='];\n'
print(len(lemmas),'lemmas',sum(map(len,lemmas.values())),'links',
      len(set.union(*lemmas.values())),'distinct forms',len(patterns),'patterns',len(content.encode()),'bytes')
if opts.check:
    if out.read_text()!=content:raise SystemExit('Dictionary forms are stale')
else:out.write_text(content)
