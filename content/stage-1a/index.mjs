// Stage 1A content in the exchange format v1 agreed with Codex.
// `import {skills,situations,principles} from './index.mjs'` or `node index.mjs` for JSON.
// Fields beyond v1 are listed in README.md. Authored files stay compact; everything is expanded here.
import principles from './principles.mjs';
import facts from './facts.mjs';
import run from './run.mjs';
import transport from './transport.mjs';
import market from './market.mjs';
import {more} from './answers.mjs';
import reactions from './reactions.mjs';
import {shown} from './shown.mjs';
import {VERBS} from '../../js/verbs.js';
import {extraVerb} from '../../js/extra-verbs.js';
import {conjugate,regular,family} from '../../js/conjugate.js';
import {labels} from '../../js/grammar-context.js';
import {pathToFileURL} from 'node:url';

export {principles};
const verb=inf=>VERBS.find(v=>v.inf===inf)||extraVerb(inf);
// 'abrir|pres|4' -> its form and, when regular, the shared ending key.
export function verbInfo(key){
  const [inf,tense,n]=key.split('|'),f=+n,v=verb(inf);
  if(!v)throw Error('Verb unknown to Ruleta: '+inf);
  const form=conjugate(v,tense)[f];
  return {inf,tense,f,form,skill:form===regular(v,tense)[f]?`ending-${family(v)}-${tense}-${f}`:null};
}
const own=Object.assign({},...principles.map(p=>p.skills));
const endingName={'pres':'présent','pret':'passé'},who=['yo','tú','él, ella, usted','nosotros','ellos, ustedes'];
const isVerb=k=>k.includes('|');
// Only registered decisions travel. Other corrections keep skill:null and can never move progress.
export const mapSkill=k=>isVerb(k)?verbInfo(k).skill:Object.hasOwn(own,k)||Object.hasOwn(labels,k)?k:null;
const mapAll=keys=>[...new Set(keys.map(mapSkill).filter(Boolean))];

