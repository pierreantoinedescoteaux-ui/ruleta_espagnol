"""Local recipe parts for the review library. Blender 4.3."""
from math import sin,cos,pi,tau
import bpy
from sourcekit import source, ATLAS


def item_mesh(t,recipe):
    """Only positions, face indices and UVs. No MTL, scripts or external references."""
    source('LICENSE.txt')
    vertices,uv,faces,coords=[],[],[],[]
    for line in source(recipe['file']).read_text().splitlines():
        k,*args=line.split() or ['']
        if k=='v':
            x,y,z=map(float,args)
            vertices.append((x,-z,y))
        if k=='vt':
            uv.append(tuple(map(float,args)))
        if k=='f':
            indices=[tuple(map(int,a.split('/')[:2])) for a in args]
            faces.append(tuple(i-1 for i,j in indices))
            coords.append([uv[j-1] for i,j in indices])
    if recipe.get('paint') and recipe['builder']=='lamp':
        # Lift and narrow only the shade. Give the stem space at phone size.
        shaped=set()
        for face,row in zip(faces,coords):
            if int(row[0][0]*8)==1:
                for i in face:
                    if i in shaped:
                        continue
                    shaped.add(i)
                    x,y,z=vertices[i]
                    r=.403-.219*(z-.30)/.70
                    if .31<z<.32 or z==1 and x*x+y*y<.05:
                        r-=.038
                    k=r/(x*x+y*y)**.5
                    vertices[i]=[x*k,y*k,.53+.49*(z-.28)/.74]
    mesh=bpy.data.meshes.new(recipe['builder'])
    mesh.from_pydata(vertices,[],faces)
    obj=bpy.data.objects.new(recipe['builder'],mesh)
    bpy.context.scene.collection.objects.link(obj)
    paint=recipe.get('paint')
    if paint:
        # Stable UV regions in this revision identify material families.
        keys=list(paint)
        for key in keys:
            mesh.materials.append(t.material(paint[key]))
        for poly,row in zip(mesh.polygons,coords):
            cells={str(int(u*8))+str(int(v*4)) for u,v in row}
            if len(cells)!=1:
                raise ValueError(cells)
            poly.material_index=keys.index(cells.pop())
        bevel=obj.modifiers.new('Enamel edge','BEVEL')
        bevel.width=.015*recipe['size']
        bevel.segments=3
        obj.modifiers.new('Normals','WEIGHTED_NORMAL')
    else:
        # Baseline uses original UVs and the supplied color atlas.
        layer=mesh.uv_layers.new()
        for i,coord in enumerate(p for row in coords for p in row):
            layer.data[i].uv=coord
        mat=bpy.data.materials.new('KayKit')
        mat.use_nodes=True
        tree=mat.node_tree
        tex=tree.nodes.new('ShaderNodeTexImage')
        tex.image=bpy.data.images.load(str(source(ATLAS)))
        tree.links.new(tex.outputs['Color'],tree.nodes['Principled BSDF'].inputs['Base Color'])
        mesh.materials.append(mat)
    return obj


def flower(v,paint):
    for i in range(6):
        a=tau*i/6
        v.ball(paint['petal'],.308*cos(a),0,.308*sin(a),.41,.23,.41,20)
    v.ball(paint['center'],0,-.129,0,.411,.213,.411,24)


def ring(v,color,z,r,thickness):
    v.rings(color,[[((r+thickness*cos(a))*cos(b),(r+thickness*cos(a))*sin(b),z+thickness*sin(a))
                    for b in [i*tau/48 for i in range(48)]]
                   for a in [i*tau/12 for i in range(13)]],48,caps=False)


