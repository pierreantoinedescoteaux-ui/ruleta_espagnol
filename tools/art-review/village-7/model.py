"""Village 7 review only. Run with the repository's Blender 4.3.2."""
from math import pi, cos, sin, radians
from pathlib import Path
from runpy import run_path
from types import SimpleNamespace
import sys

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
WORK = HERE / '.work'
WORK.mkdir(exist_ok=True)
PACK = HERE / 'pack'
PACK.mkdir(exist_ok=True)
# Import the guarded studio only. Never invoke its render/export function.
v = SimpleNamespace(**run_path(str(HERE.parents[2] / 'scripts/render-rumbo.py')))
scene = v.scene


def shoot(path, width, height, scale, samples, tilt=0, center=0):
    """Rumbo daylight rig and neutral view transform, with adjustable orthographic gate."""
    v.finish()
    r = scene.render
    r.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.seed = 7
    scene.cycles.samples = samples
    scene.cycles.max_bounces = 3
    scene.cycles.use_denoising = False
    scene.cycles.use_adaptive_sampling = False
    r.film_transparent = True
    r.resolution_x, r.resolution_y, r.resolution_percentage = width, height, 100
    r.image_settings.file_format = 'WEBP'
    r.image_settings.color_mode = 'RGBA'
    r.image_settings.quality = 97
    scene.view_settings.view_transform = 'Khronos PBR Neutral'
    scene.world = bpy.data.worlds.new('Day')
    scene.world.color = (.66, .8, 1.)
    for direction, power, rgb, softness, shadows in [
        ((.58, .41, -1), 3.1, (1, .89, .72), 14, True),
        ((-.4, 1, -.33), .66, (1, .88, .76), 46, False)
    ]:
        bpy.ops.object.light_add(type='SUN')
        sun = bpy.context.object
        sun.rotation_euler = Vector(direction).to_track_quat('-Z', 'Y').to_euler()
        sun.data.energy, sun.data.color = power, rgb
        sun.data.angle, sun.data.use_shadow = radians(softness), shadows
    bpy.ops.object.camera_add(location=(0, -32*cos(tilt), center+32*sin(tilt)))
    cam = scene.camera = bpy.context.object
    cam.rotation_euler = (pi/2-tilt, 0, 0)
    cam.data.type, cam.data.ortho_scale = 'ORTHO', scale
    assert path.parent.resolve() in (WORK, PACK)
    r.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def proof():
    v.box('ffcc74', 0, 0, -.17, 5.2, 3, .34, .15)
    v.house(-.65, 0, .96, v.cream, v.teal, .12, levels=1, z=0)
    v.palm(1.37, .05, 0, 2.15, .18, 1.03)
    v.bush(1.43, -.37, 0, 1.1)
    shoot(WORK/'proof.webp', 320, 200, 6.2, 12, v.tilt, .95)


job = sys.argv[sys.argv.index('--')+1]
if job == 'proof':
    proof()


def casing(layout, roof=False):
    # Source at 2x, in hundredths of a scene unit. One continuous rail swept
    # around the aperture. Each cross-section runs rear -> crown -> inner return.
    width = {'one': 528, 'two': 640}.get(layout, 744)
    height = {'one': 322, 'two': 322, 'three': 328, 'four': 440}[layout]
    enamel, shade, milk, glint = ('cf6946', '9e422a', 'ffcf94', 'ffad67') if roof else (
        '65bec7', '529ba9', 'd9f4f3', '9bdedc')

    def sweep(offset, profile):
        contours, faces, paints = [], [], []
        for inset, depth, paint in profile:
            ring = []
            radius = 51-inset
            for corner, (sx, sz) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
                for step in range(25):
                    a = (corner + step/24)*pi/2
                    x = sx*(width/2-52) + radius*cos(a)
                    z = sz*(height/2-57) + radius*sin(a) + offset
                    ring.append((x/100, -depth/100, z/100))
            contours.extend(ring)
            paints.append(paint)
        n = len(ring)
        for i, paint in enumerate(paints):
            a, b = n*i, n*((i+1) % len(paints))
            for j in range(n):
                k = (j+1) % n
                faces.append((a+j, a+k, b+k, b+j))
        # One mesh with shared normals through the color changes.
        v.mesh(paints[0], contours, faces, smooth=True)
        for paint in set(paints):
            if paint not in v.colors:
                v.mesh(paint, [], [], smooth=True)
        v.groups[0, True][2][-len(faces):] = [p for p in paints for _ in range(n)]

    sweep(-4, [(5, -12, shade), (1, -11, shade), (0, -8, shade),
               (0, -3, shade), (1, -1, enamel), (4, 0, enamel),
               (10, 0, enamel), (12, -3, shade), (12, -12, shade)])
    sweep(4, [(4, -6, shade), (1, -5, shade), (0, -3, enamel),
              (0, 3, enamel), (.7, 5, enamel), (2, 6.5, enamel),
              (4, 7.5, glint), (6, 8, glint), (8, 7.9, milk),
              (11, 7.5, milk), (14, 6.6, milk), (16, 5, milk),
              (17, 3, glint), (17, -6, shade)])
    path = WORK/'roof.webp' if roof else PACK/(layout+'.webp')
    shoot(path, width, height, width/100, 64)


