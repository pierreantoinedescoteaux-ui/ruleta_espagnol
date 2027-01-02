"""Validate a local art collection before exposing it to the review library."""
from pathlib import Path
import json,re
from PIL import Image

HERE=Path(__file__).resolve().parent


def records(folder):
    spec=json.loads((folder/'parts.json').read_text())
    prefix=spec['id']
    assert re.fullmatch('[a-z0-9-]+',prefix)
    assert set(spec['parts'])=={p.stem for p in folder.glob('*.webp')}
    assert re.fullmatch('[a-z_]+[.]py',spec['builder']) and (HERE/spec['builder']).is_file()
    assert spec['rights'] and spec['status']=='review'
    result=[]
    for name,item in sorted(spec['parts'].items()):
        assert re.fullmatch('[a-z0-9-]+',name)
        path=folder/(name+'.webp')
        assert path.resolve().parent==folder.resolve()
        assert all(item[k] for k in ['role','search','consumer'])
        item=item.copy()
        anchor=item.pop('anchor',spec['anchor'])
        assert len(anchor)==2 and all(0<=v<=1 for v in anchor)
        with Image.open(path) as im:
            assert im.format=='WEBP' and im.n_frames==1 and im.mode=='RGBA'
            l,t,r,b=im.getbbox()
            assert min(l,t,im.width-r,im.height-b)>0
            result.append(dict(id=prefix+'/'+name,src=path.name,width=im.width,height=im.height,
                               anchor=anchor,bytes=path.stat().st_size,**item))
    return dict(version=1,collection=prefix,status=spec['status'],source=spec['builder'],
                rights=spec['rights'],kind='still',entries=result)


def collections():
    for spec in sorted((HERE/'motion').glob('*/parts.json')):
        catalog=records(spec.parent)
        if catalog!=json.loads((spec.parent/'catalog.json').read_text()):
            raise ValueError('Repack stale collection '+str(spec))
        if catalog['source']=='extract.py':
            from review_parts import verify
            verify(spec.parent)
        yield spec.parent,catalog
