"""Library-first batch planner. All render IDs are local and allow-listed."""
import argparse
import unicodedata
from hashlib import sha256
import json
import re
import subprocess
import time
from pathlib import Path
from PIL import Image

from sourcekit import HERE, WORK, ATLAS, source
from wardrobe import LOOKS

ROOT=HERE.parents[3]
RECIPES=json.loads((HERE/'recipes.json').read_text())
CITIES='cartagena medellin salento cali bogota leticia'.split()
CAST='hold jump slip retry'.split()
SHELL='one two three four angle lever knob'.split()
JOBS=SHELL+CITIES+CAST+list(RECIPES)
if len(set(JOBS))!=len(JOBS) or not all(re.fullmatch('[a-z]+',n) for n in JOBS):
    raise ValueError('Duplicate or unsafe job ID')
if not WORK.resolve().is_relative_to(HERE.parent):
    raise ValueError(WORK)


def coverage():
    js="""import {batches} from './js/learning-batches.js'
    import {topicArt} from './js/topic-art.js'
    console.log(JSON.stringify(batches.map(b=>[b.unit,topicArt(b.unit)])))"""
    rows=json.loads(subprocess.check_output(['node','--input-type=module','-e',js],cwd=ROOT))
    uses={}
    for unit,path in rows:
        if not path or not (ROOT/path).is_file():
            raise ValueError((unit,path))
        uses.setdefault(path,set()).add(unit)
    print(len(rows),'batch rows,',len(dict(rows)),'unit IDs,',len(uses),'different paths')
    return uses


def index():
    uses=coverage()
    records=[]
    def add(key,role,builder,status,file=None,tags=''):
        row=dict(id=key,role=role,source=builder,status=status,search=tags)
        if file:
            path=str(file.relative_to(ROOT))
            with Image.open(file) as im:
                row.update(path=path,size=list(im.size),bytes=file.stat().st_size,
                           units=sorted(uses.get(path,[])))
        records.append(row)
    builders={f.name:f.read_text() for f in sorted((ROOT/'scripts').glob('topic*.py'))}
    for file in sorted((ROOT/'assets/topics').glob('*.webp')):
        fn='medal' if file.stem=='group-run' else file.stem
        name=next((n for n,s in builders.items() if 'def '+fn+'(' in s),'see docs/IMAGES.md')
        add('topic/'+file.stem,'unit.object',name,'existing',file)
    for file in sorted((ROOT/'assets/cities').glob('*.webp')):
        trail=file.stem.startswith('trail-')
        add('map/'+file.stem,'city.scene' if file.stem in CITIES or trail else 'unit.object',
            'render-trails.py' if trail else 'render-cities.py','existing',file)
    for name in ('rumbo','medellin','salento','velitas','cartagena'):
        add('view/'+name,'landscape','render-rumbo.py' if name=='rumbo' else 'render-postcards.py',
            'existing',ROOT/'assets'/(name+'.webp'))
    for name in ('band.png','pair.webp'):
        add(name,'sprint.'+name.split('.')[0],'js/plaza.js','existing',ROOT/'assets'/name)
    for file in sorted((ROOT/'assets/tour').glob('*.webp')):
        add('tour/'+file.stem,'prop','render-chiva.py','existing',file)
    for key,look in LOOKS.items():
        add('outfit/'+key,'costume','wardrobe.py','review',tags=' '.join(look))
    for key in JOBS:
        if key in RECIPES:
            r=RECIPES[key]
            add(key,'reward.object' if r['builder']=='reward' else 'unit.object',
                r['builder']+'.py' if r['builder'] in ['clinic','restaurant'] else 'parts.py','CC0 trial' if 'file' in r or 'pieces' in r else 'study',tags=r['builder']+' '+r.get('file',''))
        else:
            role,builder=('cabinet','machine') if key in SHELL else (
                ('ensemble','cast') if key in CAST else ('sprint.stage','plaza'))
            add(key,role,builder+'.py','review',HERE/'art'/(key+'.webp'))
    for layer in ['sail','bay']:
        add('motion/'+layer,'motion layer','layers.py','review',HERE/'motion'/(layer+'.webp'),'cartagena')
    add('trail-study/bogota','city.scene','trail.py','review',HERE/'trail-bogota.webp')
    from inventory import collections
    places=HERE/'motion/extracted/places.json'
    city_sets=json.loads(places.read_text())['cities'] if places.exists() else {}
    for folder,catalog in collections():
        for entry in catalog['entries']:
            add(entry['id'],entry['role'],catalog['source'],catalog['status'],folder/entry['src'],
                entry['search']+' '+entry['consumer']+' cutout')
            row=records[-1]
            row.update(anchor=entry['anchor'],kind=catalog['kind'],rights=catalog['rights'])
            locations=[city for city,s in city_sets.items() if entry['id'] in s['local']+s['reuse']]
            if locations:row['cities']=locations
    if len(records)!=len({r['id'] for r in records}):raise ValueError('Duplicate library id')
    return records