def build(v,t,recipe):
    kind=recipe['builder']
    paint=recipe.get('paint')
    if 'file' in recipe:
        item_mesh(t,recipe)
        t.frame(0,0,recipe['height'],.45,.46,recipe['size'])
        if not paint:
            return
        if kind=='chair':
            with v.place(.28,-.224,.70,-.11,.286,-.64):
                flower(v,dict(petal='fff3cd',center=paint['02']))
        elif kind=='lamp':
            ring(v,'e9382f',.544,.406,.031)
            ring(v,'fff3ca',.598,.375,.018)
            ring(v,'fff3ca',1.007,.183,.016)
        elif kind=='cactus':
            ring(v,'ffb61e',.253,.262,.014)
            with v.place(.071,-.029,.548,.26,.124,-.32):
                flower(v,dict(petal='ff2756',center='ffbf18'))
        return
    if kind=='restaurant':
        import restaurant
        restaurant.build(v,t,recipe)
    elif kind=='clinic':
        import clinic
        clinic.build(v,t,recipe)
    elif kind=='dinner':
        dinner(v,t,recipe)
    elif kind=='flower':
        t.frame(0,0,0,.37,.26,1.34)
        flower(v,paint)
    elif kind=='reward':
        # Standalone decorative study. Host supplies all achievement semantics.
        t.frame(0,0,.11,.32,.24,2.35)
        for s,c in [(-1,'00827e'),(1,'00bba3')]:
            v.box(c,s*.317,.106,.53,.396,.182,1.04,.053,(0,s*.50,0))
            v.box('ffe89b',s*.317,.008,.53,.071,.022,1,.01,(0,s*.50,0))
        for c,y,r in [('c9581f',.06,.77),('ffbb16',-.071,.756),('ffe59a',-.14,.697),('018989',-.202,.628)]:
            v.rod(c,(0,y-.052,-.206),(0,y+.12,-.206),r,n=56)
        with v.place(0,-.297,-.206):
            flower(v,paint)
    else:
        raise ValueError(kind)

def dinner(v,t,recipe):
    """Invitation for two. Keep the settings visible on either side of the vase."""
    t.frame(0,0,.91,.235,.462,3.94)
    wood,linen,petal=map(recipe['paint'].get,['wood','linen','petal'])
    def furniture(index,paint):
        return item_mesh(t,dict(builder='furniture',file=recipe['pieces'][index],
                                size=1.2,paint=paint))
    # The tabletop overlaps the undercloth by a small amount.
    table=furniture(0,{'03':wood,'13':'cf762a'})
    table.scale=(1.33,1.30,.936)
    for s in [-1,1]:
        chair=furniture(1,{'03':wood,'22':'008e88'})
        chair.location=(1.034*s,.214,0)
        chair.rotation_euler.z=-s*1.21
        chair.scale=(1.04,1.04,1.08)
    v.rod(linen,(0,0,.922),(0,0,1.033),1.02,n=64)
    ring(v,'ffc23a',.988,1.015,.028)
    # Curved linen skirt, lifted between the seats.
    rings=[]
    for z,r in [(.70,1.066),(.725,1.073),(.97,1.028),(1.038,1.006)]:
        loop=[]
        for i in range(96):
            a=i*tau/96
            fold=max(0,1-z)*.093*sin(14*a)
            loop.append(((r+fold)*cos(a),(r+fold)*sin(a),z+.49*fold))
        rings.append(loop)
    v.rings(linen,rings,96,caps=False)
    ring(v,'ffbc23',.965,1.039,.022)
    for s in [-1,1]:
        x,y=.604*s,-.117
        v.rod('138c94',(x,y,1.037),(x,y,1.096),.302,n=48)
        v.rod('fffcdb',(x,y,1.083),(x,y,1.115),.263,n=40)
        v.box('ec5253',x,y,1.145,.166,.382,.073,.026,(0,0,-s*.44))
        v.rod('ffb522',(x-.202*s,y-.26,1.069),(x+.142*s,y-.344,1.069),.021)
        v.ball('fff09f',x+.152*s,y-.344,1.069,.116,.082,.044)
    v.ball('007c85',0,.117,1.229,.46,.409,.48,24)
    v.rod('00aa9c',(0,.117,1.32),(0,.117,1.54),.121,.163,n=32)
    ring_at=(0,.117,1.519)
    with v.place(*ring_at):
        ring(v,'ffc923',0,.155,.023)
    for j,(x,y,z,c) in enumerate([(-.276,.106,1.799,petal),(.24,.09,1.88,'ff8e12'),
                                  (.014,.172,2.004,'e52a41'),(0,-.059,1.727,'ff526e')]):
        v.rod('00744f',(0,.117,1.47),(x,y,z),.022)
        with v.place(x,y,z,x*1.6,.398,-.28):
            flower(v,dict(petal=c,center='ffcf30'))
    for s in [-1,1]:
        with v.place(.23*s,.15,1.621,.12,1,.04):
            v.ball('24ae57',0,0,0,.32,.17,.133,16)
