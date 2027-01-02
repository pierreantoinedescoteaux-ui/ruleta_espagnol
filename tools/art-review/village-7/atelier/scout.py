"""Low-cost city extraction review. Read cached groups before rendering a trial."""
from pathlib import Path
from shutil import which
from html import escape
import argparse,base64,json,re
from extract import ROOT, HERE, WORK, sources, run, image

CITIES=[s[6:] for s in sources() if s.startswith('plaza/')]


def expand(words):
    """Accept inclusive ranges in a draft. Store full call IDs in recipes."""
    keys=[]
    for word in words:
        m=re.fullmatch(r'([a-z_]+):([1-9][0-9]*)(?:-([1-9][0-9]*))?',word)
        if not m:raise ValueError(word)
        label,lo,hi=m.groups()
        low,high=int(lo),int(hi or lo)
        if label=='sky' or not low<=high<=500:raise ValueError(word)
        keys.extend(f'{label}:{n}' for n in range(low,high+1))
    if not keys or len(keys)!=len(set(keys)):raise ValueError(words)
    return keys


def embedded(src):
    return 'data:image/webp;base64,'+base64.b64encode(src.read_bytes()).decode()


def board(path,content,width=920):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=which('chromium'))
        p=b.new_page(offline=True,viewport=dict(width=width,height=300))
        p.set_content("""<!doctype html><meta charset=utf-8><style>
        *{box-sizing:border-box}body{margin:18px;font:600 14px system-ui;color:#312238;background:#fff8ea}
        h1{margin:0;font-size:23px}h2{font-size:16px;margin:14px 0 5px}
        section{display:flex;gap:8px;flex-wrap:wrap}figure{background:white;border-radius:14px;
        margin:0;text-align:center;overflow:hidden;min-width:0;flex:1}
        figure img{height:155px;width:100%;object-fit:contain;display:block}
        figcaption{padding:5px;font-size:12px}section.mini{display:grid;grid-template-columns:repeat(7,1fr)}
        .mini img{height:72px;padding:4px}
        article{padding:10px;background:white;border-radius:16px;text-align:center}
        article>img{display:block;width:100%;height:128px;object-fit:contain}
        footer{display:flex;margin-top:6px}footer img{width:50%;height:64px;padding:5px;object-fit:contain;
        background:#fff8ea}footer img+img{background:#251d32}
        .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:8px}
        </style>"""+content)
        p.evaluate('Promise.all([...document.images].map(i=>i.decode()))')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.screenshot(path=path,full_page=True)
        b.close()
    print(path)


def figure(label,path):
    return '<figure><img src="'+embedded(path)+'"><figcaption>'+escape(label)+'</figcaption></figure>'


def card(label,path):
    img='<img src="'+embedded(path)+'">'
    return '<article>'+escape(label)+img+'<footer>'+img+img+'</footer></article>'


def scout(city):
    from inventory import collections
    text='<h1>'+escape(city.title())+'</h1><section>'
    text+=figure('plaza/'+city,HERE/'art'/(city+'.webp'))
    text+=figure('tile/'+city,ROOT/'assets/cities'/(city+'.webp'))+'</section>'
    text+='<h2>Bibliothèque · réemploi</h2><section class=mini>'
    for folder,cat in collections():
        for item in cat['entries']:
            if item['role'] in ('pair','band','floor','musician') or item.get('scene','').startswith('venue/'):continue
            text+=figure(item['id'],folder/item['src'])
    text+='</section>'
    for family in ['plaza','tile']:
        folder=WORK/(family+'-'+city)
        if not (folder/'layers.json').is_file():
            print('No cached layers for',family+'/'+city,'· use extract.py scan or inspect the builder')
            continue
        rows=json.loads((folder/'layers.json').read_text())
        # Group by constructor AND call site. Equal-looking fragments can serve
        # different functions. Never silently drop a row when exporting a bundle.
        groups={}
        for key,r in rows.items():
            if 'src' in r:groups.setdefault((key.split(':')[0],r['line']),[]).append(key)
        text+='<h2>'+family+'/'+city+' · appels par ligne</h2><section class=mini>'
        for (fn,line),keys in groups.items():
            label=keys[0]+(' ×'+str(len(keys)) if len(keys)>1 else '')+' · L'+str(line)
            text+=figure(label,folder/rows[keys[0]]['src'])
            print(family,line,fn,','.join(k.split(':')[1] for k in keys))
        text+='</section>'
    board(WORK/('scout-'+city+'.png'),text)


