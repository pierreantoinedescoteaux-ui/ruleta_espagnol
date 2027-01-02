"""Blender worker. Trace direct modeling calls before the studio batches geometry."""
from collections import Counter, defaultdict
from pathlib import Path
import json, sys, math
import bpy
from mathutils import Vector

HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
sys.dont_write_bytecode=True
args=sys.argv[sys.argv.index('--')+1:]
sys.argv=['extract','--']
import studio, restaurant, plaza
from extract import sources, select, KIT

v=studio.village
out=studio.WORK/'extract'
out.mkdir(exist_ok=True)
assert out.resolve().parent==studio.WORK


def trace(scene):
    """Isolate both batched Rumbo geometry and native Blender objects per call."""
    ctx=bpy.context.scene
    v.colors.clear()
    v.groups.clear()
    v.rng.seed(42)
    v.finish.__globals__['scene']=ctx
    v.scene=ctx
    family,key=scene.split('/')
    if family=='plaza':
        plaza.camera(v,studio.topics)
        fn,values=plaza.scenery,(v,studio.topics,key)
    elif family=='venue':
        fn,values=restaurant.build,(v,studio.topics,studio.recipes[key])
    else:
        fn,values=getattr(studio.city,key),()
    batches=v.mesh.__globals__
    original=batches['groups']
    calls={}
    count=Counter()
    pending={}
    def record(frame,event,result):
        if event not in ('call','return') or frame.f_back is None or frame.f_back.f_code is not fn.__code__:
            return
        if event=='call':
            pending[frame]=set(ctx.objects)
            batches['groups']=defaultdict(lambda:([],[],[]))
        elif frame in pending:
            groups=batches['groups']
            batches['groups']=original
            before=pending.pop(frame)
            added=[o for o in ctx.objects if o not in before and o.type in ('MESH','CURVE')]
            if groups or added:
                label=frame.f_code.co_name
                count[label]+=1
                calls[f'{label}:{count[label]}']=(groups,added,frame.f_back.f_lineno)
    previous=sys.getprofile()
    sys.setprofile(record)
    try:
        fn(*values)
    finally:
        sys.setprofile(previous)
        batches['groups']=original
    if pending or original or not calls:
        raise ValueError('Uncaptured geometry in '+scene)
    return calls


def fit():
    """Project evaluated vertices with modifiers into the existing ortho view."""
    sc=bpy.context.scene
    bpy.context.view_layer.update()
    graph=bpy.context.evaluated_depsgraph_get()
    cam=sc.camera
    view=cam.matrix_world.inverted()
    points=[]
    for obj in sc.objects:
        if obj.type not in ('MESH','CURVE') or obj.hide_render:continue
        visible=obj.evaluated_get(graph)
        mesh=visible.to_mesh()
        try:
            transform=view @ visible.matrix_world
            points.extend(transform @ vertex.co for vertex in mesh.vertices)
        finally:
            visible.to_mesh_clear()
    if not points:raise ValueError('Empty component')
    xmin,ymin,zmin=map(min,zip(*points))
    xmax,ymax,zmax=map(max,zip(*points))
    x,y,z=(xmin+xmax)/2,(ymin+ymax)/2,(zmin+zmax)/2
    span=max(xmax-xmin,ymax-ymin)
    if span<1e-5:raise ValueError('Degenerate component')
    # Preserve the original framing for registration, including offscreen parts.
    window=cam.data.ortho_scale
    rotation=cam.matrix_world.to_quaternion()
    cam.location+=rotation @ Vector((x,y,z+max(span*2,10)))
    cam.data.ortho_scale=span*1.125
    cam.data.clip_end=max(150,span*6)
    return dict(center=[round(.5+x/window,6),round(.5-y/window,6)],
                span=round(cam.data.ortho_scale/window,6))


