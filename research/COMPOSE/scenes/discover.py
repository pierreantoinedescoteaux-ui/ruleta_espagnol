"""Supply the existing REUSE engine bilingual labels only. External cache required."""
import json,os,subprocess,sys
from pathlib import Path
from tempfile import TemporaryDirectory
here=Path(__file__).resolve().parent
root=here.parents[2]
cache=Path(os.environ['REUSE_DATA'])
src=Path(sys.argv[1])
if src.suffix=='.tsv':
    rows=[]
    for line in src.read_text().splitlines():
        topic,es,fr,_=line.split('\t')
        rows.append(dict(key=json.dumps([es,fr],ensure_ascii=False,separators=(',',':')),es=es,fr=fr,topics=[topic],stage='extra'))
else:
    rows=list(map(json.loads,src.open()))
labels=[{k:r[k] for k in ['es','fr','key']} for r in rows]
raw=subprocess.check_output([cache/'env/bin/python','-B',root/'research/REUSE/bridge.py','discover'],input=json.dumps(labels).encode())
discovered={r['key']:f for r,f in zip(rows,json.loads(raw),strict=True)}
with TemporaryDirectory() as d:
    base=Path(d)
    (base/'input').write_text(json.dumps({'discovered':discovered}))
    (base/'cards').write_text(''.join(json.dumps(r)+'\n' for r in rows))
    subprocess.run([sys.executable,'-B',here.parent/'transfer/edges.py',root,base/'input',base/'cards'],check=True)
