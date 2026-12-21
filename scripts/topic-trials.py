"""Bake the hiking and introductions tiles with the same enamel and studio.
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/topic-trials.py
"""
from pathlib import Path
from runpy import run_path
from types import SimpleNamespace

p = SimpleNamespace(**run_path(str(Path(__file__).with_name('topic-people.py'))))
box, ball, tube, studio = p.box, p.ball, p.tube, p.studio


def hike():
    p.frame(0, 0, 0, .25, .17, 5.25)
    # Two different trail blazes on a switchback signpost.
    box('8d4738', 0, .12, .06, .56, .42, 4.32, .13)
    for z, side, color in [(1.15, 1, 'ff5734'), (-.08, -1, '00b7a2')]:
        p.enamel(color, [(side*x, z+dz) for x, dz in
                 [(-1.5, .53), (1.44, .53), (2.13, 0), (1.44, -.53), (-1.5, -.53)]],
                 .42, .10, -.21)
        ball(p.gold, 0, -.46, z, .23, .11, .23)
        tube(p.cream, [(side*x, -.44, z+dz) for x, dz in
             [(.83, .26), (1.19, 0), (.83, -.26)]], .105)
    for x, width, h in [(.84, 1.47, 1.80), (-.66, 1.05, 1.35)]:
        for k, color in enumerate(('04684e', '77c83f')):
            studio.drum(color, x, .04, -1.88+h*(.35+k*.32), width*(1-k*.28), h*.72, top=.08)
    ball('00a478', 0, 0, -1.88, 3.94, 2.08, .74)
    for x, w in [(-1, .76), (-.43, .61), (.27, .53)]:
        ball('ffe5ac', x, -.55, -1.69, w, .6, w*.68)
    p.kit.sparkle(-1.98, 1.74, .31)


def meet():
    p.frame(0, 0, 0, .17, .18, 5.40)
    # The two voices keep their own colour and expression.
    for x, y, z, side, color in [(-.54, .29, .87, -1, 'ffb10b'), (.60, -.49, -.58, 1, 'ee2165')]:
        box(color, x, y, z, 3.33, .90, 2.05, .44)
        p.enamel(color, [(x+side*u, z+v) for u,v in
                 [(.14, -.70), (1.17, -.69), (1.22, -1.53)]], .47, .10, y)
        if side < 0:
            for dx in (-.52, .52):
                ball(p.ink, x+dx, y-.46, z+.13, .27, .18, .40)
            tube(p.ink, [(x-.25, y-.46, z-.12), (x, y-.46, z-.29),
                         (x+.25, y-.46, z-.12)], .09)
        else:
            for dx in (-.75, 0, .75):
                ball(p.cream, x+dx, y-.47, z, .45, .20, .45)
    p.kit.sparkle(1.84, 1.36, .47)
    p.kit.sparkle(-1.73, -1.32, .32)


if __name__ == '__main__':
    for builder in [hike, meet]:
        if not studio.args or builder.__name__ in studio.args:
            studio.render(builder, destination=studio.root/'assets/topics', quality=89)
