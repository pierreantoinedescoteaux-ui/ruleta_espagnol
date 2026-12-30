"""A self-contained, local-only contact sheet and a small machine-readable change list."""
from base64 import b64encode
from html import escape as h
import json


def compare(rows, old, scope):
    previous = {r['id']:r for r in old if (r['width'],r['profile']) in scope}
    for r in rows:
        before = previous.pop(r['id'],None)
        keys = ('digest','taps','metrics','errors','notes') if before and 'metrics' in before else ('digest','taps')
        r['change'] = 'new' if not before else 'changed' if any(
            r[k]!=before[k] for k in keys) else 'same'
    return sorted(previous)


def build(out, manifest, reference=None):
    rows=manifest['rows']
    old=json.loads((reference/'results.json').read_text()) if reference else None
    if not old and manifest.get('portable'):
        old=manifest['portable']
    manifest.pop('portable',None)
    scope={(w,p) for w in manifest['widths'] for p in manifest['profiles']}
    removed=compare(rows,old['rows'] if old else [],scope)
    manifest['removed']=removed
    manifest['reference']=old['app'] if old else None
    (out/'results.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
    changed=[r['id'] for r in rows if r['change']!='same']
    flagged=[r['id'] for r in rows if r['errors'] or r['notes']]
    summary=dict(app=manifest['app'],views=len(rows),review=len(flagged),changes=changed,
                 removed=removed,failures=manifest['failures'])
    (out/'delta.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2))
    def src(base,key):
        return 'data:image/png;base64,'+b64encode((base/(key+'.png')).read_bytes()).decode('ascii')
    def card(r):
        key=r['id']
        meta=r['metrics']
        name=h(r['name'].replace('-',' ').capitalize())
        before=''
        if reference and r['change']=='changed':
            before=f'<img class="before" alt="Before" src="{src(reference,key)}">'
        flag='error' if r['errors'] else 'review' if r['notes'] else 'plain'
        issues=''.join(f'<li>{h(s)}</li>' for s in r['errors']+r['notes'])
        if r.get('question'): issues+=f'<li><em>{h(r["question"])}</em></li>'
        return f'''<article class="{flag}" data-profile="{h(r['profile'])}" data-width="{r['width']}" data-change="{r['change']}">
        <header><small>{h(r['profile'])} · {r['width']} px</small><b>{name}</b></header>
        <button aria-label="Inspect {name}" class="open">{before}<img alt="{name}" src="{src(out,key)}"></button>
        <footer><b>{r['change']}</b> · {r['taps']} taps · {meta['controls']} controls</footer>
        <ul>{issues}</ul></article>'''
    alerts=''.join(f'<p>{h(s)}</p>' for s in manifest['failures'])
    if removed: alerts+='<p>Missing from this capture · '+h(', '.join(removed))+'</p>'
    ref='Compared to '+old['app'] if old else 'First capture · no reference'
    if old and not reference: ref+=' · stored fingerprints only'
    if old and old['browser']!=manifest['browser']:alerts+='<p>Browser version changed. Expect rendering differences.</p>'
    options=''.join(f'<option>{h(p)}</option>' for p in manifest['profiles'])
    html=HEAD+f'''<div class="brand">RULETA　 /　 MOBILE REVIEW</div>
    <h1>Practice journeys</h1><p>{h(manifest["revision"])} · {manifest['app']} · Chromium {h(manifest["browser"])}</p>
    <p>{ref} · Synthetic learners · 412 dark / 320 light</p>
    <div class="stats">{len(rows)} screens　 {len(changed)} new or changed　 {len(flagged)} to inspect　 {len(manifest['failures'])} failures</div>
    <div role="alert">{alerts}</div>
    <nav><select aria-label="Profile" id="profile"><option value="">All learners</option>{options}</select>
    <select aria-label="Size" id="size"><option value="">Both sizes</option><option>412</option><option>320</option></select>
    <select aria-label="View" id="result"><option value="">All screens</option><option value="delta">New or changed</option>
    <option value="flag">Review flags</option><option value="error">Layout errors</option></select><span id="count" aria-live="polite"></span></nav>
    <p>Open any image to inspect it. Taps count scripted clicks since the last page load. Flags call for inspection. Italics mark design questions.</p>
    <main>{''.join(map(card,rows))}</main>'''+TAIL
    (out/'index.html').write_text(html)
    print(f"Gallery · {len(rows)} screens · {len(flagged)} to inspect · {len(changed)} new or changed · {len(removed)} missing",flush=True)


HEAD="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ruleta · Mobile review</title><style>
*{box-sizing:border-box}body{margin:auto;padding:22px clamp(10px,3vw,50px);background:#fffaf0;color:#392039;font:15px/1.45 system-ui}
.brand{font-weight:900;letter-spacing:.13em;color:#00695c}h1{margin:.2em 0;font-size:clamp(30px,4vw,54px);letter-spacing:-.04em}p{margin:.45em 0}
.stats,nav{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 0;font-weight:bold}nav{position:sticky;top:0;background:#fffaf0;z-index:1}
select,button{font:inherit;font-weight:650;border:none;background:#392039;color:white;border-radius:13px;min-height:44px;padding:6px 12px;cursor:pointer}
main{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(min(225px,100%),1fr));align-items:start}
article{background:white;border:1px solid #e6dfd6;border-top:5px solid #a6d8ce;border-radius:16px;overflow:hidden}
.review{border-top-color:#ffcb42}.error{border-top-color:#ae1646}[role=alert]{color:#ae1646}
header,footer,ul{padding:10px 14px}small,header b{display:block}small,footer b{color:#00695c;text-transform:uppercase;font-size:11px;letter-spacing:.06em;font-weight:800}
header b{font-size:18px}button.open{width:100%;padding:0;background:white;display:block;border-radius:0}img{width:100%;display:block}article .before{display:none}
footer,li{font-size:13px}ul{margin:0 0 0 12px;padding-top:0}ul:empty{display:none}dialog{border:none;border-radius:20px;padding:16px;background:#fffaf0;max-width:96vw}
dialog::backdrop{background:#281325dd}dialog button{float:right;margin:0 0 8px 8px}section{display:flex;clear:both;gap:10px;flex-wrap:wrap}section img{max-width:min(85vw,390px);width:auto;max-height:80vh}
@media print{nav,dialog{display:none}article{break-inside:avoid}main{display:grid;grid-template-columns:repeat(3,1fr)}}
</style><body>"""
TAIL="""<dialog><button onclick="this.parentNode.close()">Close</button><b></b><section></section></dialog><script>
const q=s=>document.querySelector(s),modal=q('dialog'),cards=[...document.querySelectorAll('article')];
for(const a of cards)a.querySelector('button').onclick=()=>{
 const images=[...a.querySelectorAll('img')];
 modal.querySelector('b').textContent=a.querySelector('header b').textContent+(images.length>1?' · Before / current':'');
 modal.querySelector('section').replaceChildren(...images.map(img=>img.cloneNode()));modal.showModal()};
function show(){
 const filter=q('#result').value;
 for(const a of cards)a.hidden=!!((q('#profile').value && a.dataset.profile!==q('#profile').value) ||
 (q('#size').value && a.dataset.width!==q('#size').value) || (filter==='delta' && a.dataset.change==='same') ||
 (filter==='flag' && a.classList.contains('plain')) || (filter==='error' && !a.classList.contains('error')));
 q('#count').textContent=cards.filter(a=>!a.hidden).length+' visible'}
document.querySelectorAll('select').forEach(s=>s.onchange=show);show()
</script></body></html>"""
