"""Stable, compact summary. Keep full raw traces in the scratch directory."""
import csv, json, sys
fields = 'stage seed profile world policy budget initial pool pairable turns new acquired untried due served pending prompt miss wait first replies multi pairs columns opportunities changed novelKeys independent loops help noNew activeTopics minutesPerMonth secondsPer100 bytes clockDrift'.split()
writer = csv.writer(sys.stdout, lineterminator='\n')
writer.writerow(fields+['delayedProbe','evidenced','buildMs','reloadMs','p95ms','p99ms','rssMiB'])
for path in sys.argv[1:]:
    for line in open(path):
        r = json.loads(line)
        probe = r.get('retention',{})
        for name in ['first','wait']:
            r[name] = '/'.join(map(str,r[name]))
        writer.writerow([r[k] for k in fields]+[probe.get('retained'),probe.get('demonstrated'),
            r['build'],r['reload'],*r['latency'][1:3],round(r['rss']/1048576,1)])
