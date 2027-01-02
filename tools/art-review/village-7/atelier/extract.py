"""Split existing Ruleta scenes at modeling calls. Run with --help."""
from pathlib import Path
import argparse, hashlib, json, re, subprocess, sys

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[3]
WORK=HERE.parent/'.work/atelier/extract'
KIT=HERE/'motion/extracted'
SPEC=KIT/'parts.json'


def sources():
    cities=json.loads((HERE/'palette.json').read_text())['stage']
    return ['venue/terrace',*('plaza/'+k for k in cities),
            *('tile/'+k for k in [*cities,'gym','cafe','salsa','bus'])]


def select(picks,calls):
    result=[]
    for key in picks:
        if key not in calls or key in result:
            raise ValueError('Missing or repeated call '+key+' in '+str(list(calls)))
        if key.startswith('sky:'):raise ValueError('Leave sky to the host')
        result.append(key)
    if not result:raise ValueError('No calls selected')
    return result


def run(rows):
    if not rows:return
    subprocess.run(['blender','-b','-t','4','--factory-startup','--python-exit-code','1',
                    '-P',str(HERE/'extract_blender.py'),'--',json.dumps(rows)],check=True)


def image(name):
    from PIL import Image
    src=Image.open(WORK/(name+'.webp'))
    if src.mode!='RGBA':raise ValueError('Missing alpha '+name)
    l,t,r,b=src.getbbox()
    if min(l,t,src.width-r,src.height-b)<3:raise ValueError('Clipped '+name)
    bounds=(l-2,t-2,r+2,b+2)
    return src.crop(bounds),bounds


def token(row,version):
    files=[HERE/f for f in ('extract.py','extract_blender.py','studio.py')]
    files.extend(ROOT/'scripts'/f for f in ('render-cities.py','render-rumbo.py','topics.py'))
    if row['scene'].startswith('venue/'):files.extend([HERE/'restaurant.py',HERE/'recipes.json'])
    elif row['scene'].startswith('plaza/'):
        files.extend([HERE/'plaza.py',HERE/'palette.json',ROOT/'scripts/render-postcards.py'])
    else:
        files.extend(sorted((ROOT/'scripts/kit').rglob('*.glb')))
    h=hashlib.sha256(json.dumps([row,version],sort_keys=True).encode())
    for path in files:h.update(path.read_bytes())
    return h.hexdigest()


def build(names,force):
    from inventory import records
    spec=json.loads(SPEC.read_text())['parts']
    chosen=list(dict.fromkeys(names or spec))
    if not set(chosen)<=set(spec):raise ValueError('Unknown name. Run list first.')
    version=subprocess.check_output(['blender','--version'],text=True).splitlines()[0]
    if not version.startswith('Blender 4.3.'):raise ValueError(version)
    jobs=[]
    marks={}
    old=json.loads((KIT/'placement.json').read_text()) if (KIT/'placement.json').is_file() else {}
    old={k:v for k,v in old.items() if k in spec}
    for name in chosen:
        item=spec[name]
        row=dict(name=name,scene=item['scene'],picks=item['picks'],side=item.get('side',256),finish=item.get('finish'))
        if not re.fullmatch('[a-z0-9-]+',name) or row['scene'] not in sources():raise ValueError(row)
        mark=WORK/(name+'.cache')
        sig=token(row,version)
        marks[name]=(mark,sig)
        path=KIT/(name+'.webp')
        if not force and name in old and mark.is_file() and path.is_file() and json.loads(mark.read_text())==[sig,hashlib.sha256(path.read_bytes()).hexdigest(),old[name]]:
            continue
        jobs.append(row)
    print(len(chosen),'selected,',len(jobs),'to render',flush=True)
    run(jobs)
    ready={}
    for row in jobs:
        name=row['name']
        im,box=image(name)
        path=WORK/(name+'.packed.webp')
        im.save(path,quality=92,method=5)
        info=json.loads((WORK/(name+'.json')).read_text())
        # Original center coordinates use one camera width as the unit.
        old[name]=project(row['scene'],row['side'],im,box,info)
        ready[name]=path.read_bytes()
    for name,pixels in ready.items():
        (KIT/(name+'.webp')).write_bytes(pixels)
        mark,sig=marks[name]
        mark.write_text(json.dumps([sig,hashlib.sha256(pixels).hexdigest(),old[name]]))
    (KIT/'placement.json').write_text(json.dumps(old,sort_keys=True,indent=2)+'\n')
    (KIT/'catalog.json').write_text(json.dumps(records(KIT),indent=2)+'\n')


def project(scene,side,im,box,info):
    cx,cy=info['center']
    u=info['span']/side
    aspect=5/3 if scene.startswith('plaza/') else 1
    return dict(scene=scene,calls=list(info['calls']),
                xywh=[round(cx+(box[0]-side/2)*u,6),
                      round(.5+aspect*(cy-.5+(box[1]-side/2)*u),6),
                      round(im.width*u,6),round(im.height*u*aspect,6)])


def split(scene,web):
    prefix=scene.replace('/','-')
    run([dict(scene=scene,split=True,web=web)])
    if not web:return
    folder=WORK/prefix
    data=json.loads((folder/'groups.json').read_text())
    for label,item in data.items():
        if 'span' not in item:continue
        name=label.replace(':','-')+'.webp'
        im,box=image(prefix+'/raw-'+name[:-5])
        im.save(folder/name,quality=92,method=5)
        item.update(src=name,width=im.width,height=im.height,
                    **project(scene,item['side'],im,box,item))
    (folder/'layers.json').write_text(json.dumps(data,indent=2)+'\n')
    from review_parts import triage
    triage(folder)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    subs=parser.add_subparsers(required=True,dest='mode')
    subs.add_parser('list')
    subs.add_parser('assets',help='Build a native Asset Browser file of the registered parts')
    raw=subs.add_parser('split',help='Keep the complete scene as named Blender collections')
    raw.add_argument('scene',choices=sources())
    raw.add_argument('--web',action='store_true',help='Also export every group except the sky as WebP')
    scan=subs.add_parser('scan')
    scan.add_argument('scene',choices=sources())
    preview=subs.add_parser('preview')
    preview.add_argument('scene',choices=sources())
    preview.add_argument('calls',nargs='+')
    batch=subs.add_parser('build')
    batch.add_argument('names',nargs='*')
    batch.add_argument('--force',action='store_true')
    args=parser.parse_args()
    if args.mode=='list':
        print('Scenes:',*sources())
        for name,item in json.loads(SPEC.read_text())['parts'].items():print(name,item['scene'],*item['picks'])
        return
    WORK.mkdir(exist_ok=True,parents=True)
    if WORK.resolve().parent!=HERE.parent/'.work/atelier' or KIT.resolve().parent!=HERE/'motion':
        raise ValueError('Review paths only')
    if args.mode=='split':split(args.scene,args.web)
    if args.mode=='assets':
        from inventory import records
        from review_parts import verify
        verify(KIT)
        if records(KIT)!=json.loads((KIT/'catalog.json').read_text()):
            raise ValueError('Rebuild before making Blender assets')
        run([dict(assets=True)])
    if args.mode=='scan':run([dict(scan=True,scene=args.scene)])
    if args.mode=='preview':
        run([dict(scene=args.scene,name='preview',picks=args.calls,side=192)])
        result=WORK/'proof.webp'
        image('preview')[0].save(result,quality=92)
        print(result)
    if args.mode=='build':build(args.names,args.force)


if __name__=='__main__':
    main()
