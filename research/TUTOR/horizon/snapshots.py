"""Publish only aggregate availability and time series, no attempt histories."""
import json
import sys

out = []
for line in open(sys.argv[1]):
    row=json.loads(line)
    if row['policy']=='rehearse':
        out.append({k:row[k] for k in ('profile','world','budget','turns','monthly','families','retention') if k in row})
print(json.dumps(out,ensure_ascii=False,indent=1))
