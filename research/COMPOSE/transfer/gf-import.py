"""Compile arbitrary catalog stems into an RGL grammar, compare the JS NP
on identical meanings, parse in both directions and emit an offline intersection."""
from pathlib import Path
import subprocess
import tempfile
import sys
import json
import time
import resource
import re

rgl=Path(sys.argv[1]).resolve()
output=Path(sys.argv[3])
start=time.monotonic()
rows=json.loads(subprocess.check_output(['node',Path(__file__).with_name('gf-input.mjs'),sys.argv[2]]))
ids=['Word'+str(i) for i in range(len(rows))]
with tempfile.TemporaryDirectory() as work:
    d=Path(work)
    (d/'Imported.gf').write_text('abstract Imported = { flags startcat = Object ; cat Object ; fun '+', '.join(ids)+' : Object ; }')
    langs=['Spa','Fre']
    for idx,lang in enumerate(langs):
        code='concrete Imported'+lang+' of Imported = open Syntax'+lang+', Lexicon'+lang+', Paradigms'+lang+' in { lincat Object = Utt ; lin\n'
        for var,n in zip(ids,rows):
            det='thePl_Det' if n['sp'] else 'the_Det'
            stem=n[['head','frHead'][idx]]
            gender='feminine' if n[['sg','fg'][idx]]=='f' else 'masculine'
            # A plural surface is the only form we know. Supply it explicitly
            # as both stems, but expose only the authorized number in the grammar.
            code+=f'{var} = mkUtt (mkNP {det} (mkCN red_A (mkN "{stem}" "{stem}" {gender}))) ;\n'
        (d/('Imported'+lang+'.gf')).write_text(code+'}')
    subprocess.run(['gf','-make',f'--path=.:{rgl}/alltenses:{rgl}/prelude','ImportedSpa.gf','ImportedFre.gf'],
                   cwd=d,check=True,stdout=subprocess.DEVNULL)
    def query(lines):
        p=subprocess.run(['gf','--run'],input='i Imported.pgf\n'+'\n'.join(lines)+'\n',cwd=d,text=True,capture_output=True,check=True)
        if p.stderr: print(p.stderr[:500],file=sys.stderr)
        return [x.strip() for x in p.stdout.splitlines() if x.strip()]
    results=[]
    for idx,lang in enumerate(langs):
        forms=query(['l -lang=Imported'+lang+' '+v for v in ids])
        assert len(forms)==len(rows),forms[:4]
        # Use a delimiter because a single surface may have several readings.
        commands=[]
        for phrase in forms:
            phrase=phrase.replace("' &+ ","' ")
            commands += [f'p -lang=Imported{lang} "{phrase}"','ps "BOUNDARY"']
        answers=query(commands)
        parsed='\n'.join(answers).split('BOUNDARY')
        assert len(parsed)==len(rows)+1,answers[:8]
        langs_out=[]
        for name,form,readings,n in zip(ids,forms,parsed,rows):
            clean=form.replace("' &+ ","'").replace("l' ","l’").replace("'",'’')
            langs_out.append((clean, name in readings.split(), clean.lower()==n['pair'][idx]))
        results.append(langs_out)
    keep={}; errors=[]
    for n,a,b in zip(rows,*results):
        if all(a[1:]+b[1:]):
            keep[n['key']]=[a[0],b[0]]
        else:
            errors.append([n['key'],a,b])
    output.write_text(json.dumps(keep,ensure_ascii=False))
    print(json.dumps(dict(rows=len(rows),intersection=len(keep),parsed=[sum(x[1] for x in rs) for rs in results],
        identical=[sum(x[2] for x in rs) for rs in results],disagreements=errors[:14],
        pgf=(d/'Imported.pgf').stat().st_size,exportBytes=output.stat().st_size,
        seconds=round(time.monotonic()-start,3),childRss=resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss),ensure_ascii=False))
