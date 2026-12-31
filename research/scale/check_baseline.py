"""Replay the pre-Build-2 authored prototype against the same variation metric."""
import json
import subprocess
from transfer import ROOT, inventory, varied

data = json.loads(subprocess.check_output(['node','scripts/study-composition.mjs','--json'],cwd=ROOT))
objects = ['las botas','el abrigo','los guantes','la chaqueta','el vestido','la falda',
           'la camiseta','los zapatos','la manzana','el pimiento','la mochila','el cuaderno']
catalog = inventory()
keys = {c['es']:c['key'] for c in catalog.values() if c['stage']<=51}
rows = [dict(es=es,fr=r['fr'],keys=[keys[objects[r['i']]]],topic=r['q'],target='comparison',
             parts=['plan','condition','description','past','comparison','reason'],
             meaning=dict(context=r['q'],item=objects[r['i']],color=r['c']+' vs '+r['d']))
        for r in data for es in r['answers']]
result = varied(rows,catalog)
print(json.dumps(result,ensure_ascii=False,indent=2))
assert result['distinct_candidates']==516 and result['after_surface_slot_controls']==14
