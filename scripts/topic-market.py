"""Render the market keeper and fruit crate in the shared studio.
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/topic-market.py
"""
from pathlib import Path
from runpy import run_path
from types import SimpleNamespace

t = SimpleNamespace(**run_path(str(Path(__file__).with_name('topics.py'))))
c = t.cities
ball, box, tube = t.ball, t.box, t.tube


def market():
    t.frame(0,0,2,.125,.21,5.12)
    skin,hair,rose,green='B75630','36182A','E42D4B','008177'
    # Apron, pockets and sleeves.
    ball('FFAF19',0,.04,1.41,2.30,1.48,2.47)
    box(green,0,-.51,1.31,1.76,.63,1.44,.25)
    for i in (-1,1):
        box(green,.52*i,-.55,2.15,.20,.23,.73,.091)
        ball('FFD677',.52*i,-.712,1.97,.15,.1,.15)
        ball(skin,.96*i,-.09,2.91,.50,.49,.59)
        ball(hair,.88*i,.19,2.42,.75,.73,.78)
        ball('FFC225',1.07*i,0,1.72,.84,1,1.05)
    ball(hair,0,.09,3.24,2.48,1.95,1.95)
    ball(skin,0,-.19,3.04,2.15,1.82,1.91)
    for i in (-1,1):
        x=.429*i
        ball(hair,x,-1.018,3.06,.212,.126,.293)
        ball('FFFFFF',x-.025,-1.084,3.13,.069,.032,.070)
        ball('F66E55',.69*i,-.867,2.81,.32,.13,.16)
        tube(hair,[(x-.15,-.973,3.32),(x,-.998,3.39),(x+.14,-.963,3.35)],.038)
        ball('FFBD11',1.059*i,-.43,2.68,.19,.15,.29)
    ball('BF5B36',0,-1.07,2.91,.23,.175,.175)
    tube(hair,[(-.22,-1.006,2.75),(-.12,-1,2.67),(0,-1,2.64),(.12,-1,2.67),(.22,-1.006,2.75)],.04)
    ball(rose,0,.06,3.79,2.48,2.02,1.10)
    ball(rose,0,-.69,3.63,2.53,1.48,.29,(-.058,0,0))
    ball('FEC034',0,-.954,3.94,.45,.21,.44)
    ball(green,.135,-1,4.15,.25,.14,.13,(0,-.55,0))
    # Crate of bright produce. The mango on the left is held up for display.
    box('904134',0,-.91,.59,2.88,1.09,.95,.15)
    for i in range(2):
        box('DD7027',0,-1.49,.36+.42*i,3.05,.21,.36,.075)
    for i in (-1,1):
        box('FFB13A',1.31*i,-1.585,.57,.27,.17,.93,.064)
        ball('FFE66B',1.31*i,-1.68,.78,.12,.07,.12)
    for x,z,color in [(-.91,1.10,'F13D48'),(-.39,1.15,'A1CF19'),(.17,1.13,'FF930C'),(.80,1.12,'ED304F')]:
        ball(color,x,-1.17,z,.71,.68,.73)
        ball('449F23',x+.13,-1.21,z+.36,.44,.21,.18,(0,-.5,0))
    ball(skin,1.36,-.98,1.29,.70,.76,.68)
    ball(skin,-1.44,-.82,1.88,.75,.79,.70)
    ball('FF920A',-1.60,-.8,2.49,.92,.82,1.06,(0,.39,0))
    ball('49B230',-1.78,-.81,3.01,.68,.32,.24,(0,.52,0))
    ball(skin,-1.18,-1.04,2.06,.31,.39,.52,(0,.32,0))
    t.sparkle(1.62,3.31,.36)
    t.sparkle(1.91,2.83,.18)


if __name__=='__main__':
    c.render(market,destination=c.root/'assets/topics',quality=89)
