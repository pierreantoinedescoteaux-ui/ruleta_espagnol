"""Export docs/CONTENT-QUEUE.md as a self-contained review page."""
import argparse
from html import escape
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("output", type=Path, help="directory for index.html, outside the repository")
out = (parser.parse_args().output / "index.html").resolve()
if root in out.parents or out == root:
    parser.error("Choose an output directory outside the application repository")

source = (root / "docs/CONTENT-QUEUE.md").read_text(encoding="utf-8")
intro, *sections = source.split("\n## ")
title, _, *notes = intro.split("\n\n")
code = r"[CSX]\d{2}"
groups, trials, log = [], "", ""
decisions = {}
for section in sections:
    name, *lines = section.strip().splitlines()
    paragraphs = [line for line in lines if line and not line.startswith("|")]
    header, _, *rows = [[x.strip() for x in line.strip("|").split("|")]
                        for line in lines if line.startswith("|")]
    if any(len(row) != len(header) for row in rows):
        parser.error(f"Check table columns in {name}")
    if name == "Decision log":
        for decision, ids, scope in rows:
            decisions.update(dict.fromkeys(re.findall(code, ids), decision))
            log += f"<p><b>{escape(decision)} · {escape(ids)}</b> {escape(scope)}</p>"
        log += "".join(f"<p>{escape(line)}</p>" for line in paragraphs)
    elif name == "First trials":
        for order, prompt, result in rows:
            trials += f"<p><b>{escape(order)}</b><br>{escape(prompt)} {escape(result)}</p>"
        trials += "".join(f"<p>{escape(line)}</p>" for line in paragraphs)
    else:
        groups.append((name, paragraphs, rows))

names = {key: label.removeprefix("★ ") for _, _, rows in groups for key, label, *_ in rows}
if len(names) != sum(len(rows) for _, _, rows in groups) or set(re.findall(rf"\b{code}\b", source)) - names.keys():
    parser.error("Check for duplicate or missing proposal IDs")


def text(value):
    value = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", escape(value))
    value = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", value)
    return re.sub(r"\*(.+?)\*", r"<i>\1</i>", value)


options = ""
body = ""
for name, paragraphs, rows in groups:
    prefix, label = name.split(" · ", 1)
    options += f'<option value="{escape(prefix)}">{escape(label)} ({len(rows)})</option>'
    body += f'<section><h2>{escape(name)}</h2><p>{text(" ".join(paragraphs))}</p><div class="grid">'
    for key, label, start, detail in rows:
        if not re.fullmatch(code, key) or key[0] != prefix:
            parser.error(f"Unexpected ID {key}")
        related = ""
        if prefix == "C":
            plan = detail
        else:
            start, plan = start.split(" → ", 1)
            for ref in detail.split():
                related += f'<a href="#{ref}" title="{escape(names[ref])}">{ref}</a>'
        status = decisions.get(key, "Review")
        body += f'''<article id="{key}" data-status="{escape(status)}">
<label><input type="checkbox" value="{key}" data-name="{escape(names[key])}">
<span>{key} · {escape(status)}</span><strong lang="fr">{escape(label)}</strong>
<small>{text(start)}</small><span class="plan">{text(plan)}</span></label>
{f'<footer>Draw from {related}</footer>' if related else ""}</article>'''
    body += "</div></section>"

