// node content/stage-1a/check.mjs   Mechanical checks only. They cannot judge naturalness.
import {turns,situations,skills,principles,verbInfo,mapSkill} from './index.mjs';
import {more} from './answers.mjs';
import reactions from './reactions.mjs';
import run from './run.mjs';
import transport from './transport.mjs';
import market from './market.mjs';
import facts from './facts.mjs';
import {exactSenses,formMatches} from '../../js/dictionary.js';
import {uniqueCards,topics} from '../../js/catalog.js';
import {VERBS} from '../../js/verbs.js';
const hints=[],bad=[],say=(id,m)=>bad.push(id+': '+m);
const words=s=>(s.normalize('NFC').toLowerCase().match(/[\p{L}]+/gu)||[]);
const norm=s=>words(s).join(' ');
const raw=[run,transport,market].flatMap(t=>t.situations.map(s=>({...s,topic:t.id})));

// 1. Unique ids, known topics, facts present.
const ids=[...situations.map(s=>s.id),...turns.flatMap(t=>[t.id,...t.variants.map(v=>v.id)])];
for(const id of ids)if(ids.indexOf(id)!==ids.lastIndexOf(id))say(id,'duplicate id');
for(const s of situations)if(!topics.some(t=>t.title===s.topic))say(s.id,'unknown topic '+s.topic);
for(const id of Object.keys(facts))if(!raw.some(s=>s.id===id))say(id,'facts without a turn');

