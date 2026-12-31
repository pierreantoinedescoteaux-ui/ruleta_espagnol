"""Optional local validation of French head words with a supplied Lexique TSV."""
import csv
import json
from pathlib import Path
import sys

lexique, catalog, out = map(Path,sys.argv[1:])
verbs=set()
with lexique.open(encoding='utf-8-sig') as src:
    for row in csv.DictReader(src,delimiter='\t'):
        if row['ortho']==row['lemme'] and row['cgram']=='VER':
            verbs.add(row['ortho'])
with out.open('x') as f:
    for head in sorted(verbs):
        print(json.dumps(dict(head=head),ensure_ascii=False),file=f)
print(json.dumps(dict(heads=len(verbs),catalogMatches=sum(
    json.loads(s)['fr'].split(' ')[0] in verbs for s in catalog.read_text().splitlines()))))