statuses = "".join(f'<option>{escape(label)}</option>' for label in ["Review", *sorted(set(decisions.values()))])
page = '''<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ruleta · Content queue</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#fff8e9;color:#3e1d38;font:16px/1.42 system-ui,sans-serif}
main,nav,.bar{max-width:1050px;margin:auto;padding:0 14px}
header{padding:18px 0}h1,h2,p{margin:0 0 10px}h1{line-height:1.06;font-size:clamp(30px,5vw,48px);max-width:22ch}
b,small,article label>span:first-of-type{color:#006352}small{font-size:14px}
details{border-top:1px solid #d8c9b9}summary{cursor:pointer;font-weight:700;padding:10px 0}
nav{position:sticky;top:0;z-index:1;background:#fff8e9;display:grid;grid-template-columns:1fr 1fr;gap:6px;padding-block:6px}
button,select,textarea{font:inherit;color:inherit;border:1px solid #b8a699;border-radius:12px;background:white;min-height:44px;min-width:0}
button,select{font-weight:700;cursor:pointer;padding:6px 10px;font-size:15px}
section{margin:20px 0 36px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(285px,100%),1fr));gap:12px}
article{border:2px solid #e7d7c6;border-radius:19px;background:white;display:flex;flex-direction:column;scroll-margin:66px}
label{padding:14px;cursor:pointer;flex:1;display:grid;align-content:start;gap:6px;grid-template-columns:1fr auto}
label>span:first-of-type{font-size:14px;font-weight:750}strong{font-size:20px;line-height:1.2}
input{accent-color:#026a60;width:24px;height:24px;grid-row:1/3;grid-column:2;margin:0}
.plan,small{grid-column:1/-1}.plan::first-letter{text-transform:uppercase}
article:has(:checked){background:#ddf7ed;border-color:#007164}
article:target{outline:3px solid #d45841}
footer{padding:0 12px 6px;display:flex;flex-wrap:wrap;align-items:center;font-size:14px}
a{display:grid;place-items:center;min-height:44px;min-width:44px;color:#963051;font-weight:750}
aside{position:sticky;bottom:0;background:#3e1d38;padding:10px 0 calc(10px + env(safe-area-inset-bottom))}
.bar{display:flex;gap:7px;color:#3e1d38}.bar button{border:0}.bar button:first-child{flex:1;background:#ffcc49}
button:disabled{opacity:.65;cursor:default}
dialog{width:min(90vw,520px);border:0;border-radius:18px;color:inherit}dialog::backdrop{background:#29122699}
textarea{padding:10px;width:100%;height:36vh}dialog button{background:#ffcc49}
[hidden]{display:none!important}
@media(max-width:360px){button,select{font-size:14px;padding-inline:4px}}
@media print{body{background:white;color:black;font-size:11pt}aside,nav,dialog,details,input,header p{display:none}
h1,h2,strong{font-size:14pt}header,section{margin:0;padding:0}.grid{display:block}article{display:block;break-inside:avoid;margin-bottom:6px}
label{padding:6px;gap:2px}footer,a{min-height:0;padding-bottom:0}input:checked+span::after{content:" • Shortlisted"}}
</style>
<body><main><header><b>RULETA / CONTENT QUEUE</b>''' + f'''
<h1>{text(title.removeprefix("# "))}</h1>
<p>Select ideas to copy into chat. Your shortlist stays on this page until you reload.</p>
<details><summary>First trials &amp; decisions</summary>{trials}{log}</details>
<details><summary>How to review</summary>{"".join("<p>"+text(p)+"</p>" for p in notes)}</details></header>
<nav><select id="group" aria-label="Type"><option value="">All types ({len(names)})</option>{options}</select>
<select id="status" aria-label="Status"><option value="">All statuses</option><option>Shortlisted</option>{statuses}<option>★ Suggestions</option></select></nav>
<p id="empty" hidden>No matches. Change a filter to see other ideas.</p>{body}''' + '''
</main>
<aside><div class="bar"><button id="copy" aria-live="polite" disabled>Copy shortlist</button>
<button id="clear" disabled>Clear</button><button id="print">Print</button></div></aside>
<dialog aria-labelledby="manual"><h2 id="manual">Copy your shortlist</h2><p>Press and hold to copy, then paste into chat.</p>
<textarea readonly aria-label="Selected ideas"></textarea><form method="dialog"><button>Close</button></form></dialog>
<script>
const $=q=>document.querySelector(q), group=$('#group'), statusFilter=$('#status'), copy=$('#copy')
const cards=[...document.querySelectorAll('article')], chosen=()=>[...document.querySelectorAll('input:checked')]
function filter(){
  for(const card of cards){
    const s=statusFilter.value
    const match=!s || (s==='Shortlisted'?card.querySelector('input').checked:
      s==='★ Suggestions'?card.querySelector('strong').textContent.startsWith('★'):s===card.dataset.status)
    card.hidden=!card.id.startsWith(group.value)||!match
  }
  document.querySelectorAll('section').forEach(section=>section.hidden=!section.querySelector('article:not([hidden])'))
  $('#empty').hidden=!!$('article:not([hidden])')
  const n=chosen().length
  copy.disabled=$('#clear').disabled=!n
  copy.textContent=n?'Copy shortlist ('+n+')':'Copy shortlist'
}
document.onchange=e=>{
  filter()
  if(e.target.matches('select'))$('nav').scrollIntoView()
}
document.querySelectorAll('a').forEach(a=>a.onclick=()=>{
  if($(a.hash).hidden){group.value=statusFilter.value='';filter()}
})
$('#clear').onclick=()=>{chosen().forEach(el=>el.checked=false);filter()}
$('#print').onclick=()=>window.print()
copy.onclick=async()=>{
  const list=chosen().map(el=>el.value+' · '+el.dataset.name).join('\\n')
  try{
    await navigator.clipboard.writeText(list)
    copy.textContent='Copied ✓'
    setTimeout(filter,1800)
  }catch{
    const field=$('textarea')
    field.value=list
    $('dialog').showModal()
    field.focus()
    field.select()
  }
}
filter()
</script></body></html>
'''
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(page, encoding="utf-8")
print(f"Exported {len(names)} proposals to {out}")
