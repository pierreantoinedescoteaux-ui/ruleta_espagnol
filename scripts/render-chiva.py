"""Blender 4.3. From the project root run
blender -b -t 2 --factory-startup --python-exit-code 1 -P scripts/render-chiva.py -- mango
Use mango, laguna, pitaya, drum, flowers, coffee, maracas, guitar or macaw.
"""
import runpy
from pathlib import Path
import sys

studio = runpy.run_path(str(Path(__file__).with_name('render-rumbo.py')))
globals().update({key:value for key,value in studio.items() if not key.startswith('_')})
name = sys.argv[-1]
paints = {'mango':(yellow,red,blue), 'laguna':(sea,'0860ab',orange),'pitaya':(pink,'941063','1ed2c0')}


def chiva():
    body,base,trim=paints[name]
    with place(.06,0,-1.01):
        box(ink,-.04,0,.385,3.18,1.26,.29,.1)
        box(base,-.05,0,.816,3.33,1.43,.69,.118)
        box(body,-.378,0,1.374,2.68,1.372,1.25,.105)
        box(body,1.235,0,1.056,.927,1.276,.443,.13)
        box(trim,-.38,0,1.04,2.728,1.51,.25,.042)
        box(cream,-.38,0,1.197,2.69,1.485,.066,.012)
        box(cream,-.38,0,.869,2.69,1.485,.055,.012)
        for side in (-1,1):
            for x in (-1.053,1.113):
                for edge,r,c in [(.855,.398,ink),(.874,.279,cream),(.89,.217,base),(.904,.122,yellow)]:
                    rod(c,(x,side*.63,.401),(x,side*edge,.401),r,n=32)
                for i in range(6):
                    a=tau*i/6
                    ball(cream,x+.168*cos(a),.903*side,.401+.168*sin(a),.044,.04,.044)
                arch=[(x+.47*cos(a*pi/14),side*.762,.4+.47*sin(a*pi/14)) for a in range(15)]
                line(body,arch,.066)
            box(cream,.03,side*.77,.412,1.07,.175,.115,.037)
            for j in range(5):
                x=-1.446+j*.527
                box(ink,x,side*.679,1.587,.457,.075,.66,.049)
                box('199cb2',x,side*.722,1.59,.377,.048,.502,.034)
                box('68e2e9',x,side*.753,1.66,.36,.035,.337,.025)
                box(cream,x+.067,side*.777,1.68,.065,.02,.267,.007,(0,.36,0))
                box(base,x,side*.708,1.891,.468,.136,.128,.045)
                box(cream,x,side*.775,1.031,.156,.025,.156,.008,(0,.785,0))
                box(yellow,x,side*.794,1.031,.086,.02,.086,.006,(0,.785,0))
            box(ink,.969,side*.329,1.597,.115,.628,.642,.051)
            box('149eb4',1.021,side*.329,1.608,.059,.516,.51,.027)
            box('74e3f3',1.06,side*.329,1.672,.036,.5,.35,.017)
            box('dbffff',1.085,side*.353,1.689,.011,.133,.33,.004,(.47,0,0))
            rod(ink,(1.055,side*.602,1.786),(1.166,side*.889,1.786),.033)
            box(base,1.178,side*.907,1.686,.144,.155,.301,.069)
            for r,x,c in [(.185,1.72,base),(.13,1.746,cream),(.083,1.76,'ffe469')]:
                rod(c,(1.57,side*.535,.987),(x,side*.535,.987),r,n=24)
        box(ink,1.695,0,.91,.096,.764,.621,.046)
        for j in range(-3,4):
            box('c8e5ec',1.751,j*.096,.93,.064,.042,.478,.018)
        box(cream,1.739,0,.48,.174,1.693,.182,.058)
        box(yellow,1.836,0,.513,.061,.456,.167,.018)
        box(base,-.287,0,1.977,2.99,1.626,.15,.07)
        box(body,-.313,0,2.076,2.876,1.58,.132,.066)
        for j in range(-2,3):
            ball(cream,1.224,.287*j,2.002,.112,.142,.127)
        for j in (-1,1):
            box(wood,-.357,.621*j,2.205,2.36,.097,.14,.034)
        # Luggage sits low on each end of the rack, with space for the trophy.
        for x,c,w,h in [(-1.23,trim,.56,.355),(.512,base,.43,.281)]:
            box(c,x,0,2.144+h/2,w,1.04,h,.085)
            for dx in [-1,1]:
                box(cream,x+w*.247*dx,0,2.148+h/2,.051,1.05,h+.013,.014)


def drum():
    for z,r,c in [(-.09,.68,berry),(.07,.677,orange),(.24,.67,coral)]:
        rod(c,(0,0,z-.38),(0,0,z+.18),r,n=36)
    for j in range(16):
        a,b=tau*j/16,tau*(j+1)/16
        z=.416*(-1)**j
        rod(cream,(.69*cos(a),.69*sin(a),z),(.69*cos(b),.69*sin(b),-z),.032)
    for side in (-1,1):
        rod(teal,(0,0,.36*side),(0,0,.5*side),.736,n=40)
        rod('ffdf9a',(0,0,.49*side),(0,0,.523*side),.656,n=40)
    for side in (-1,1):
        a,b=(-.72,side*.47,.57),(.48,-side*.329,.66)
        rod(wood,a,b,.049)
        ball(red,*b,.247,.247,.247)


