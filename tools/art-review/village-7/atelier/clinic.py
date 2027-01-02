"""Fill two adjacent coverage gaps using existing studio parts only."""
from math import sin,cos,tau


def build(v,t,recipe):
    colors=recipe['paint']
    t.frame(0,0,1.04,.30,.365,3.92)
    # One folded leather or kraft carrier. The cut and fittings identify its use.
    doctor=recipe['subject']=='visit'
    bag=colors['bag']
    strap=colors['strap']
    if doctor:
        v.box(bag,0,.22,.88,2.58,1.22,1.74,.26)
        v.box(strap,0,.22,1.625,2.56,1.21,.41,.16)
        t.tube(strap,[(-.52,.18,1.77),(-.46,.18,2.138),(.46,.18,2.138),(.52,.18,1.77)],.102)
        for s in [-1,1]:
            v.box('ffba26',s*.80,-.406,1.606,.24,.101,.38,.056)
            v.box('713829',s*.80,-.467,1.57,.137,.034,.118,.02)
        # Double earpieces and a single flexible chest tube with a silver bell.
        for s in [-1,1]:
            t.tube('c2e8ed',[(-.345+s*.198,-.607,1.94),(-.345+s*.421,-.621,1.79),
                  (-.345+s*.417,-.659,1.366),(-.345,-.711,.957)],.066)
            v.ball('202045',-.345+s*.187,-.613,1.948,.17,.162,.239,20)
        t.tube('064874',[(-.345,-.71,1.02),(-.345,-.806,.354),(.529,-.864,.175),
                          (1.22,-.68,.459),(.97,-.597,.951)],.088)
        for r,y,color in [(.344,-.62,'233052'),(.289,-.75,'d1edf5'),(.205,-.82,'7097aa')]:
            v.rod(color,(.891,y,1.114),(.891,y+.16,1.114),r,n=40)
    else:
        # Bag, fluted child-resistant cap, carton and a foil blister strip.
        v.box(bag,-.46,.374,1,1.642,.944,1.976,.081)
        v.box(strap,-.46,.39,1.99,1.729,.978,.18,.048)
        for y in [.134,.624]:
            t.tube(strap,[(-.88,y,2),(-.78,y,2.441),(-.18,y,2.441),(-.08,y,2)],.056)
        v.box('047e80',.788,.576,.744,.83,.8,1.49,.055)
        v.box('ffce32',.788,.53,1.269,.844,.91,.208,.049)
        with v.place(-.68,-.589,0):
            for color,low,high,r in [('934625',.028,1.09,.427),('ffc341',.233,.913,.443),
                                     ('894020',1.06,1.18,.323),('fff2cf',1.13,1.483,.397)]:
                v.rod(color,(0,0,low),(0,0,high),r,n=48)
            for j in range(23):
                a=tau*j/23
                v.rod('f0dfb8',(.394*cos(a),.394*sin(a),1.168),
                      (.394*cos(a),.394*sin(a),1.452),.023)
        with v.place(.586,-.639,.576,-.27,1,-.457):
            v.box('a2bec9',0,0,0,1.344,.146,1.01,.071)
            for i in [-1,0,1]:
                for j in [-1,1]:
                    v.ball('fff6dd',i*.435,-.082,j*.23,.348,.256,.348,24)
