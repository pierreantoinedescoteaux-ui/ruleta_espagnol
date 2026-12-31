import {readFileSync,writeFileSync} from 'node:fs';
import {intentions,read} from './io.mjs';
import {compile} from './tasks.mjs';
import {duration} from './duration.mjs';
import {focusTasks} from './focus.mjs';

const ids='p5 p4 p3 p1 g2 g4 g1 g3 c5 c1 d1 d2 d7'.split(' ');
const rows=[...intentions,...read('fresh.psv')];
export const bank={
  course:Object.fromEntries(ids.map(id=>[id,compile(rows.find(r=>r.id===id),duration)])),
  past:focusTasks()
};
const file=name=>new URL(name,import.meta.url);
const source=name=>readFileSync(file(name),'utf8');
export function build(){
  // No network, module loading or shared browser storage when opened via file://.
  const logic=['check.mjs','journey.mjs'].map(name=>source(name)
    .replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n');
  const html=source('page.html').replace('/* COURSE */',()=> 'const bank='+
    JSON.stringify(bank).replaceAll('<','\\u003c')+';\n'+logic);
  writeFileSync(file('demo.html'),html);
}
