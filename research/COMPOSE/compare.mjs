import {topics} from '../../js/catalog.js';
import {inventory} from '../../js/grammar-drills.js';
import {exchangeFor} from '../../js/grammar-use.js';
import {lessons} from '../../js/rule-data.js';
import {assessRule} from '../../js/rule-engine.js';
import {intentions,read} from './io.mjs';
import {compile} from './tasks.mjs';
import {duration} from './duration.mjs';
import {assess,norm} from './check.mjs';
import {createHash} from 'node:crypto';

export const key=s=>createHash('sha256').update(s).digest('hex').slice(0,9);
const clean=s=>norm(s).replaceAll('’',"'").replace(/[^\p{L}0-9]+/gu,' ').trim();
const tokens=s=>new Set(clean(s).split(' '));
const examples=topics.flatMap(t=>t.items.flatMap(c=>[[c.example,c.translation],...c.moreExamples||[]]
  .filter(([es,fr])=>es&&fr).map(([es,fr])=>({es,fr,source:t.title}))));
const replies=lessons.flatMap(l=>['first','later'].map(side=>exchangeFor(l,side))).filter(Boolean);
const tasks=[...inventory,...replies].map(({item})=>({...item,source:item.id}));
export const bank=[...new Map([...examples,...tasks].map(item=>[clean(item.fr)+'|'+clean(item.es),item])).values()];
const index=bank.map(item=>({...item,terms:tokens(item.fr)}));
const df=new Map();
for(const {terms} of index) for(const term of terms)df.set(term,(df.get(term)||0)+1);
function retrieve(fr) {
  const query=tokens(fr);
  let best=null,score=-1;
  for(const item of index) {
    const union=new Set([...item.terms,...query]);
    let numerator=0,total=0;
    for(const word of union) {
      const weight=1+Math.log((bank.length+1)/((df.get(word)||0)+1));
      total+=weight;
      if(item.terms.has(word)&&query.has(word))numerator+=weight;
    }
    if(numerator/total>score){score=numerator/total;best=item}
  }
  return {...best,score:+score.toFixed(3)};
}
const authored=[...read('authored.psv'),...read('fresh-authored.psv')];
export const jobs=[...intentions,...read('fresh.psv')].map((row,i)=>{
  const a=authored[i];
  if(row.id!==a.id)throw Error(row.id);
  const generated=compile(row,duration);
  const r=retrieve(a.fr);
  return {row,generated,authored:a,retrieved:r};
});

export function blind({row,authored:a,generated:g,retrieved:r}){
  function entry(fr,es,alt='-') {
    const line=[row.context,row.opening||'-',[row.person,row.verb,row.argument,row.modifier,row.time,row.reason?'because liked':''].join(' ').trim(),fr,es,alt].map(x=>{
      const s=x.replace(/\.$/,'');
      return s[0].toUpperCase()+s.slice(1);
    }).join('|');
    return [key(line),line];
  }
  return {author:entry(a.fr,a.es,a.alternative),search:entry(r.fr,r.es,r.replies?.[0]),
    compose:entry(g.fr,g.models[0],g.models.find(s=>s.includes('r'+({je:'me',tu:'te',nous:'nos'}[row.person])+' '))||g.bypass[0]||g.models[1])};
}
export function decisions(job,answer){
  const {authored:a,generated:g,retrieved:r}=job;
  function current(es,alternatives) {
    const status=assessRule({id:job.row.id,es,answer:es,accept:alternatives,prompt:a.fr},answer);
    const yes=status==='exact'?'y':'n';
    return {message:yes,grammar:'?',target:yes};
  }
  return {author:current(a.es,[a.alternative]),search:current(r.es,r.replies??[]),compose:assess(g,answer)};
}
if(process.argv.includes('--blind')){
  console.log('key|situation|opening|requested|cue|reply|alternative');
  for(const [k,line] of [...new Map(jobs.flatMap(job=>Object.values(blind(job))))].sort())console.log(k+'|'+line);
}
