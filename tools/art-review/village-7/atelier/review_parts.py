"""Keep raw groups local. Detect likely repeats and dependencies before registration."""
import argparse, base64, hashlib, json
from pathlib import Path
from html import escape
from PIL import Image
from extract import KIT, SPEC, WORK, sources


def silhouette(path):
    with Image.open(path) as im:
        mask=im.getchannel('A')
        mask=mask.crop(mask.getbbox())
        return mask.width/mask.height,{i for i,x in enumerate(mask.resize((40,40)).tobytes()) if x>127}


def similar(a,b):
    ar,m=a
    br,n=b
    return min(ar/br,br/ar)>.77 and len(m&n)>.83*len(m|n)


def overlap(a,b):
    x,y,w,h=a
    u,v,r,s=b
    dx=max(0,min(x+w,u+r)-max(x,u))
    dy=max(0,min(y+h,v+s)-max(y,v))
    return dx*dy/min(w*h,r*s)


def triage(folder):
    rows=json.loads((folder/'layers.json').read_text())
    recipes=json.loads(SPEC.read_text())['parts']
    known={}
    result={}
    chain={'awning':['house'],'drink':['table','bowl'],'flowers':['cottage','house'],
           'rod':['box','ball','house'],'mountain':['mountain'],'cable':['mountain']}
    for key,item in rows.items():
        if 'src' not in item:continue
        family=key.split(':')[0]
        mask=silhouette(folder/item['src'])
        same=next((k for k,v in known.items() if k.split(':')[0]==family and similar(mask,v)),None)
        if not same and family in ('chair','flowers','tree','palm','palms'):
            same=next((k for k in known if k.split(':')[0]==family and rows[k]['line']==item['line']),None)
        if not same:known[key]=mask
        companions=[k for k,v in rows.items() if k!=key and 'src' in v and
                    k.split(':')[0] in chain.get(family,[]) and overlap(item['xywh'],v['xywh'])>.05]
        used=[name for name,row in recipes.items() if row['scene']==item['scene'] and key in row['picks']]
        if used:action='see recipe'
        elif same:action='compare variant'
        elif companions or family in chain:action='inspect together'
        elif family in ('box','ball','drum','base','line'):action='support or fragment'
        else:action='inspect alone'
        result[key]=dict(action=action,similarTo=same,checkWith=companions,recipes=used)
    (folder/'triage.json').write_text(json.dumps(result,indent=2)+'\n')
    print(folder.name,len(result),'raw layers,',len(result)-len(known),'possible repeats')
    board(folder/'Review.html',[(k,folder/rows[k]['src'],str(v)) for k,v in result.items()])


def board(path,items):
    # Only generated local WebPs are embedded. The sheet is inert and portable.
    html="""<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
    <title>Village 7 · Inspection</title>
    <style>body{background:#fff8ea;color:#312238;font:15px system-ui;margin:16px}
    main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(265px,100%),1fr));gap:12px}
    article{background:white;padding:14px;border-radius:22px}section{display:flex}
    p{font-size:13px;overflow-wrap:anywhere;margin-bottom:0}
    section img{object-fit:contain;width:50%;height:64px;background:#fff8ea;padding:5px;box-sizing:border-box}
    section img+img{background:#251d32}article>img{object-fit:contain;width:100%;height:145px}
    </style><main>"""
    for name,src,note in items:
        link='data:image/webp;base64,'+base64.b64encode(src.read_bytes()).decode()
        img='<img alt="" src="'+link+'">'
        html+='<article><b>'+escape(name)+'</b>'+img+'<section>'+img+img+'</section><p>'+escape(note)+'</p></article>'
    path.write_text(html+'</main>')


def signatures(folder):
    spec=json.loads((folder/'parts.json').read_text())
    results={}
    seen=set()
    for name,row in spec['parts'].items():
        if not row['review']['reason'].strip():raise ValueError(name+' needs a visual decision')
        use=row['review']['use']
        if use not in ('single','bundle') or (use=='single' and len(row['picks'])!=1):
            raise ValueError(name+' needs a bundle decision')
        key=(row['scene'],tuple(sorted(row['picks'])))
        if key in seen:raise ValueError('Duplicate selection '+name)
        seen.add(key)
        body=json.dumps([row,spec['rights']],sort_keys=True).encode()
        results[name]=hashlib.sha256(body+(folder/(name+'.webp')).read_bytes()).hexdigest()
    return results


def verify(folder):
    signed=json.loads((folder/'inspected.json').read_text())
    current=signatures(folder)
    if current!=signed:
        diff=[k for k in set(current)|set(signed) if current.get(k)!=signed.get(k)]
        raise ValueError('Inspect changed selections before indexing: '+str(sorted(diff)))


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--scene',choices=sources())
    parser.add_argument('--inspected',nargs='+',help='Record named parts after visual inspection')
    args=parser.parse_args()
    if args.scene:
        triage(WORK/args.scene.replace('/','-'))
    else:
        WORK.mkdir(parents=True,exist_ok=True)
        items=json.loads(SPEC.read_text())['parts']
        board(WORK/'Review.html',[(k,KIT/(k+'.webp'),v['review']['reason']) for k,v in items.items()])
        print(WORK/'Review.html')
        if args.inspected:
            current=signatures(KIT)
            path=KIT/'inspected.json'
            old=json.loads(path.read_text()) if path.is_file() else {}
            old={k:v for k,v in old.items() if k in current}
            for name in args.inspected:old[name]=current[name]
            path.write_text(json.dumps(old,indent=2,sort_keys=True)+'\n')
            verify(KIT)
