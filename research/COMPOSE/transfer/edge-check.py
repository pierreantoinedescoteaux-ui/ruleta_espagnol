"""Apply the sibling's frozen linked.tsv votes only to identical surface pairs."""
from collections import Counter
import csv
import hashlib
import json
from pathlib import Path
import re
import sys

folder=Path(sys.argv[1])
gold=Path(sys.argv[2])/'research/REUSE/audit/linked.tsv'
votes=dict(csv.reader(gold.read_text().splitlines(),delimiter='\t'))
rows=map(json.loads,(folder/'inferred-edges.jsonl').read_text().splitlines())
seen={}
alerts=[]
for r in rows:
    es,fr=r['es'],r['fr']
    code=hashlib.sha256((es+'\t'+fr).encode()).hexdigest()[:16]
    seen[code]=dict(es=es,fr=fr)
    if re.search(r'\b(?:de [aeiouéèêâîôûœ]|[Ss]i ils? )',fr):
        alerts.append([es,fr])
print(json.dumps(dict(reference=Counter(votes.values()),exact=Counter(votes[k] for k in votes if k in seen),
    retired=Counter(votes[k] for k in votes if k not in seen),unreviewed=len(seen.keys()-votes.keys()),
    problems=[seen[k]|dict(label=v) for k,v in votes.items() if k in seen and v in ('grammar','meaning')],
    alerts=alerts),ensure_ascii=False,indent=1))
