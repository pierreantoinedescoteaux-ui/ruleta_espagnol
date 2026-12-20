"""Render the landmark catalog. Run from the repo root with Blender 4.3.
blender -b -t 2 --python-exit-code 1 -P scripts/render-cities.py [-- cali bogota]
The kit meshes are CC0. Only finished transparent WebP files go into the PWA cache.
"""
from math import pi, sin, cos, radians
from pathlib import Path
import sys
import bpy
from mathutils import Vector

root = Path(__file__).resolve().parents[1]
kit = root / 'scripts/kit'
out = root / 'assets/cities'
out.mkdir(exist_ok=True)
args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
cream, mango, red, berry = 'fff2d3', 'ffb212', 'f3472f', 'ed1763'
ink, wood, emerald, lime, mint = '332341', '9f452e', '008658', '94d62a', '00c5ac'
materials = {}

def material(color):
    if color not in materials:
        m = bpy.data.materials.new(color)
        m.diffuse_color = [((int(color[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)] + [1]
        m.roughness = .7
        materials[color] = m
    return materials[color]

def finish(color, size, angle=(0,0,0), bevel=0, smooth=True):
    obj = bpy.context.object
    obj.dimensions = size
    obj.rotation_euler = angle
    obj.data.materials.append(material(color))
    if smooth:
        for p in obj.data.polygons:
            p.use_smooth = True
    if bevel:
        # Apply scale directly to the mesh to keep the rounded edges uniform.
        for v in obj.data.vertices:
            v.co.x *= obj.scale.x
            v.co.y *= obj.scale.y
            v.co.z *= obj.scale.z
        obj.scale = (1,1,1)
        mod = obj.modifiers.new('edge','BEVEL')
        mod.width = bevel
        mod.segments = 3
        obj.modifiers.new('normals','WEIGHTED_NORMAL')
    return obj

def box(c,x,y,z,w,d,h,r=.05,angle=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(location=(x,y,z))
    return finish(c,(w,d,h),angle,r,False)

def ball(c,x,y,z,w,d,h,angle=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,location=(x,y,z))
    return finish(c,(w,d,h),angle)

def drum(c,x,y,z,w,h,top=1,n=40,angle=(0,0,0)):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=1,radius2=top,depth=1,location=(x,y,z))
    return finish(c,(w,w,h),angle,.038,False)

def rod(c,a,b,width):
    vec = Vector(b)-Vector(a)
    return drum(c,*((Vector(a)+Vector(b))/2),width,vec.length,angle=vec.to_track_quat('Z','Y').to_euler())

def block(style,x,y,w,color,angle=0):
    """Remap the Kenney atlas per face, preserving details, windows and trim."""
    bpy.ops.import_scene.gltf(filepath=str(kit / f'building-small-{style}.glb'))
    obj = next(o for o in bpy.context.selected_objects if o.type=='MESH')
    obj.location=(x,y,-.04)
    obj.rotation_euler.z=angle
    obj.scale=(w,w,w)
    mesh = obj.data
    mesh.materials.clear()
    for c in [ink, '624567', cream, mango, color, '22a995']:
        mesh.materials.append(material(c))
    uv = mesh.uv_layers.active.data
    for poly in mesh.polygons:
        u,v=uv[poly.loop_start].uv
        poly.material_index = (4 if v>.25 else 0 if u<.12 else 1 if u<.25 else 2 if u<.5 else 3 if u<.75 else 5)
    return obj

def base(top='a9ce3b'):
    for z,c,w,h in [(-.39,'b96143',4.5,.37),(-.21,'f3af54',4.88,.28),(-.08,top,4.96,.22)]:
        disc=drum(c,0,0,z,w,h)
        disc.scale.y=.81

def palms(x,y,h):
    rod(wood,(x+.14,y,0),(x,y,h),h*.065)
    for i in range(8):
        a=pi*i/4
        length=h*(.51 if i%2 else .43)
        ball(emerald if i%2 else '72cb2e',x+cos(a)*length*.4,y+sin(a)*length*.4,h,
             length,length*.36,length*.24,(0,.42 if i%2 else -.25,a))
    for i in [-1,1]:
        ball('ad5020',x+i*.12,y-.12,h-.16,.26,.26,.3)

def flowers(x,y,z=0):
    for i,c in enumerate([lime,emerald,'3dc332']):
        ball(c,x+(i-1)*.27,y,z+.15,.57,.62,.41+i*.12)
        ball([berry,cream,mango][i],x+(i-1)*.22,y-.2,z+.36,.2,.2,.2)

def arch(x,y,z,w,h):
    box(ink,x,y,z+h/2,w,.14,h)
    drum(ink,x,y-.02,z+h,w,.14,angle=(pi/2,0,0))

def roof(x,y,z,w,d):
    for i in [-1,1]:
        angle=(0,i*.62,0)
        box(red,x+i*w*.25,y,z+.16*w,w*.64,d,.15,.045,angle)
        for k in range(8):
            box('ff6a37',x+i*w*.25,y+d*(k-3.5)/8,z+.16*w+.06,w*.64,.075,.085,.035,angle)

def cottage(x,y,z,w,color,trim):
    box(color,x,y,z+.48*w,w,w,.96*w)
    roof(x,y,z+.96*w,w*1.16,w*1.23)
    box(trim,x,y-w*.51,z+.33*w,w*.36,.14,.67*w)
    for i in (-1,1):
        box(ink,x+i*w*.34,y-w*.51,z+.5*w,w*.18,.11,w*.28)
    box(trim,x,y,z+w*.11,w*1.04,w*1.03,.14*w)

def cartagena():
    base('fdd48c')
    palms(-1.68,.24,2.14)
    palms(1.55,.58,1.78)
    box(mango,0,0,.79,3.74,1.1,1.56)
    for i in [-1,0,1]:
        arch(i*1.17,-.57,0,.81 if not i else .61,.73)
        box(cream,i*1.17,-.57,1.37,.86,.11,.13)
    box(cream,0,0,1.56,3.95,1.24,.18)
    box(mango,0,0,2.19,1.28,1.2,1.65)
    for z in (1.63,2.9):
        box(cream,0,0,z,1.52,1.39,.19)
    for x in [-.55,.55]:
        box(cream,x,-.61,2.26,.095,.13,1.22)
    for c,r,y in [(ink,1,-.65),('fffbdf',.84,-.73)]:
        drum(c,0,y,2.26,r,.12,angle=(pi/2,0,0))
    rod(ink,(0,-.82,2.26),(0,-.82,2.56),.085)
    rod(ink,(0,-.82,2.26),(.25,-.82,2.14),.085)
    drum('ff9312',0,0,3.48,2.16,1.1,.04,4,(0,0,pi/4))
    ball(mango,0,0,4.09,.21,.21,.32)
    flowers(1.63,-.92)
    flowers(-1.51,-.95)

def medellin():
    base()
    for i,(x,y,s) in enumerate([(-1.44,.5,.92),(-.63,1.12,1.27),(.27,1.09,1.4),(1.31,.46,1.17),(1.38,-.59,.98)]):
        block('acbcd'[i],x,y,s,[mango,red,berry,red,mint][i])
    rod(ink,(-2.15,-.87,2.74),(2.02,-.87,3.91),.085)
    box(ink,-.42,-.88,3.24,.78,.33,.17,.08,(0,-.27,0))
    box(ink,-.42,-.88,2.93,.16,.17,.58)
    box(red,-.42,-.88,1.93,2.03,1.36,1.7,.35)
    box(ink,-.42,-.88,2.09,2.07,1.4,.89,.19)
    for x in [-.84,.01]:
        box('62e7dd',x,-1.56,2.13,.72,.09,.58,.043)
    box('18b5bf',.6,-.86,2.13,.08,.9,.56)
    box(mango,-.42,-1.54,1.46,1.55,.08,.15)
    flowers(-1.43,-.81)
    flowers(.78,-1.31)

def salento():
    base()
    ball('6bbf32',.53,.48,.04,3.35,2.34,1.74)
    palms(-1.22,.27,3.3)
    palms(.18,.93,2.7)
    palms(1.51,.15,2.01)
    cottage(.12,-.65,.08,1.66,cream,'00aa93')
    flowers(-1.24,-.89)
    flowers(1.49,-.77)

def cali():
    base('ffbf68')
    for i in [-1,1]:
        block('a' if i<0 else 'd',i*1.07,.72,1.32,berry if i<0 else mango)
    palms(1.59,.2,2.46)
    for x,y,h,c in [(-.75,-.33,2.45,red),(.67,-.81,1.95,'00b8ab')]:
        drum(c,x,y,h*.29,1.06,h*.58,1.37)
        drum(c,x,y,h*.78,1.44,h*.46,.89)
        for z,w,col in [(h*.26,1.25,mango),(h*.73,1.44,ink),(h*.96,1.42,ink),(h,1.4,cream)]:
            drum(col,x,y,z,w,.13)
        for i in range(6):
            a=i*pi/3
            box('ffc531',x+.69*sin(a),y-.69*cos(a),h*.84,.083,.12,.46)
    for x,z in [(-.2,3.22),(.69,3.49)]:
        ball(ink,x-.18,0,z-.64,.61,.36,.42,(0,-.37,0))
        box(ink,x,0,z,.15,.16,1.27)
    box(ink,.24,0,3.86,1.07,.18,.27,.04,(0,-.3,0))
    flowers(-1.45,-.77)

def bogota():
    base()
    ball('61b52c',0,.27,.22,3.42,2.1,2.74)
    for i,x in enumerate([-1.39,-.41,.47,1.25]):
        block('acba'[i],x,-.89,.79,['dc5138',red,'ee7c24',mango][i])
    box(cream,.04,.28,1.92,2.49,1.26,1.18)
    roof(.21,.28,2.54,2.35,1.51)
    box('fffaf1',-.87,-.08,2.43,.84,.96,2.06)
    arch(-.87,-.59,2.52,.39,.36)
    box(cream,-.87,-.08,3.4,.99,1.1,.16)
    drum('c34431',-.87,-.08,3.74,1.34,.62,0,4,(0,0,pi/4))
    arch(.28,-.37,1.49,.63,.5)
    flowers(1.38,.14)

def leticia():
    base('15cdd4')
    palms(-1.43,.33,2.63)
    palms(1.39,.33,2.76)
    for x in [-.73,.73]:
        for y in [-.73,.73]:
            box(wood,x,y,.46,.18,.19,.94)
    box(wood,0,0,.92,2.32,2.1,.2)
    drum('fdb34c',0,0,1.45,1.94,1.02,1,8)
    arch(0,-.97,1,.64,.46)
    for i in range(3):
        drum(['ca6630','f5961f','ffc539'][i],0,0,2.06+i*.31,3.18-i*.88,.64,.48 if i<2 else .05,10)
    box('bc4734',.31,-1.41,.32,2.29,.49,.39,.18)
    box(mango,.31,-1.43,.5,2.24,.55,.09)
    rod(wood,(-.34,-1.68,.93),(.95,-1.7,.09),.11)
    flowers(-1.64,-.31)
    flowers(1.49,-.4)

# Venue tiles use the same scale and lighting as the regional landmarks.
def cafe():
    base('ffe29a')
    cottage(0,.24,0,2.5,mango,emerald)
    for i in range(-4,5):
        cloth = cream if i%2 else red
        box(cloth,i*.32,-1.29,1.39,.34,.99,.17,.055,(.35,0,0))
        ball(cloth,i*.32,-1.71,1.13,.35,.19,.38)
    palms(-1.65,.12,2.13)
    flowers(1.59,-.81)
    drum(cream,0,-.6,3.47,1.73,.13)
    drum(cream,0,-.6,3.85,1.11,.76,1.35)
    drum('612f32',0,-.6,4.24,1.28,.035)
    ball(cream,.8,-.59,3.89,.83,.28,.69)
    ball('80432d',.88,-.74,3.90,.32,.08,.34)

def gym():
    base('ffb34a')
    block('a',-1.12,.42,1.52,berry)
    block('c',1.04,.48,1.53,mint)
    box('07bfb6',0,-.37,.95,3.41,1.66,1.9)
    box(cream,0,-.37,1.91,3.59,1.74,.26)
    for x in (-1,0,1):
        box(ink,x,-1.2,.77,.75,.13,1.42)
        box('97e8ee',x,-1.29,.93,.6,.04,.84)
    # Oversized dumbbell sign.
    rod(ink,(-1.48,-.64,2.49),(1.48,-.64,3.03),.27)
    for side in (-1,1):
        for x,r,c in [(1.36,.75,ink),(.99,1.28,berry),(.74,1.04,ink)]:
            drum(c,x*side,-.64,2.76+x*side*.18,r,.34,angle=(0,pi/2-.18,0))
    flowers(1.51,-1.16)
    flowers(-1.47,-1)

def salsa():
    base('bdf044')
    block('b',-1.07,.35,1.44,mango)
    block('d',1.03,.38,1.82,berry)
    box(berry,0,-.72,.85,3.3,1.18,1.68)
    for x in (-1.06,0,1.06):
        arch(x,-1.33,0,.81,.75)
    box('9a1165',0,-.76,1.65,3.48,1.37,.36)
    for i in range(-5,6):
        ball(mango if i%2 else cream,i*.3,-1.46,1.65,.18,.16,.18)
    for x,z in [(-.41,2.91),(.77,3.24)]:
        ball(ink,x-.24,-.68,z-.66,.82,.4,.59,(0,-.4,0))
        box(ink,x,-.68,z,.2,.19,1.45)
    box(ink,.18,-.68,3.59,1.4,.21,.37,.04,(0,-.28,0))
    palms(1.68,.5,2.71)

def bus():
    base('9fca44')
    block('c',-.84,.81,1.49,red)
    block('d',.86,.83,1.49,mint)
    palms(-1.72,.38,2.12)
    box(mango,0,-.6,1.12,3.81,1.64,1.81,.32)
    box(ink,0,-.6,1.42,3.86,1.71,.8,.21)
    for i in range(-2,3):
        box('62ded6',i*.69,-1.447,1.44,.56,.09,.56)
    box('73eadf',1.93,-.62,1.42,.09,1.18,.56)
    for z,c in [(.7,red),(.86,'287896')]:
        box(c,0,-.6,z,3.87,1.72,.16)
    for x in (-1.14,1.14):
        drum(ink,x,-1.4,.44,.84,.32,angle=(pi/2,0,0))
        drum(cream,x,-1.58,.44,.44,.09,angle=(pi/2,0,0))
    box(red,-.43,-.63,2.15,1.14,.89,.4)
    box(berry,.6,-.63,2.11,.73,.86,.31)



def street(venue, scene, camera):
    # Frame the sign above the practice card. Leave the city edges visible around
    # it. The world, shadows and imported building meshes carry over from the tile.
    spec = {
        cafe:  ('a', 'b',  'ff906a', mint,   -2.6, 4.26),
        gym:   ('b', 'c',  mango,    red,     2.4, 3.34),
        salsa: ('c', 'd',  mint,     berry,   1.6, 3.88),
        bus:   ('a', 'a',  berry,    red,    -3.1, 2.91),
    }
    left,right,a,b,eye,height = spec[venue]
    for i,(style,color) in enumerate([(left,a),(right,b)]):
        sign=2*i-1
        block(style,sign*3.22,.18,2.6,color)
        block('a',sign*2.08,3.34,2.9,b if not i else a)
        palms(sign*2.29,-1.16,3.64+i*.46)
        flowers(sign*2.13,-1.72)
        for j in range(3):
            box('f6b769',sign*(2.28+j*.6),-2.31,.01,.59,4.18,.13)
    box('ec9658',0,0,-.42,36,64,.7)
    # Warm tiled forecourt and strips of stone.
    for j in range(13):
        for i in range(-6,7):
            box(('ffc47c','ffcd91','ffdda6')[(i+j)%3],i+(j%2)*.5,-3.01-j*.68,-.027,.987,.66,.13)
    for j in range(7):
        flowers(3.39,-2.8-j*.61)
        flowers(-3.39,-2.8-j*.61)
    scene.render.resolution_x=480
    scene.render.resolution_y=960
    scene.render.image_settings.quality=81
    camera.data.ortho_scale=10.65
    target=Vector((0,0,height-5.78))
    camera.location=target+2*Vector((eye,-12,5.95))
    camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler()
    scene.render.filepath=str(root/'assets'/(venue.__name__+'.webp'))
    bpy.ops.render.render(write_still=True)


def render(builder, destination=out, quality=94):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    materials.clear()
    scene=bpy.context.scene
    scene.render.engine='CYCLES'
    scene.cycles.samples=16
    scene.cycles.max_bounces=3
    scene.cycles.use_denoising=False
    scene.render.film_transparent=True
    scene.render.resolution_x=scene.render.resolution_y=320
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='WEBP'
    scene.render.image_settings.color_mode='RGBA'
    scene.render.image_settings.quality=quality
    scene.view_settings.view_transform='Khronos PBR Neutral'
    scene.world=bpy.data.worlds.new('Day')
    scene.world.color=(.73,.7,.84)
    bpy.ops.object.light_add(type='AREA',location=(-4,-6,9))
    sun=bpy.context.object
    sun.data.energy=1250
    sun.data.shape='DISK'
    sun.data.size=4
    sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.camera_add(location=(4,-12,7))
    cam=scene.camera=bpy.context.object
    cam.rotation_euler=(Vector((0,0,1.48))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.type='ORTHO'
    cam.data.ortho_scale=5.42
    builder()
    scene.render.filepath=str(destination/(builder.__name__+'.webp'))
    bpy.ops.render.render(write_still=True)
    if builder in (cafe,gym,salsa,bus):
        street(builder,scene,cam)

if __name__ == "__main__":
    for builder in [cartagena,medellin,salento,cali,bogota,leticia,cafe,gym,salsa,bus]:
        if not args or builder.__name__ in args:
            render(builder)
