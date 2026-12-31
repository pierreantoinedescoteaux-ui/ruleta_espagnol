"""Blind matched drafting trial at the post-review checkpoint. No scorer reads this ledger."""
import json
from pathlib import Path
import random
import sys
d=Path(sys.argv[1])
def save(k,rows):
    (d/(k+'.json')).write_text(json.dumps(rows,ensure_ascii=False,indent=1))
data=[json.loads(line) for line in (d/'hybrid.jsonl').read_text().splitlines()]
sample=random.Random(327).sample([t for t in data if t['batch'] in (57,63) and t['target']=='past'],16)
brief=[dict(id=i+1,topic=t['topic'],meaning=t['meaning']) for i,t in enumerate(sample)]
save('brief16',brief)
if len(sys.argv)>2:
    manual=json.loads(Path(sys.argv[2]).read_text())
    work=[]
    for item,reference,source in zip(brief,manual,sample,strict=True):
        assert item['id']==reference['id']
        es=source['es']
        assert ', voy a ' in es
        auto=dict(es=es,fr=source['fr'],alt=es.replace(', voy a ',', yo voy a '),foil=es.replace(', voy a ',', no voy a '))
        for method,task in [('manual',reference),('auto',auto)]:
            work.append(dict(**{k:task[k] for k in ('es','fr','alt','foil')},topic=item['topic'],meaning=item['meaning'],method=method))
    random.Random(18445).shuffle(work)
    save('blind32',[dict(id=i+1,**{k:v for k,v in x.items() if k!='method'}) for i,x in enumerate(work)])
    save('key32',[x['method'] for x in work])
