// A repair has one persistent source, even when a later prompt uses a
// different reviewed example. The last example cursor survives a restart.
// Neither a displayed sentence nor a contrast is new vocabulary evidence.
import { uniqueCards } from './catalog.js';
import { lastExample, rememberExample } from './example-rotation.js';
import { repairModel, queueRepair, repairSlot } from './repairs.js';
import { repairRole, repairFamily, repairVariants, repairContrasts } from './repair-variants.js';
import { wordCue } from './word-cue.js';

const lower=s=>s.normalize('NFC').toLowerCase();
const history=row=>({id:'repair|'+lower(row.target)+'|'+row.cue});
const prep=/^(?:a|al|de|del|desde|hasta|en|con|sin|por|para|entre|sobre|hacia|contra|durante|tras)$/u;
const article=/^(?:el|la|los|las|un|una|unos|unas)$/u;

// Attach a short grammar answer to its actual bilingual slot. Never store a
// submitted string. Bare nouns still use their ordinary vocabulary exercise.
export function queueSlot(st,gap,es,fr,batch){
  if(!gap || !fr || !es || gap.length>503)return;
  const [before,after,...extra]=gap.split('___');
  if(extra.length || after===undefined || !es.startsWith(before) || !es.endsWith(after))return;
  const word=es.slice(before.length,es.length-after.length);
  if(!(prep.test(lower(word)) || article.test(lower(word))))return;
  return queueRepair(st,es,{expectedWord:word,expectedRange:[before.length,before.length+word.length]},fr,batch);
}

export function grammarMiss(st,task,result,repairs){
  const {card,row,type}=task;
  if(!card || !result.text?.trim() || result.uncertain || result.equivalent || result.example ||
      result.scope==='other' || result.review==='ignore' || result.review==='slip')return;
  if(type!=='recall' && !(type==='gap' && (task.produced || row?.options?.length===1)))return;
  const model=result.expected;
  if(result.comparison?.kind==='article' && model===card.es && result.amber){
    // Keep an accepted bare noun accepted. Focus on an actual wrong choice.
    const given=lower(result.text.trim()).split(/\s+/)[0];
    if(!article.test(given) || given===lower(model.split(' ')[0]))return;
    return queueRepair(st,model,result.comparison,card.fr,repairs);
  }
  if(result.right || !model || !(prep.test(lower(model)) || article.test(lower(model))))return;
  const response=lower(result.text.trim().replace(/[.!?]+$/u,''));
  if(!prep.test(response) && !article.test(response) && !result.comparison?.expectedWord)return;
  if(response.startsWith(lower(model)) && response.length===model.length+1 && !prep.test(response) && !article.test(response))return;
  if(type==='gap' && row?.es===row.before+row.answer+row.after)
    return queueSlot(st,row.before+'___'+row.after,row.es,row.fr,repairs);
  const cue=wordCue(card);
  if(cue.gap && cue.answer===model)return queueSlot(st,cue.gap,cue.full,cue.prompt,repairs);
}

export function correctionTip(expected,comparison){
  if(!expected.includes(' ') || !['mismatch','missing','article'].includes(comparison.kind))return;
  const row=repairSlot(expected,comparison);
  if(row)return explanation(repairFamily(row),row);
}

function explanation(family,row){
  const key=lower(row.target);
  if(family==='clock'){
    if(key==='las' || key==='la')return key==='la'?'Une seule heure, au singulier. On dit la una.':
      'Horas est féminin pluriel. À partir de deux heures, on dit las dos, las tres…';
    if(key==='cuarto' || repairRole(row)?.endsWith(':quarter'))return 'Y cuarto ajoute 15 minutes. Menos cuarto enlève 15 minutes à l’heure suivante.';
    if(key==='media')return 'Y media ajoute 30 minutes à l’heure.';
  }
  if(family==='article'){
    const head=lower(row.cue.split('___')[1]).trim().match(/^\p{L}+/u)?.[0];
    if(['agua','águila','hambre'].includes(head) && ['el','un'].includes(key))
      return uniqueCards.find(card=>card.es==='el '+head)?.tip;
    const words=['el','la','los','las'].includes(key)?'El · la → los · las':'Un · una → unos · unas';
    return words+' au pluriel. Accorde l’article avec le nom espagnol.';
  }
  if(family==='preposition'){
    const tip={
      destination:'Pour une destination, utilise ir a. Devant el, a devient al.',
      location:'Pour dire où tu es, utilise estar en.',
      cause:'Por introduit ici la cause, ce qui explique la situation.',
      purpose:'Para suivi d’un infinitif indique le but de l’action.',
      ingredient:'Con signifie « avec » et sin signifie « sans ».',
      transport:'Pour le moyen de transport, pense à en bus, en metro, en tren.'
    }[repairRole(row)?.split(':')[1]];
    if(tip)return tip;
    if(key==='del' || key==='al')return 'Devant el, de devient del et a devient al.';
    if(/\b(?:voy|vas|va|vamos|van) ___ \p{L}+[aei]r\b/iu.test(row.cue) && key==='a')
      return 'Pour une action prévue, place a entre ir et l’infinitif.';
    if(/\b(?:pienso|piensas|piensa|pensamos|piensan) ___/iu.test(row.cue) && key==='en')
      return 'Penser à quelqu’un se dit pensar en alguien.';
  }
}
function prompt(source,variant,contrast=false){
  const family=repairFamily(variant);
  const label={clock:'Heure',article:'Article',preposition:'Préposition'}[family] || 'Mot manquant';
  return {es:variant.target,cue:variant.cue,example:repairModel(variant),translation:variant.fr,
    sourceRepair:source,contrast,tip:explanation(family,variant),label};
}

export function repairCards(st,rows=st.repairs){
  const batch=[],extra=[],used=new Set();
  const pending=new Set(st.repairs);
  const seen=new Set();
  // A missed skill is always tested first. Follow it with a contrasting
  // decision when available, never five copies of the same blank.
  for(const row of rows){
    if(batch.length===5)break;
    if(!pending.has(row) || seen.has(row))continue;
    seen.add(row);
    const [,previous,count]=lastExample(st,history(row));
    const pick=(options)=>{
      if(!options.length)return;
      const choices=options.slice(count%options.length).concat(options.slice(0,count%options.length));
      return choices.find(v=>!used.has(v.cue) && v.cue!==previous) || choices.find(v=>!used.has(v.cue));
    };
    const variants=row.fr ? repairVariants(row) : [];
    const current=variants.length===1 && variants[0].cue===previous ? row : pick(variants) || row;
    if(used.has(current.cue))continue;
    used.add(current.cue);
    batch.push(prompt(row,current));
    const contrast=row.fr && pick(repairContrasts(row));
    if(contrast)extra.push(prompt(row,contrast,true));
  }
  for(const card of extra){
    if(batch.length>=5 || used.has(card.cue))continue;
    batch.push(card);
    used.add(card.cue);
  }
  return batch;
}

export function recordRepair(st,card,unaided){
  const source=card.sourceRepair;
  if(!source || card.contrast || !st.repairs.includes(source))return;
  rememberExample(st,history(source),card.cue);
  if(unaided)st.repairs=st.repairs.filter(r=>r!==source);
}

// Retry only the original unresolved items. A changed example still
// resolves its own source. No second repair can be spawned here.
export function retryRepairs(st,again){
  return repairCards(st,again.filter(c=>!c.contrast).map(c=>c.sourceRepair));
}
