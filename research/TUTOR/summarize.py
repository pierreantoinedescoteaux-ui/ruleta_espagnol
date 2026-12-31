"""Compact comparable observations. Raw per-family timelines remain regenerable."""
from collections import defaultdict
import csv
import json
from pathlib import Path
import sys

dest = Path(sys.argv[1])
rows = {}
for file in sys.argv[2:]:
    for line in Path(file).read_text().splitlines():
        r = json.loads(line)
        rows[tuple(r[k] for k in ('profile', 'world', 'policy', 'budget'))] = r

fields = ('profile world policy budget active turns seconds new afterHalf never noIndependent reached '
          'unaided miss prompt help production replies multi columns delayed transfer repeats abab '
          'wrongCredit scopeErrors maxStale bytes reload decisionsPerMonth estimatedMinutesPerMonth '
          'delayPerMonth secondsPer100').split()
more = 'scaffold strictTransfer probeTotal touchedProbe modeledHits withEvidence wait50 wait95 waitMax ms50 ms95 ms99 msMax'.split()
with (dest/'months.csv').open('w', newline='') as stream:
    writer = csv.writer(stream, lineterminator='\n')
    writer.writerow(fields+more)
    for r in rows.values():
        p=r['probe']
        writer.writerow([r[k] for k in fields]+[r.get('scaffold',''),r.get('strictTransfer',''),p['total'],p['attempted'],p['retained'],p['demonstrated'],
                         *r['wait'],*r['latency']])
chosen = [r for r in rows.values() if r['policy']=='targeted' and r['world']=='spacing'
          and r['budget']=='turns']
(dest/'profiles.json').write_text(json.dumps(chosen, ensure_ascii=False, indent=1)+'\n')
print('rows',len(rows),'baseline, same 180 days')
for r in rows.values():
    if r['budget']=='turns' and r['world']=='spacing' and (
        r['profile']=='persistent' or r['policy']=='targeted'):
        print(r['profile'],r['policy'],r['new'],r['noIndependent'],r['unaided'],r['prompt'],r['miss'],
              r['wait'],r['transfer'],r['delayed'],r['probe']['retained'],r['probe']['demonstrated'],
              r['columns'],r['estimatedMinutesPerMonth'])
policies=defaultdict(list)
for r in rows.values():
    if r['policy']=='targeted':
        policies[r['budget']].append(r)
for name,group in policies.items():
    print(name,'max p95, p99, max, bytes, reload',
          *(max(r['latency'][i] for r in group) for i in (1,2,3)),
          max(r['bytes'] for r in group), max(r['reload'] for r in group))
