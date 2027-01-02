"""Pack local Blender renders into phone-size review sheets. No new scene assets."""
from PIL import Image,ImageFilter,ImageChops
from pathlib import Path
import json

HERE=Path(__file__).resolve().parent
OUT=HERE/'motion'
WORK=HERE.parent/'.work/atelier/choreo'


def matte(cell,solo):
    # Light leaks in the catcher have low opacity and near-black RGB.
    # Keep the shoes, clothes and faces opaque. Feather contact shadows
    # before the edges so the two free steps can also be played solo.
    a=cell.getchannel('A')
    shadow=a.point(lambda x:max(0,(x-48)*.49)).filter(ImageFilter.GaussianBlur(3))
    r,g,b,_=cell.split()
    light=ImageChops.lighter(ImageChops.lighter(r,g),b)
    shape=light.point(lambda x:min(255,max(0,(x-4)*12)))
    solid=a.point(lambda x:min(255,max(0,(x-246)*30))).filter(ImageFilter.MedianFilter(5))
    shape=ImageChops.lighter(shape,solid)
    # Reject isolated, nearly black Cycles fireflies outside the silhouettes.
    shape=shape.filter(ImageFilter.MedianFilter(3))
    span=cell.width//2 if solo else cell.width
    fall=Image.new('L',(cell.width,1))
    fall.putdata([int(255*min(1,min(x%span,span-1-x%span)/16)) for x in range(cell.width)])
    fade=Image.new('L',(1,cell.height))
    fade.putdata([int(255*min(1,(cell.height-1-y)/15)) for y in range(cell.height)])
    shadow=ImageChops.multiply(shadow,ImageChops.multiply(fall.resize(cell.size),fade.resize(cell.size)))
    cell.putalpha(Image.composite(a,shadow,shape))


def pack():
    specs={}
    for role,count,cols,rect in [
            ('band',54,8,(0,132,600,280)),
            ('join',32,8,(144,120,456,338)),
            ('solos',32,8,(144,120,456,338)),
            ('turn',93,9,(144,120,456,338)),
            ('stumble',81,9,(144,120,456,338))]:
        w,h=rect[2]-rect[0],rect[3]-rect[1]
        if role=='band':
            w=432
        sheet=Image.new('RGBA',(w*cols,h*((count+cols-1)//cols)))
        for i in range(count):
            prefix,j=role,i
            if role=='band' and i>=32:
                prefix,j='rest',i-32
            if role in ('turn','stumble') and i>=65:
                prefix,j=role+'_alt',i-16
            if role=='band' and i>=40:
                prefix,j='applause',i-40
            if role=='turn' and i>=81:
                prefix,j=('cheer' if i<87 else 'cheer_alt'),(i-81)%6
            im=Image.open(WORK/(prefix+str(j).zfill(2)+'.webp')).convert('RGBA')
            assert im.size==(600,360)
            if role=='band':
                if not i:
                    Image.open(WORK/'deck00.webp').save(OUT/'deck.webp',quality=93)
                cell=Image.new('RGBA',(w,h))
                for left in [0,384]:
                    cell.paste(im.crop((left,132,left+216,280)),(0 if not left else 216,0))
                assert not cell.crop((0,0,w,4)).getbbox()
            else:
                # The shadow catcher is noisy in transparent regions. Filter
                # its matte only, leaving the opaque costume and face intact.
                alpha=im.getchannel('A')
                box=alpha.point(lambda x:255 if x>235 else 0).getbbox()
                assert box[0]>rect[0] and box[2]<rect[2] and box[1]>rect[1] and box[3]<rect[3],(i,box)
                cell=im.crop(rect)
                matte(cell,role=='solos')
            sheet.paste(cell,((i%cols)*w,(i//cols)*h))
        path=OUT/(role+'.webp')
        sheet.save(path,quality=85,method=5)
        specs[role]=dict(cols=cols,count=count,w=w,h=h,x=rect[0],y=rect[1])
        if role in ('turn','stumble'):
            specs[role].update(phraseFrames=65,branchFrame=49,alternateCell=65)
        if role=='band':
            specs[role].update(cycleFrames=32,restCell=32,restFrames=8,cheerCell=40,raiseFrames=6,pulseFrames=8)
        if role=='turn':
            specs[role].update(pulseCell=81,pulseFrames=6)
        print(role,sheet.size,path.stat().st_size)
    (OUT/'dance.json').write_text(json.dumps(specs,indent=2)+'\n')


if __name__=='__main__':
    pack()
