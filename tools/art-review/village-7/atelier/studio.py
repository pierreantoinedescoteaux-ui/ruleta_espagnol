"""Review-only Blender entry point. Run via the instructions in SKILL.md."""
import sys
import json
from math import radians
from pathlib import Path
from runpy import run_path
from shutil import copyfile, copytree
from types import SimpleNamespace

import bpy

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
WORK = HERE.parent / '.work/atelier'
OUT = HERE / 'art'
OUT.mkdir(exist_ok=True)
WORK.mkdir(parents=True, exist_ok=True)
assert OUT.resolve().parent == HERE and WORK.resolve().parent.parent == HERE.parent
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True

# render-cities creates its output directory at import. Keep its entire root
# in an ignored sandbox and explicitly override the destination on every render.
scripts = WORK / 'scripts'
scripts.mkdir(exist_ok=True)
(WORK / 'assets').mkdir(exist_ok=True)
for name in ['render-cities.py', 'topics.py']:
    copyfile(ROOT/'scripts'/name, scripts/name)
copytree(ROOT/'scripts/kit', scripts/'kit', dirs_exist_ok=True)
topics = SimpleNamespace(**run_path(str(scripts/'topics.py')))
city = topics.cities
assert city.root == WORK
jobs = sys.argv[sys.argv.index('--')+1:]
quick = 'draft' in jobs
if quick:
    jobs.remove('draft')


recipes=json.loads((HERE/'recipes.json').read_text())
LIB=WORK/('drafts' if quick else 'renders')
LIB.mkdir(exist_ok=True)
assert LIB.resolve().parent==WORK


def render(name):
    def compose():
        # The city exporter resets Blender before calling compose.
        v = village
        v.colors.clear()
        v.groups.clear()
        v.rng.seed(42)
        sc = bpy.context.scene
        v.finish.__globals__['scene'] = sc
        v.scene = sc
        if name in recipes:
            from parts import build
            build(v,topics,recipes[name])
            w,h=320,320
        elif name in ['one','two','three','four','angle','lever','knob']:
            from machine import cabinet
            w,h = cabinet(v, topics, name)
        else:
            from plaza import concert
            w,h = concert(v, topics, name)
        v.finish()
        sc.render.resolution_x, sc.render.resolution_y = (w//2,h//2) if quick else (w,h)
        sc.cycles.samples = 6 if quick else (42 if name in ('jump','slip','hold','retry') else 22)
        sc.cycles.seed = 7
        sc.cycles.device = 'CPU'
        sc.cycles.use_adaptive_sampling = name in ['cartagena','medellin','salento','cali','bogota','leticia'] and not quick
        sc.cycles.adaptive_threshold = .065
        sc.cycles.adaptive_min_samples = 8
        sc.render.threads_mode = 'FIXED'
        sc.render.threads = 4
    compose.__name__ = name
    city.render(compose, destination=LIB if name in recipes else WORK if quick else OUT,
                quality=90 if name in recipes else 96)


village = SimpleNamespace(**run_path(str(ROOT/'scripts/render-rumbo.py')))
for job in jobs:
    if not job.isalpha():
        raise ValueError(job)
    render(job)