def trials(city,groups):
    jobs=[]
    for i,group in enumerate(groups):
        family,*words=group.split()
        scene=family+'/'+city
        if scene not in sources():raise ValueError(scene)
        picks=expand(words)
        jobs.append(dict(scene=scene,name=f'trial-{city}-{i}',picks=picks,side=244))
    run(jobs)
    body='<h1>'+city.title()+' · essais</h1><div class=grid>'
    for i,row in enumerate(jobs):
        name=row['name']
        path=WORK/(name+'-trim.webp')
        image(name)[0].save(path,quality=92)
        body+=card(str(i+1)+' · '+row['scene'],path)
    (WORK/('trials-'+city+'.json')).write_text(json.dumps(jobs,indent=2)+'\n')
    board(WORK/('trials-'+city+'.png'),body+'</div>')


def contact():
    """Show the registered selections. Cross-city reuse is a reference, not a copy."""
    from inventory import collections
    from PIL import Image
    entries={row['id']:(folder/row['src'],row)
             for folder,cat in collections() for row in cat['entries']}
    names=json.loads((HERE/'motion/cities.json').read_text())['cities']
    sets=json.loads((HERE/'motion/extracted/places.json').read_text())['cities']
    assert set(sets)==set(CITIES)
    shown=set()
    text="""<style>section.city{display:grid;grid-template-columns:180px 1fr;gap:10px;margin-top:12px}
    .city aside{background:#eae0cc;border-radius:18px;padding:10px;display:flex;flex-direction:column;
    justify-content:center;align-items:center;gap:5px}.city aside img{width:100%;height:95px;object-fit:contain}
    .city aside strong{font-size:18px}.city .grid{margin-top:0;grid-template-columns:repeat(6,1fr)}
    .city article{font-size:12px;padding:7px}.city article>img{height:97px}.city footer img{padding:5px}
    .city article small{display:block;color:#006759;font-size:11px}
    </style><h1>Village 7 · Décors par ville</h1>"""
    for city,selection in sets.items():
        own=selection['local']
        reused=selection['reuse']
        refs=own+reused
        assert len(refs)==len(set(refs)) and own
        text+='<section class=city><aside><strong>'+escape(names[city]['name'])+'</strong>'
        text+='<img src="'+embedded(HERE/'art'/(city+'.webp'))+'"></aside><div class=grid>'
        for key in refs:
            path,row=entries[key]
            if key in own:
                assert row['scene'].split('/')[1]==city and key not in shown
                shown.add(key)
            text+=card(key,path).replace('<article>', '<article><small>'+
                          ('Source locale' if key in own else 'Réemploi')+'</small>')
        text+='</div></section>'
    expected={key for key,(_,row) in entries.items() if row.get('scene','').startswith(('plaza/','tile/'))}
    assert shown==expected,shown^expected
    board(WORK/'city-parts.png',text,width=1150)
    Image.open(WORK/'city-parts.png').save(HERE.parent/'review/city-parts.webp',quality=94,method=5)
    print(len(shown),'local city assets. All catalog IDs accounted for.')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('city',nargs='?',choices=CITIES)
    parser.add_argument('--contact',action='store_true')
    parser.add_argument('--trial',action='append',metavar='"plaza house:1-2"')
    args=parser.parse_args()
    WORK.mkdir(parents=True,exist_ok=True)
    if args.contact:contact()
    elif not args.city:parser.error('Provide a city or --contact')
    elif args.trial:trials(args.city,args.trial)
    else:scout(args.city)
