"""Read raw bilingual labels only. The common harness supplies no topics or answers."""
import json
import sys
from engine import build

def discover(rows):
    # Use opaque request identities, including repeated senses in one batch.
    raw = [dict(key=str(i),es=r['es'],fr=r['fr']) for i,r in enumerate(rows)]
    snapshot,_ = build(raw)
    return [{k:v for k,v in c.items() if k not in ('es','fr','key','evidence')}
            for c in snapshot['index'].values()]

if __name__ == '__main__':
    if sys.argv[1:] != ['discover']:
        raise SystemExit('bridge.py discover')
    json.dump(discover(json.load(sys.stdin)),sys.stdout,ensure_ascii=False)
