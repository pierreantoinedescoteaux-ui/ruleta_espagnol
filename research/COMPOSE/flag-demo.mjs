// Add opt-in local reports to the frozen demo without changing its grading or first-run evidence.
import { readFileSync, writeFileSync } from 'node:fs';
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
if (!process.argv[2]) throw Error('Pass a new HTML output filename');
const insert = (html, marker, addition) => {
  if (html.split(marker).length !== 2) throw Error('Check the demo insertion point '+marker);
  return html.replace(marker, () => addition + marker);
};
let html = insert(read('demo.html'), '</style>', `
#card .report {float:right;display:grid;place-items:center;min-width:44px;min-height:44px;padding:8px;
  color:#14574d;background:transparent;border-color:transparent;margin:-7px -6px 0 6px}
#card .report[aria-pressed=true] {color:#743609;background:#ffe0ad}
#card .report:focus-visible {outline:3px solid #14574d}
#retours {overflow-wrap:anywhere}
#retours p {color:#293b37}
#retours details {padding:0 2px;border-top:1px solid #d7ded0}
#retours button {margin-bottom:10px}
`);
html = insert(html,'<details><summary>Voir le parcours',`
<section id="retours"><details><summary>Mes retours · <span id="report-count">0</span></summary>
<small>Le drapeau signale la phrase affichée. Ta réponse reste privée. Aucun envoi automatique.</small>
<div id="reports"></div>
<button id="export-reports">Exporter les retours</button>
</details><small id="save-warning" role="status"></small></section>
`);
html = insert(html, 'const state=start();', read('flags.js')+'\n');
html = insert(html, "  if($('#next'))", '  markExamples(card,kind,t,examples);\n');
writeFileSync(process.argv[2], html, {flag:'wx'});