// Extra lines from answers.mjs. What each one shows is read from its words, plus the marks beside it.
const norm=s=>(s.normalize('NFC').toLowerCase().match(/[\p{L}\d]+/gu)||[]).join(' ');
const inferred=(tests,x)=>tests.filter(k=>!(k in x.force?x.force[k]:shown(k,x.es)));
function extra(id,tests,taken){
  const lines=(more[id]||[]).filter(x=>!taken.has(norm(x.es)));
  return {
    alternatives:lines.filter(x=>x.kind!=='changed').map(x=>({es:x.es,avoids:inferred(tests,x),also:[],...(x.kind==='partial'?{partial:true}:{})})),
    changed:lines.filter(x=>x.kind==='changed').map(x=>({es:x.es}))
  };
}
const authored=[run,transport,market];
function turn(s){
  const recognition=['understand','choose','complete'].includes(s.task);
  const tests=mapAll(s.tests),also=recognition?[]:s.also||[],{focus,required,transfer}=facts[s.id];
  const alternative=a=>{
    const [es,shows,partial]=Array.isArray(a)?a:[a,[...s.tests,...also]];
    return {es,avoids:tests.filter(t=>!mapAll(shows).includes(t)),also:mapAll(shows).filter(t=>!tests.includes(t)),
      // Fine Spanish, but a required fact is missing. Ask for the rest, correct nothing.
      ...(partial?{partial:true}:{})};
  };
  const listed=[s.model,...[...(s.accept||[]),...(s.avoid||[]),...s.errors,...(s.uncertain||[])].map(a=>Array.isArray(a)?a[0]:a)];
  const plus=recognition&&s.task!=='complete'?{alternatives:[],changed:[]}:extra(s.id,tests,new Set(listed.map(norm)));
  const verbs=[...s.tests,...also].filter(isVerb).map(verbInfo);
  return {
    id:s.id,ask:s.partner[0],askFr:s.partner[1],cue:s.cue,model:s.model,focus,tests,
    // A choice shows recognition, so it may only ever count as guided evidence.
    supplied:recognition?tests:[],required,
    alternatives:[...(s.accept||[]).map(alternative),...(s.avoid||[]).filter(a=>a[2]!=='changed').map(alternative),...plus.alternatives],
    ...(transfer.length?{transfer}:{}),
    ...(verbs.length?{verbs}:{}),
    // Extra fields
    goal:s.intent,task:s.task,principle:s.principle,stage:s.stage,limit:!!s.limit,also:mapAll(also),target:s.target,
    ...(s.prompt?{prompt:s.prompt}:{}),...(s.choices?{choices:s.choices}:{}),
    // Good Spanish that says something else. message: changed, never a mistake.
    changed:[...(s.avoid||[]).filter(a=>a[2]==='changed').map(([es])=>({es})),...s.errors.filter(e=>e[3]==='changed').map(([es,,why])=>({es,why})),...plus.changed],
    mistakes:s.errors.filter(e=>!e[3]).map(([es,skill,why])=>({es,skill:mapSkill(skill),why})),
    // Valid or understood, with a tip about usage. Never counted as a miss.
    notes:s.errors.filter(e=>e[3]==='note').map(([es,,why])=>({es,why})),
    uncertain:[...(s.uncertain||[]),...s.errors.filter(e=>e[3]==='uncertain').map(([es,,why])=>[es,why])].map(([es,why])=>({es,why})),
    variants:s.vary.map(([changes,p,cue,model,choices],i)=>({id:s.id+'-v'+(i+1),changes,
      ...(reactions[s.id+'-v'+(i+1)]?{react:reactions[s.id+'-v'+(i+1)]}:{}),
      ask:(p||s.partner)[0],askFr:(p||s.partner)[1],cue,model,...(choices||s.choices?{choices:choices||s.choices}:{}),
      // The model of a variant can use another ending or an irregular word. Then it proves nothing about `tests`.
      ...(recognition&&s.task!=='complete'?{}:{modelAvoids:inferred(tests,{es:model,force:{}}),...extra(s.id+'-v'+(i+1),tests,new Set([norm(model)]))})})),
    ...(reactions[s.id]?{react:reactions[s.id]}:{}),
    known:s.known,fresh:s.fresh,...(s.note?{note:s.note}:{})
  };
}
export const situations=authored.flatMap(t=>[
  ...t.scenes.map(({id,title,setting})=>({id,topic:t.appTopic,title,setting,held:false,
    turns:t.situations.filter(s=>s.scene===id).map(turn)})),
  ...t.situations.filter(s=>!s.scene).map(s=>({id:s.id+'-later',topic:t.appTopic,held:true,turns:[turn(s)]}))
]);
export const turns=situations.flatMap(s=>s.turns.map(t=>({...t,topic:s.topic,held:s.held})));
export const skills={};
for(const p of principles)for(const [id,name] of Object.entries(p.skills))skills[id]={name,rule:p.teach[0]};
Object.assign(skills,rules());
for(const id of new Set(turns.flatMap(t=>[...t.tests,...t.also,...t.mistakes.map(m=>m.skill||'')])))if(id.startsWith('ending-')){
  const [,fam,tense,f]=id.split('-');
  const v={inf:{ar:'hablar',er:'comer',ir:'vivir'}[fam]},form=regular(v,tense)[f];
  skills[id]={name:`-${fam} au ${endingName[tense]} · ${who[f]}`,rule:`Comme ${v.inf} → ${form}.`};
}
function rules(){
  const r=(name,rule)=>({name,rule});
  return {
    article:r('El ou la','Retiens le nom espagnol avec son article. Le genre peut différer du français.'),
    plural:r('Los ou las','Los ou las. Le nom prend souvent -s après une voyelle, -es après une consonne.'),
    agreement:r('Accorder l’adjectif','L’adjectif s’accorde avec le nom, en genre et en nombre. Manzana roja, manzanas rojas.'),
    'gustar-number':r('Gusta ou gustan','Une chose ou une action : gusta. Plusieurs choses : gustan.'),
    infinitive:r('Pronom avec un infinitif','Avec querer, poder, ir a ou tener que : à la fin de l’infinitif ou devant les deux verbes. Quiero verlo ou lo quiero ver.'),
    'pronoun-before':r('Pronom devant le verbe','Dans une phrase simple, il va devant le verbe conjugué. Lo compro, no lo compro. Mais : ¡cómpralo!'),
    'trap-fr-large':r('Largo · long','Largo = long. Large = ancho.'),
    'trap-fr-subir':r('Subir · monter','Subir = monter. Subir une épreuve = sufrir.'),
    'trap-fr-entendre':r('Entender · comprendre','Entender = comprendre. Entendre = oír.'),
    'trap-fr-vase':r('Vaso · verre','Vaso = verre. Vase = florero.'),
    'trap-fr-prouver':r('Probar · goûter, essayer','Le plus souvent goûter ou essayer. Parfois aussi prouver : probar su inocencia.'),
    'en-ant-ante':r('Passer de -ant à -ante','-ant devient souvent -ante. Important → importante.'),
    'en-ent-ente':r('Passer de -ent à -ente','-ent devient souvent -ente. L’orthographe peut changer : different → diferente.'),
    'trap-en-actual':r('Actual · actuel','Actual = actuel. L’anglais « actual » = real.')
  };
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify({format:'stage-1a/v1',skills,situations,principles},null,1));
