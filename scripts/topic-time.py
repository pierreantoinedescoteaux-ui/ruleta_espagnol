"""Bake the hourglass. Run blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/topic-time.py"""
from pathlib import Path
from runpy import run_path
from types import SimpleNamespace

import bpy
from mathutils import Matrix

t = SimpleNamespace(**run_path(str(Path(__file__).with_name('topics.py'))))


def time():
    t.frame(0, 0, 0, .16, .17, 5.25)
    coral, plum, gold = 'fc2855', '882252', 'ffae04'
    # The double bell has a tinted transparent edge. Sand and cord sit inside it.
    glass = t.material('81ebe7')
    glass.use_nodes = True
    nodes = glass.node_tree.nodes
    link = glass.node_tree.links.new
    blue = nodes.new('ShaderNodeEmission')
    blue.inputs['Color'].default_value = (.11,.79,.87,1)
    bpy.context.scene.cycles.samples=144
    layer = nodes.new('ShaderNodeLayerWeight')
    layer.inputs['Blend'].default_value = .32
    mix = nodes.new('ShaderNodeMixShader')
    link(layer.outputs['Facing'], mix.inputs[0])
    link(nodes.new('ShaderNodeBsdfTransparent').outputs[0], mix.inputs[1])
    link(blue.outputs[0], mix.inputs[2])
    link(mix.outputs[0], nodes.get('Material Output').inputs[0])
    profile = [(.00,.22),(.20,.24),(.61,.90),(1.01,1.15),(1.66,1.13),(1.71,.74)]
    t.lathe('81ebe7', [(-z,r) for z,r in profile[:0:-1]] + profile)
    t.lathe(gold, [(-1.74,.72),(-1.59,1.00),(-1.38,1.03),(-1.17,.70),(-.75,.18),(-.70,.06)])
    sand = t.material('ff8500')
    sand.use_nodes = True
    surface = sand.node_tree.nodes.get('Principled BSDF')
    surface.inputs['Emission Color'].default_value = (.98,.29,.01,1)
    surface.inputs['Emission Strength'].default_value = 1.13
    t.lathe('ff8500', [(-.88,.047),(.14,.055),(.21,.18),(.51,.68),(.76,.85),(.82,.80),(.81,.18)])
    for side in (-1, 1):
        x = 1.28*side
        t.tube(plum, [(x,0,-1.75),(x,0,1.75)],.14)
        for end in (-1, 1):
            t.ball(t.yellow,x,0,end*1.41,.36,.36,.34)
        for c,z,r,h in [(plum,1.64,1.41,.12),(coral,1.858,1.56,.23)]:
            t.lathe(c, [(side*z+dz*h,r*w) for dz,w in
                        [(-1,.73),(-.99,.94),(-.59,1),(.61,1),(.99,.94),(1,.74)]])
    t.tube('ffffff', [(-.82,-.78,1.28),(-.72,-.78,.93),(-.59,-.68,.72)],.064)
    t.tube('ffffff', [(-.78,-.71,-1.24),(-.73,-.66,-.95)],.06)
    bpy.context.view_layer.update()
    for obj in bpy.context.scene.objects:
        if obj.type in ('MESH','CURVE'):
            obj.matrix_world = Matrix.Rotation(.21,4,'Y') @ obj.matrix_world
    t.sparkle(-1.85,1.15,.42)
    t.sparkle(1.93,-.70,.37)


if __name__ == '__main__':
    t.cities.render(time,destination=t.cities.root / 'assets/topics',quality=89)
