"""Blender entry. Reuse the actual trail recipe in a private scratch tree."""
import runpy
import shutil
import sys
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
WORK = HERE.parent/'.work/atelier/trail'
source = ROOT/'scripts/render-trails.py'
script = WORK/'scripts/render-trails.py'
output = HERE/'trail-bogota.webp'
assert WORK.resolve().is_relative_to(HERE.parent) and not output.is_symlink()
script.parent.mkdir(parents=True,exist_ok=True)
shutil.copyfile(ROOT/'scripts/render-rumbo.py',script.with_name('render-rumbo.py'))
code = source.read_text()
# Restrict the substitution to color literals, plus the isolated file destination.
palette=json.loads((HERE/'palette.json').read_text())['bogotaTrail']
for old,new in palette['materialMap'].items():
    assert len(new)==6 and 0<=int(new,16)<=0xffffff
    assert code.count("'"+old+"'")==1
    code=code.replace("'"+old+"'","'"+new+"'")
line="scene.render.filepath=str(root/'assets/cities'/('trail-'+city+'.webp'))"
assert code.count(line)==1
script.write_text(code.replace(line,'scene.render.filepath='+repr(str(output))))
sys.argv=['render-trails.py','--','bogota']
runpy.run_path(str(script))