if job in ('one', 'two', 'three', 'four', 'roof'):
    casing('three' if job == 'roof' else job, job == 'roof')


def terrace(test):
    """One continuous terrace for the short reaction strip and tall encore."""
    v.sky()
    ramp = next(n for n in v.colors['87dfff'].node_tree.nodes if n.type == 'VALTORGB')
    for stop, p, c in zip(ramp.color_ramp.elements, (.25, .42, .64),
                          ('fff6d9', 'b9f4fc', '61d6ee')):
        stop.position, stop.color = p, v.linear(c)
    for x, h, w, c in [(-5, 2.9, 5, '69bcc6'), (-2, 1.9, 6, '8bd0d2'),
                       (1.5, 2.3, 4, '87cacf'), (4.6, 3, 6, '65b4bf')]:
        v.mountain(x, h, 16, w, 4, c)
    v.cloud(-2.8, 3.05, 2.45)
    v.cloud(2.85, 3.39, 1.86)
    # Wide radius keeps the rear riser above the back row's foot line.
    for x in (-5, 0, 5):
        v.ball('98dcab', x, 4.0, -1.59, 9, 4, 2.3, 32)
    def deck(c, z, rx, ry, depth):
        sections = []
        for dz, shrink in [(-depth, .08), (-depth+.045, 0), (-.08, 0),
                           (-.025, .025), (0, .08)]:
            sections.append([((rx-shrink)*cos(i*pi/64), -3.5+(ry-shrink)*sin(i*pi/64),
                              z+dz) for i in range(128)])
        v.rings(c, sections, 128)
    v.box('db8745', 0, -4, -.96, 18, 16, .36)
    deck(v.teal, -.5, 13.5, 6.18, .42)
    deck('efa046', -.22, 13.6, 6.15, .28)
    deck('ffce75', 0, 13.5, 6.12, .22)
    deck('ffdf9b', .025, 12.8, 5.62, .17)
    for side in (-1, 1):
        # Cropped foliage keeps all high contrast sculpture in the wings.
        x = side*5.95
        v.palm(x, 2.55, -.66, 2.8 if side < 0 else 2.4, -.32*side, 1.48)
        for y in (2.5, 1.53, -.25):
            v.bush(x+side*.12, y, .08, 1.4)
        for i in range(5):
            v.ball([v.coral, v.yellow, v.berry][i % 3], x+.24*cos(i*2),
                   .45+i*.33, .56+.16*sin(i*2), .24, .22, .24)
        with v.place(side*6.2, -8.7, .02, -side*.5):
            for i in range(9):
                v.leaf(v.leaves[i % 3], 0, 0, 0, 1.22, .21, 2.2, 1.61, i*.71)
    shoot(WORK/'study.webp' if test else PACK/'stage.webp',
          480 if test else 960, 320 if test else 640, 12, 10 if test else 64, v.tilt)


if job in ('study', 'stage'):
    terrace(job == 'study')
elif job not in ('proof', 'one', 'two', 'three', 'four', 'roof'):
    raise ValueError(job)