// 2. Claimed evidence is visible in the answer itself.
const clitic=/(?:ar|er|ir)(?:lo|la|los|las)$/;
const seen={
  mente:w=>w.some(x=>/mente$/.test(x)), idad:w=>w.some(x=>/(dad|dades|salud)$/.test(x)),
  cion:w=>w.some(x=>/ci(ón|ones)$/.test(x)||x==='pregunta'||x==='preguntas'),
  object:w=>w.some((x,i)=>clitic.test(x)||['lo','la','los','las'].includes(x)),
  infinitive:w=>w.some(x=>/(?:ar|er|ir)(?:me|te|se|lo|la|los|las)$/.test(x))||/\b(lo|la|los|las)( \p{L}+)( a| que)? \p{L}+r\b/u.test(w.join(' ')),
  'gustar-number':w=>w.some(x=>/^gustan?$/.test(x)), article:w=>w.some(x=>/^(el|la|al|del)$/.test(x)),
  plural:w=>w.some(x=>/^(los|las)$/.test(x)), 'en-ant-ante':w=>w.some(x=>/antes?$/.test(x)), 'en-ent-ente':w=>w.some(x=>/entes?$/.test(x)),
  'trap-fr-large':w=>w.some(x=>/^larg[oa]s?$/.test(x)),'trap-fr-subir':w=>w.some(x=>/^sub/.test(x)),
  'trap-fr-entendre':w=>w.some(x=>/^enti?end/.test(x)),'trap-fr-vase':w=>w.some(x=>/^vasos?$/.test(x)),
  'trap-fr-prouver':w=>w.includes('probar'),'trap-en-actual':w=>w.some(x=>/^actual/.test(x))
};
for(const s of raw)if(s.task!=='understand'){
  const all=[[s.model,[...s.tests,...s.also||[]]],...(s.accept||[]).map(a=>Array.isArray(a)?a:[a,[...s.tests,...s.also||[]]]),...(s.avoid||[])];
  for(const [es,shows] of all){
    const w=words(es);
    for(const k of shows){
      if(k.includes('|')){if(!w.includes(verbInfo(k).form)&&!(k.startsWith('gustar')))say(s.id,`"${es}" lacks ${verbInfo(k).form} (${k})`)}
      else{ if(!mapSkill(k))say(s.id,'unregistered skill '+k); if(seen[k]&&!seen[k](w))say(s.id,`"${es}" does not show ${k}`)}
    }
    // An answer listed as avoiding a decision must really avoid it.
    if((s.avoid||[]).some(a=>a[0]===es))for(const k of s.tests)if(!shows.includes(k)){
      if(k.includes('|')?w.includes(verbInfo(k).form):seen[k]&&k!=='object'&&seen[k](w))say(s.id,`"${es}" is listed as avoiding ${k} but shows it`);
      if(k==='object'&&w.some(x=>clitic.test(x)&&s.target.includes(x)))say(s.id,`"${es}" may show object`);
    }
  }
  if((s.avoid||[]).some(a=>s.tests.every(k=>a[1].includes(k))))say(s.id,'an avoiding answer avoids nothing');
  for(const x of s.target)if(!words(s.model).includes(x))say(s.id,'target not in model: '+x);
  for(const x of s.target)if(words(s.partner[0]).includes(x)&&!['lo','la','los','las'].includes(x))say(s.id,'partner line gives away '+x);
}
// 3. No mistake is also accepted, nothing repeats.
for(const t of turns){
  const ok=[t.model,...t.alternatives.map(a=>a.es)].map(norm);
  if(new Set(ok).size!==ok.length)say(t.id,'repeated answer');
  for(const m of [...t.mistakes,...t.notes,...t.uncertain,...t.changed])if(ok.includes(norm(m.es)))say(t.id,'accepted and wrong: '+m.es);
  const listed=[...t.alternatives,...t.mistakes,...t.notes,...t.uncertain,...t.changed].map(a=>norm(a.es));
  if(new Set(listed).size!==listed.length)say(t.id,'answer listed twice');
  if(t.choices&&!t.choices.some(c=>t.model.startsWith(c)))say(t.id,'model missing from choices');
  for(const v of t.variants)if(v.choices&&!v.choices.some(c=>v.model.startsWith(c)))say(v.id,'model missing from choices');
  for(const k of t.tests)if(!skills[k])say(t.id,'no dictionary entry for '+k);
  if(!t.tests.length)say(t.id,'tests nothing');
}
// 3b. Same rules for variants, and every extra line or reaction belongs to something.
const known3=new Set(turns.flatMap(t=>[t.id,...t.variants.map(v=>v.id)]));
for(const id of [...Object.keys(more),...Object.keys(reactions)])if(!known3.has(id))say(id,'line for an unknown id');
for(const [id,list] of Object.entries(more)){const l=list.map(x=>norm(x.es));l.forEach((x,i)=>{if(l.indexOf(x)!==i)say(id,'written twice: '+x)})}
for(const t of turns)for(const v of t.variants){
  const l=[v.model,...(v.alternatives||[]).map(a=>a.es),...(v.changed||[]).map(a=>a.es)].map(norm);
  l.forEach((x,i)=>{if(l.indexOf(x)!==i)say(v.id,'listed twice: '+x)});
  if(v.alternatives&&!v.alternatives.length)say(v.id,'no accepted answers');
}
// A partial line must stay different from a full one, and extra lines kept out by an existing entry must agree with it.
for(const t of turns)for(const x of more[t.id]||[]){
  const a=t.alternatives.find(a=>norm(a.es)===norm(x.es)),c=t.changed.find(a=>norm(a.es)===norm(x.es));
  if(a&&(x.kind==='changed'||!!a.partial!==(x.kind==='partial')))say(t.id,'disagrees with version 2: '+x.es);
  if(!a&&!c&&norm(x.es)!==norm(t.model))say(t.id,'extra line lost, listed as a mistake or note: '+x.es);
  if(c&&x.kind!=='changed')say(t.id,'disagrees with version 2: '+x.es);
}
// 3c. A reaction never shows a target of a later turn of its scene, in the main line or a variant.
for(const s of situations)s.turns.forEach((t,i)=>{
  const later=s.turns.slice(i+1),target=new Set(later.flatMap(l=>l.target)),vary=new Set(later.flatMap(l=>l.variants.flatMap(v=>words(v.model))));
  for(const r of [t.react,...t.variants.map(v=>v.react)].filter(Boolean))for(const w of words(r.es)){
    if(target.has(w)&&!['lo','la','los','las'].includes(w))say(t.id,'reaction gives away '+w);
    if(vary.has(w)&&w.length>4)hints.push(t.id+': '+w);
  }
});
// 4. Held-back turns: earlier meeting exists in another topic, and the target word was never shown before.
for(const s of raw.filter(s=>s.stage==='later')){
  const p=principles.find(p=>p.id===s.principle);
  const earlier=raw.filter(o=>o.stage!=='later'&&o.principle===s.principle&&(p.id!=='false-friends'||o.tests.some(k=>s.tests.includes(k))));
  const trap=s.tests.find(k=>k.startsWith('trap-'));
  if(!earlier.some(o=>o.topic!==s.topic&&(!trap||o.tests.includes(trap))))say(s.id,'no earlier meeting in another topic');
  // A limit turn (santé → salud) deliberately brings back a word from the explanation.
  if(!s.limit&&['mente','idad','cion','endings'].includes(s.principle)){
    const shown=words(JSON.stringify([p,earlier]));
    for(const x of s.target)if(shown.includes(x))say(s.id,'target already shown: '+x);
  }
}
// 5. Every Spanish word is a form Ruleta's dictionary, verbs or cards know. Unknown ones are printed for a human.
const cards=new Set(uniqueCards.flatMap(c=>words(c.es+' '+(c.example||''))));
const known=w=>cards.has(w)||exactSenses(w).length||formMatches(w).length;
const spanish=turns.flatMap(t=>[...(t.task==='understand'?[t.ask]:[t.ask,t.model]),...t.alternatives.map(a=>a.es),...t.changed.map(a=>a.es),t.react?.es||'',...t.variants.flatMap(v=>[v.ask,...(t.task==='understand'?[]:[v.model]),...(v.alternatives||[]).map(a=>a.es),...(v.changed||[]).map(a=>a.es),v.react?.es||''])]);
spanish.push(...principles.flatMap(p=>[p.probe?.model,...p.repair.tries.map(t=>t.model)]).filter(Boolean));
const used=new Set(spanish.flatMap(words)),unknown=[...used].filter(w=>!known(w)&&!(clitic.test(w)&&known(w.replace(/(lo|la|los|las)$/,''))));
// 6. Material assumed known really exists in the app.
const cardWords=new Set(uniqueCards.map(c=>c.es.toLowerCase())),verbs=new Set(VERBS.map(v=>v.inf));
const noCard=[...new Set(turns.flatMap(t=>t.known))].filter(k=>!cardWords.has(k)&&!verbs.has(k)&&!cards.has(words(k).at(-1)));
const pairs=turns.flatMap(t=>(t.transfer||[]).map(x=>x.to)),noPair=pairs.filter(([es,fr])=>!uniqueCards.some(c=>c.es===es&&c.fr===fr)).map(p=>p[0]);

