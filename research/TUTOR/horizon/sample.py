"""Deterministic inspection frame. Include every skip and both reply strata."""
import json,random,sys
rows = [json.loads(x) for x in open(sys.argv[1])]
rng = random.Random(59911)
for stage in (5,20,51,57,63):
    pool=[r for r in rows if r['batch']==stage]
    for group in ([r for r in pool if r.get('skip')], [r for r in pool if r['changed']],
                  [r for r in pool if not r['changed'] and not r.get('skip')]):
        sample=group if group and group[0].get('skip') else rng.sample(group,min(len(group),4))
        for r in sample:
            print(stage,r['topic'],r.get('skip',''),r['output'],'→',r['model'],'/',r['next'] if r['changed'] else '',r['es'] if r['changed'] else '')