def prepare(scene,parts,labels,finish):
    """Optional finishing for a curated cutout only. Raw collections stay intact."""
    if not finish:return
    assert scene=='plaza/medellin'
    if finish=='foot-hills':
        # The nine open skirts normally disappear below the skyline. Bring their
        # bottom rings to a common curved baseline and roll the lip inward.
        s,c=math.sin(plaza.ANGLE),math.cos(plaza.ANGLE)
        for label in labels:
            assert label.startswith('mountain:')
            for vs,_,_ in parts[label][0].values():
                assert len(vs)==48*19
                for i,p in enumerate(vs):
                    band=i//48
                    if band>=10:continue
                    x=p.x
                    depth=p.y*c-p.z*s
                    t=band/10
                    target=vs[480+i%48]
                    height=target.y*s+target.z*c
                    base=.12+.85*(abs(x)/9)**2
                    q=v.screen(x*(1-.055*max(0,1-band/3)**2),base+(height-base)*t,depth)
                    vs[i]=q
    elif finish=='end-post':
        assert labels==['cable:1']
        # Match the last vertex of Rumbo cable(), including the scene transform.
        x=2.84+34*.28
        height=5.16+.369*(x-2.84)+.012*(x-2.84)*(x-10.6)
        with v.place(-1.36,0,.16,0,.665):
            top=v.screen(x,height,4.47)
            foot=v.screen(x,5.16,4.47)
            v.rod(v.ink,(top.x,top.y,1.32-(top.y-foot.y)*math.tan(plaza.ANGLE)),top,.071)
            v.box(v.ink,*top,.5,.15,.098,.024)
        batch=parts[labels[0]][0]
        for key,(vs,fs,ms) in v.groups.items():
            vertices,faces,materials=batch[key]
            offset=len(vertices)
            vertices.extend(vs)
            faces.extend(tuple(j+offset for j in f) for f in fs)
            materials.extend(ms)
        v.groups.clear()
    else:raise ValueError(finish)


def render(scene,name,picks,side,finish=None):
    def compose():
        parts=trace(scene)
        keep=select(picks,parts)
        prepare(scene,parts,keep,finish)
        for tag,(batch,objects,line) in parts.items():
            if tag not in keep:
                for obj in objects:obj.hide_render=True
                continue
            for key,(vertices,faces,materials) in batch.items():
                vs,fs,ms=v.groups[key]
                offset=len(vs)
                vs.extend(vertices)
                fs.extend(tuple(j+offset for j in f) for f in faces)
                ms.extend(materials)
        v.finish()
        info=fit()
        info['calls']={k:parts[k][-1] for k in keep}
        (out/(name+'.json')).write_text(json.dumps(info))
        sc=bpy.context.scene
        sc.render.resolution_x=sc.render.resolution_y=side
        sc.cycles.samples=20
        sc.cycles.seed=7
        sc.cycles.device='CPU'
    compose.__name__=name
    studio.city.render(compose,destination=out,quality=96)


def assemble(name,scene,calls,labels,preview=None):
    """Close each mesh batch separately. Preserve local modifiers and world transforms."""
    sc=bpy.context.scene
    col=bpy.data.collections.new(name)
    sc.collection.children.link(col)
    for label in labels:
        groups,native,_=calls[label]
        before=set(sc.objects)
        v.groups.clear()
        v.groups.update(groups)
        v.finish()
        v.groups.clear()
        for obj in [*native,*(o for o in sc.objects if o not in before)]:
            for parent in list(obj.users_collection):parent.objects.unlink(obj)
            col.objects.link(obj)
            obj.name=name+' '+label
    bpy.context.view_layer.update()
    corners=[obj.matrix_world @ Vector(c) for obj in col.objects for c in obj.bound_box]
    lo,hi=map(min,zip(*corners)),map(max,zip(*corners))
    x,y,z=lo
    a,b,_=hi
    col.instance_offset=((x+a)/2,(y+b)/2,z)
    col['source_scene']=scene
    col['source_calls']=' '.join(labels)
    if preview:
        col.asset_mark()
        col.asset_data.description=scene+' / '+col['source_calls']
        for tag in ('Ruleta',*scene.split('/')):col.asset_data.tags.new(tag)
        # Background Blender defers the UI preview operator. Supply real pixels.
        img=bpy.data.images.load(str(preview))
        img.colorspace_settings.name='Non-Color'
        scale=min(1,240/max(img.size))
        w,h=[max(1,round(d*scale)) for d in img.size]
        img.scale(w,h)
        thumb=col.preview_ensure()
        thumb.image_size=w,h
        thumb.image_pixels_float=img.pixels[:]
        bpy.data.images.remove(img)
    return col


