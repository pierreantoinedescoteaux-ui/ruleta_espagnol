"""Bake the abacus with the shared topic studio. Run from the repository root.
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/topic-quantities.py
"""
from pathlib import Path
from runpy import run_path
from types import SimpleNamespace

import bpy
from mathutils import Matrix

t = SimpleNamespace(**run_path(str(Path(__file__).with_name('topics.py'))))


def quantities():
    t.frame(0, 0, 0, .19, .21, 5.4)
    frame, accent = '821E58', 'FA365B'
    t.box(frame, 0, 0, -1.48, 4.04, .82, .50, .22)
    t.box(accent, 0, -.08, -1.38, 4.18, .83, .34, .16)
    for side in (-1, 1):
        t.box(frame, 1.78 * side, 0, .07, .34, .49, 3.12, .16)
        t.box(accent, 1.78 * side, -.13, .06, .31, .32, 3.08, .14)
        t.ball(t.yellow, 1.78 * side, 0, 1.58, .46, .48, .46)
    for i, color in enumerate(['00B7A8', 'FFAC00', 'FA365B']):
        z = 1.02 - .87 * i
        t.tube(t.cream, [(-1.66, 0, z), (1.66, 0, z)], .085)
        # Move 1, 2 and 3 beads to the left. Leave a clear gap between sides.
        for j in range(4):
            x = -1.30 + j * .58 if j <= i else 1.30 - (3-j) * .58
            t.ball(color, x, 0, z, .55, .76, .76)
    bpy.context.view_layer.update()
    for obj in bpy.context.scene.objects:
        if obj.type in ('MESH', 'CURVE'):
            obj.matrix_world = Matrix.Rotation(-.16, 4, 'Y') @ obj.matrix_world
    t.sparkle(-2.18, .48, .31)
    t.sparkle(2.24, -.18, .30)


if __name__ == '__main__':
    t.cities.render(quantities, destination=t.cities.root / 'assets/topics', quality=89)