const n=(a,f)=>a.filter(f).length;
console.log({situations:situations.length,turns:turns.length,heldBack:n(turns,t=>t.held),variants:turns.flatMap(t=>t.variants).length,
  alternatives:turns.flatMap(t=>t.alternatives).length,partialAnswers:turns.flatMap(t=>t.alternatives).filter(a=>a.partial).length,avoidingAnswers:turns.flatMap(t=>t.alternatives).filter(a=>a.avoids.length).length,
  mistakes:turns.flatMap(t=>t.mistakes).length,changedMessage:turns.flatMap(t=>t.changed).length,usageNotes:turns.flatMap(t=>t.notes).length,uncertain:turns.flatMap(t=>t.uncertain).length,mistakesWithoutSkill:turns.flatMap(t=>t.mistakes).filter(m=>!m.skill).length,skills:Object.keys(skills).length});
const vs=turns.flatMap(t=>t.variants),va=vs.flatMap(v=>v.alternatives||[]),vc=vs.flatMap(v=>v.changed||[]),open=turns.filter(t=>t.task!=='understand'&&t.task!=='choose');
const full=l=>n(l,a=>!a.partial);
console.log({variantAlternatives:va.length,variantPartial:n(va,a=>a.partial),variantAvoiding:n(va,a=>a.avoids.length),variantChanged:vc.length,reactions:n(turns,t=>t.react)+n(vs,v=>v.react)});
console.log('Full answers per free turn, fewest first:',open.map(t=>[full(t.alternatives)+1,t.id]).sort((a,b)=>a[0]-b[0]).map(x=>x.join(' ')).join(', '));
console.log('Full answers per free variant, fewest first:',open.flatMap(t=>t.variants).map(v=>[full(v.alternatives)+1,v.id]).sort((a,b)=>a[0]-b[0]).slice(0,25).map(x=>x.join(' ')).join(', '));
console.log('Reaction words also used by a later variant:',hints.join(', ')||'none');
console.table(principles.map(p=>({principle:p.id,...Object.fromEntries(['run','transport','market'].map(t=>[t,n(raw,s=>s.topic===t&&s.principle===p.id)])),later:n(raw,s=>s.principle===p.id&&s.stage==='later')})));
console.log('Words Ruleta does not know:',unknown.join(', ')||'none');
console.log('Assumed known, no card or example:',noCard.join(', ')||'none');
console.log('Transfer targets without an exact card:',noPair.join(', ')||'none');
if(bad.length){console.error(bad.join('\n'));process.exit(1)}
console.log('OK');