def verify(path,names,previews=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    with bpy.data.libraries.load(str(path),assets_only=True) as (library,dest):
        assert set(library.collections)==set(names),library.collections
        dest.collections=list(library.collections)
    for col in dest.collections:
        assert col.asset_data and col.objects and col['source_calls']
        if previews:assert col.preview and col.preview.image_size[0]>0 and max(col.preview.image_pixels_float[:][3::4])>.95,col.name
        for obj in col.objects:
            assert obj.type in ('MESH','CURVE') and obj.data
            assert len(obj.material_slots) and all(m.material for m in obj.material_slots),obj.name
    print('Reopened',path,len(names),'collection assets',flush=True)


def split(scene,web):
    key=scene.replace('/','-')
    folder=out/key
    folder.mkdir(exist_ok=True)
    assert folder.resolve().parent==out
    groups={}
    data={}
    def compose():
        calls=trace(scene)
        for label,(_,_,line) in calls.items():
            name=key+' '+label.replace(':','-')
            groups[label]=assemble(name,scene,calls,[label])
            data[label]=dict(collection=name,line=line,calls=[label])
        sc=bpy.context.scene
        assert set(o for o in sc.objects if o.type in ('MESH','CURVE'))==set(o for c in groups.values() for o in c.objects)
        sc.render.resolution_x=540
        sc.render.resolution_y=324 if scene.startswith('plaza/') else 540
        sc.cycles.samples=8
        sc.cycles.seed=7
    compose.__name__='assembled'
    studio.city.render(compose,destination=folder,quality=94)
    sc=bpy.context.scene
    sc.render.filepath='//proof-'
    path=folder/(key+'.blend')
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True,check_existing=False)
    if web:
        cam=sc.camera
        origin=cam.matrix_world.copy()
        scale=cam.data.ortho_scale
        for label,col in groups.items():
            if label.startswith('sky:'):continue
            for group in groups.values():
                for obj in group.objects:obj.hide_render=group!=col
            cam.matrix_world=origin.copy()
            cam.data.ortho_scale=scale
            data[label].update(fit(),side=256)
            sc.render.resolution_x=sc.render.resolution_y=256
            sc.render.filepath=str(folder/('raw-'+label.replace(':','-')+'.webp'))
            bpy.ops.render.render(write_still=True)
    (folder/'groups.json').write_text(json.dumps(data,indent=2))
    bpy.ops.wm.open_mainfile(filepath=str(path))
    assert {c.name for c in bpy.data.collections if c.get('source_scene')}=={d['collection'] for d in data.values()}
    assert all(c.objects and not c.asset_data for c in bpy.data.collections if c.get('source_scene'))
    print('Reopened',scene,len(data),'source groups')


def empty():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    studio.city.materials.clear()
    bpy.ops.object.camera_add()
    bpy.context.scene.camera=bpy.context.object
    bpy.context.object.data.type='ORTHO'
    bpy.ops.object.light_add(type='AREA')


def assets():
    empty()
    items=json.loads((KIT/'parts.json').read_text())['parts']
    marked=set()
    for scene in sorted(set(i['scene'] for i in items.values())):
        if scene not in sources():raise ValueError(scene)
        calls=trace(scene)
        for name,item in items.items():
            if item['scene']!=scene:continue
            labels=select(item['picks'],calls)
            # Each recipe gets independent objects, even when selections overlap.
            subset={k:(batch,[o.copy() for o in objects],line)
                    for k,(batch,objects,line) in calls.items() if k in labels}
            prepare(scene,subset,labels,item.get("finish"))
            col=assemble('Ruleta '+name,scene,subset,labels,KIT/(name+'.webp'))
            col.asset_data.description+=' · '+item['review']['reason']
            for tag in item['search'].split():col.asset_data.tags.new(tag)
            marked.add(col)
    path=studio.WORK/'Ruleta-parts.blend'
    # A normal save preserves custom collection previews in Blender 4.3.
    # Arrange instances on a contact sheet. Source coordinates stay untouched.
    sc=bpy.context.scene
    for col in marked:sc.collection.children.unlink(col)
    for o in list(sc.objects):bpy.data.objects.remove(o,do_unlink=True)
    for i,col in enumerate(sorted(marked,key=lambda c:c.name)):
        obj=bpy.data.objects.new(col.name,None)
        obj.instance_type='COLLECTION'
        obj.instance_collection=col
        size=max((o.matrix_world@Vector(p)-col.instance_offset).length
                 for o in col.objects for p in o.bound_box)
        obj.scale=(1.4/size,)*3
        obj.location=((i%5-2)*3.4,(2-i//5)*3.4,0)
        sc.collection.objects.link(obj)
    # A miniature can import unrelated scenery into this disposable scene.
    # Purge unused materials and texture references before distributing assets.
    bpy.data.orphans_purge(do_recursive=True)
    assert not any(img.source=='FILE' for img in bpy.data.images)
    sc.render.filepath='//proof-'
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True,check_existing=False)
    verify(path,[c.name for c in marked],True)


if __name__=='__main__':
    request=json.loads(args[0])
    for row in request:
        if row.get('assets'):
            assets()
            continue
        scene=row['scene']
        if scene not in sources():raise ValueError(scene)
        if row.get('split'):
            split(scene,row['web'])
        elif row.get('scan'):
            empty()
            data=trace(scene)
            for label,(_,_,line) in data.items():
                print(scene,label,'line',line)
        else:
            import re
            assert re.fullmatch('[a-z0-9-]+',row['name']) and 64<=row['side']<=640
            render(**row)
