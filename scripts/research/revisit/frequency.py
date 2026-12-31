"""Compare coverage, without writing scores or external data into the app."""
import collections
import json
import subprocess
from pathlib import Path
from wordfreq import get_frequency_dict, zipf_frequency

root = Path(__file__).resolve().parents[3]
catalog = r"""
import {uniqueCards} from './js/catalog.js'
import {frequencyRank} from './js/frequency.js'
console.log(JSON.stringify(uniqueCards.map(c=>{
  let term=c.es.trim().toLowerCase().normalize()
  if (!c.pos || c.pos==='Nom') term=term.replace(/^(?:el|la|los|las|un|una|unos|unas)\s+/,'')
  return [term,frequencyRank(c)!==null]
})))
"""
rows = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', catalog],
                                          cwd=root, text=True))
freq = get_frequency_dict('es', 'large')
groups = collections.defaultdict(list)
for term, ranked in rows:
    if ranked:
        key = 'already ranked'
    elif term in freq:
        key = 'additional direct match'
    elif len(term.split()) > 1:
        key = 'unmatched multiword'
    else:
        key = 'unmatched single token'
    groups[key].append(term)
for key, terms in sorted(groups.items()):
    estimates = sum(zipf_frequency(term, 'es', wordlist='large') > 0 for term in terms)
    print(key, len(terms), 'cards,', len(set(terms)), 'distinct labels,', estimates,
          'nonzero estimates')
    print('sample:', ', '.join(dict.fromkeys(terms))[:125])
print('total cards', len(rows))
# A high estimated value can reflect the individual tokens of a phrase.
for term in ['buenas tardes', 'a qué hora', 'hora qué a']:
    print(term, 'direct match', term in freq, 'nonzero estimate',
          zipf_frequency(term, 'es', wordlist='large') > 0)
# Try a tiny adapter for punctuation, retaining accents, hyphens and word order.
print('new candidate labels after trimming punctuation',
      [t for t in groups['unmatched single token'] if t.strip('¿?¡!…') in freq])
