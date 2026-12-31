"""Compare the two published coverage files by exact catalog key and cue."""
import json
import sys
from collections import Counter
from pathlib import Path
root = (Path(sys.argv[1]) if len(sys.argv) > 1 else Path.cwd()) / 'research/TUTOR'

def keyed(path):
    rows = [json.loads(line) for line in (root / path).read_text().splitlines()]
    index = {row['key']: row for row in rows}
    assert len(index) == len(rows)
    return index

core = keyed('coverage.jsonl')
continuity = keyed('continuity/evidence/coverage.jsonl')
assert core.keys() == continuity.keys()
base = {k for k, r in core.items() if r.get('family') == 'reply'}
partner = {k for k, r in continuity.items() if r['family'] not in ('gap', 'recall', 'mise en situation')}
other = partner - base
same = {k for k in other if core[k].get('output') == continuity[k]['output'].split(' — ', 1)[-1]}
print(json.dumps(dict(sharedCatalog=len(core), coreReply=len(base), continuityPartner=len(partner),
                     inBoth=len(base & partner), coreOnly=len(base - partner),
                     continuityOnly=len(other), sameCueAfterOpening=len(same),
                     sameCueByFamily=Counter(continuity[k]['family'] for k in sorted(same))),
                 ensure_ascii=False, indent=2))