def flowers():
    rod(orange,(0,0,-.72),(0,0,.07),.418,.644,n=28)
    for i in range(6):
        z=-.674+i*.141
        rod([yellow,clay,orange][i%3],(0,0,z),(0,0,z+.064),.474+i*.042,n=28)
    for i in range(15):
        r=.562 if i<10 else .263
        x,y,z=r*cos(tau*i/(10 if i<10 else 5)),r*sin(tau*i/(10 if i<10 else 5)),.132 if i<10 else .49
        c=[red,yellow,pink,cream,orange][i%5]
        with place(x,y,z,0,1,1.03):
            for j in range(7):
                a=tau*j/7
                ball(c,.15*cos(a),.15*sin(a),0,.23,.23,.175)
            ball(wood if i%5==1 else yellow,0,0,.099,.208,.208,.15)


def coffee():
    rod(berry,(0,0,-.56),(0,0,-.43),.8,.88,n=32)
    rod('ffecc9',(0,0,-.467),(0,0,.474),.482,.734,n=36)
    rod('00b4b7',(0,0,-.277),(0,0,.264),.566,.697,n=36)
    rod(yellow,(0,0,.23),(0,0,.319),.701,.719,n=36)
    rod(wood,(0,0,.45),(0,0,.483),.655,n=36)
    line(cream,[(.61+.364*sin(pi*i/16),0,.05+.31*cos(pi*i/16)) for i in range(17)],.107)
    for j in range(7):
        a=tau*j/7
        ball(cream,.105*cos(a),-.636,.105*sin(a),.099,.119,.105)
    ball(yellow,0,-.659,0,.149,.107,.149)
    for i in (-1,1):
        line(cream,[(i*.196+.047*sin(j*.72),0,.599+j*.032) for j in range(10)],.036)


def maracas():
    for k in (-1,1):
        a,b=(.144*k,0,-.76),(-.435*k,k*.122,.433)
        rod(wood,a,b,.116,.071)
        with place(*b):
            ball(yellow,0,0,0,.816,.805,.962,n=24)
            for z,r,h,c in [(-.149,.412,.136,red),(-.025,.423,.128,teal),(.091,.415,.139,red)]:
                rod(c,(0,0,z-h/2),(0,0,z+h/2),r,n=24)


def guitar():
    def build():
        for x,z,d in [(-.398,0,.839),(-.028,0,.68)]:
            ball(wood,x,0,z,d,.421,d,n=24)
            ball('ff9b19',x,-.048,z,d,.405,d,n=24)
        box(wood,.522,0,0,1.186,.193,.158)
        box(wood,.994,0,0,.317,.22,.254)
        for i in range(3):
            for k in (-1,1):
                ball(cream,.896+i*.101,0,k*.149,.096,.099,.066)
        rod(ink,(-.101,-.164,0),(-.101,-.27,0),.151,n=28)
        box(wood,-.513,-.244,0,.067,.062,.263)
        for i in range(-1,2):
            rod(cream,(-.497,-.282,i*.058),(.895,-.124,i*.058),.009)
    studio['place'].__globals__['transform']=Matrix.Rotation(-.61,4,'Y')
    build()


def macaw():
    for i in (-1,1):
        ball(wood,.04,.116*i,-.59,.32,.18,.125)
    ball(red,-.08,0,-.186,.78,.714,1.015,n=20)
    ball(red,.08,0,.337,.803,.776,.817,n=24)
    for side in (-1,1):
        ball(cream,.185,.278*side,.367,.52,.218,.495)
        ball(ink,.21,.37*side,.43,.17,.119,.17)
        ball('ffffff',.244,.425*side,.458,.054,.036,.061)
        for x,z,c in [(-.449,-.348,blue),(-.32,-.216,yellow),(-.255,-.089,coral)]:
            ball(c,x,.312*side,z,.685,.209,.414)
    ball(ink,.527,0,.226,.394,.402,.42)
    ball('ffe394',.463,0,.329,.475,.479,.364)
    rod(blue,(-.867,0,-.74),(-.256,0,-.306),.11,.171)


if name in paints:
    chiva()
else:
    globals()[name]()
finish()
scene.render.engine='CYCLES'
scene.cycles.samples=36
scene.cycles.max_bounces=3
scene.cycles.use_denoising=False
scene.render.resolution_x,scene.render.resolution_y=(480,348) if name in paints else (240,240)
scene.render.film_transparent=True
scene.render.image_settings.file_format='WEBP'
scene.render.image_settings.color_mode='RGBA'
scene.render.image_settings.quality=94
scene.view_settings.view_transform='Khronos PBR Neutral'
scene.world=bpy.data.worlds.new('Morning')
scene.world.color=(.81,.86,1.0)
bpy.ops.object.light_add(type='SUN')
sun=bpy.context.object
sun.rotation_euler=Vector((.3,.47,-1)).to_track_quat('-Z','Y').to_euler()
sun.data.energy=3.25
sun.data.angle=radians(17)
bpy.ops.object.camera_add(location=(4.8,-9,3.12) if name in paints else (2.1,-10,3.05))
cam=scene.camera=bpy.context.object
cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO'
cam.data.ortho_scale=4.42 if name in paints else 2.44
scene.render.filepath=str(root/'assets'/'tour'/(name+'.webp'))
bpy.ops.render.render(write_still=True)