def output(job,draft=False):
    directory=(WORK/('drafts' if draft else 'renders') if job in RECIPES else
               WORK if draft else HERE/'art')
    path=directory/(job+'.webp')
    if job not in JOBS or not path.resolve().is_relative_to(HERE.parent) or path.is_symlink():
        raise ValueError(job)
    return path


def fingerprint(job,draft,version):
    data=RECIPES.get(job,{})
    files=[HERE/'studio.py',*(ROOT/'scripts'/x for x in ('render-rumbo.py','render-cities.py','topics.py'))]
    if job in SHELL:
        files.append(HERE/'machine.py')
    elif job in CAST:
        files.extend(HERE/x for x in ['plaza.py','cast.py','wardrobe.py','platforms.py'])
    elif job in CITIES:
        data=json.loads((HERE/'palette.json').read_text())['stage'][job]
        files.append(HERE/'plaza.py')
        if job=='cartagena':
            files.append(ROOT/'scripts/render-postcards.py')
    else:
        files.extend([HERE/'parts.py',HERE/'sourcekit.py'])
        if data.get('builder')=='restaurant':
            files.append(HERE/'restaurant.py')
        if data.get('builder')=='clinic':
            files.append(HERE/'clinic.py')
        if 'pieces' in data:
            files.extend(source(n) for n in ['LICENSE.txt',*data['pieces']])
        if 'file' in data:
            files.extend(source(n) for n in ['LICENSE.txt',ATLAS,data['file']])
    h=sha256(json.dumps([job,data,draft,version],sort_keys=True).encode())
    for f in files:
        h.update(sha256(f.read_bytes()).digest())
    return h.hexdigest()


def inspect(job,draft):
    path=output(job,draft)
    if not path.exists():
        return None
    w,h=((320,320) if job in RECIPES else
         (1072,{'four':870,'angle':744}.get(job,620)) if job in SHELL else (1080,648))
    try:
        with Image.open(path) as im:
            a=im.convert('RGBA').getchannel('A')
            if im.format!='WEBP' or im.size!=((w//2,h//2) if draft else (w,h)):
                return None
            if job in CITIES:
                if a.getextrema()!=(255,255):
                    return None
            else:
                if a.getextrema()!=(0,255):
                    return None
                l,t,r,b=a.getbbox()
                if min(l,t,im.width-r,im.height-b)<1:
                    return None
    except OSError:
        return None
    return sha256(path.read_bytes()).hexdigest()


def build(jobs,draft=False,force=False,plan=False):
    start=time.monotonic()
    ordered=list(dict.fromkeys(jobs))
    if not ordered or set(ordered)-set(JOBS):
        raise ValueError('Choose valid local jobs')
    version=subprocess.check_output(['blender','--version'],text=True).splitlines()[0]
    if not version.startswith('Blender 4.3.'):
        raise RuntimeError('Review studio requires Blender 4.3.x')
    queue={}
    cache=WORK/('cache-draft' if draft else 'cache')
    cache.mkdir(exist_ok=True,parents=True)
    for key in ordered:
        mark=cache/(key+'.json')
        expected=fingerprint(key,draft,version)
        digest=inspect(key,draft)
        if not force and digest and mark.exists() and json.loads(mark.read_text())==[expected,digest]:
            continue
        queue[key]=(expected,mark)
    print(len(jobs),'requests,',len(ordered),'unique,',len(queue),'to render',list(queue),flush=True)
    if not plan and queue:
        cmd=['blender','-b','-t','4','--factory-startup','--python-exit-code','1','-P',
             str(HERE/'studio.py'),'--']+(['draft'] if draft else [])+list(queue)
        with (cache/'build.log').open('w') as log:
            subprocess.run(cmd,cwd=ROOT,stdout=log,stderr=subprocess.STDOUT,check=True)
        for key,(sig,path) in queue.items():
            digest=inspect(key,draft)
            if not digest:
                raise ValueError('Check alpha or dimensions for '+key)
            path.write_text(json.dumps([sig,digest]))
            print(key,output(key,draft).stat().st_size,'bytes')
    print(round(time.monotonic()-start,2),'seconds')
    return list(queue)


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('action',choices=['search','index','plan','build'])
    p.add_argument('keys',nargs='*')
    p.add_argument('--draft',action='store_true')
    p.add_argument('--force',action='store_true')
    args=p.parse_args()
    if args.action in ('search','index'):
        rows=index()
        if args.action=='index':
            WORK.mkdir(exist_ok=True,parents=True)
            (WORK/'catalog.json').write_text(json.dumps(rows,indent=2))
            print(len(rows),'records')
        else:
            for row in rows:
                if all(unicodedata.normalize('NFKD',k.lower()).encode('ascii','ignore').decode() in json.dumps(row).lower() for k in args.keys):
                    print(row['id'],row['role'],row['status'],row['source'],row.get('path',''))
    else:
        build(args.keys,args.draft,args.force,args.action=='plan')
