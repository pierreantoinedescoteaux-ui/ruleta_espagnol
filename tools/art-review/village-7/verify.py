"""Check exported art and source sheets without importing the product."""
import json
from pathlib import Path

from PIL import Image, ImageChops

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
PACK = HERE / 'pack'
MANIFEST = json.loads((PACK/'manifest.json').read_text())
SIZES = {'one': (528, 322), 'two': (640, 322), 'three': (744, 328),
         'four': (744, 440), 'stage': (960, 640)}


def check():
    assert MANIFEST['version'] == 1 and MANIFEST['packId'] == 'village-7-painted'
    assert {p.name for p in PACK.iterdir()} == {'manifest.json', *(s+'.webp' for s in SIZES)}
    remaining = set(SIZES)
    total = 0
    for e in MANIFEST['entries']:
        stage = e['role'] == 'sprint.stage'
        name = 'stage' if stage else e['variant']
        remaining.remove(name)
        assert e['variant'] == ('terrace' if stage else name)
        assert e['role'] == ('sprint.stage' if stage else 'roulette.frame')
        assert e['theme'] == 'any' and e['kind'] == 'image'
        assert e['fit'] == ('cover' if stage else 'contain')
        assert e['anchor'] == [.5, .32 if stage else .5]
        t, r, b, l = e['safeInset']
        assert min(t,r,b,l) >= 0 and t+b < 1 and r+l < 1
        assert e['src'] == name+'.webp'
        path = PACK/e['src']
        assert path.resolve().parent == PACK and not path.is_symlink()
        im = Image.open(path)
        assert im.format == 'WEBP' and im.n_frames == 1
        w, h = im.size
        assert (w,h) == SIZES[name] == (e['width'],e['height'])
        size = path.stat().st_size
        assert 0 < size < (80000 if stage else 20000)
        total += size
        print(path.name, w, h, size)
        a = im.convert('RGBA').getchannel('A')
        if stage:
            assert a.getextrema() == (255,255)
            continue
        assert e['slicePx'] == [64]*4 and min(w,h)>128
        assert a.getextrema()==(0,255) and sum(a.histogram()[1:-1])>100
        assert not a.crop((0,0,12,12)).getbbox()
        assert not a.crop((34,34,w-34,h-34)).getbbox()
        assert not a.crop((round(l*w),round(t*h),w-round(r*w),h-round(b*h))).getbbox()
        # Scan the four rails for holes and splits, including every slice join.
        for mask in [a,a.transpose(Image.Transpose.TRANSPOSE)]:
            u, v = mask.size
            for x in range(62,u-62):
                for edge in [range(32), range(v-32,v)]:
                    opaque = [y for y in edge if mask.getpixel((x,y))>=220]
                    assert len(opaque)>=14 and len(opaque)==opaque[-1]-opaque[0]+1, (name,x,opaque)
            for x in (64,u-64):
                diff=ImageChops.difference(mask.crop((x-1,0,x,v)),mask.crop((x,0,x+1,v)))
                assert diff.getextrema()[1] < 80
    assert not remaining
    print('Art bytes',total,'with manifest',total+(PACK/'manifest.json').stat().st_size)
    for src,cols,rows,cw,ch,ground in [('band.png',4,8,96,96,88),('pair.webp',3,16,240,160,150)]:
        sheet=Image.open(ROOT/'assets'/src)
        assert sheet.size==(cols*cw,rows*ch)
        alpha=sheet.getchannel('A').point(lambda a: 255 if a>80 else 0)
        for col in range(cols):
            poses=set()
            for row in range(rows):
                cell=alpha.crop((col*cw,row*ch,(col+1)*cw,(row+1)*ch))
                x,y,right,feet=cell.getbbox()
                assert x>0 and y>0 and right<cw and ground-10<=feet<=ground, (src,col,row,feet)
                poses.add(cell.tobytes())
            assert len(poses)>1
        print(src,cols*rows,'cells, ground pivot',.5,ground/ch)


if __name__=='__main__':
    check()
