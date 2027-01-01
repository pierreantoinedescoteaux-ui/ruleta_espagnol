// Short tasks use the same authored models as the rule library. Conversation
// turns and their accepted alternatives belong to the bilingual reader.
import {inventory} from './grammar-drills.js';
import {labels} from './grammar-context.js';
import {lessons} from './rule-data.js';
import {assessRule,ruleExercise} from './rule-engine.js';
import {linksFor,expectedTransfer,seenForm,familiarLanguage} from './transfer-evidence.js';
import {SUBJECTS} from './verbs.js';
import {formCue,resolveVerb} from './verb-roster.js';
import {conjugate} from './conjugate.js';
import {endingKey} from './transfer-result.js';

const principles={
  mente:'Pour dire comment, pars du féminin de l’adjectif et ajoute -mente. Claro → clara → claramente. Garde l’accent écrit.',
  plural:'Avec plusieurs objets, choisis los ou las selon le genre du nom espagnol.',
  'gustar-number':'Une action ou un nom singulier appelle gusta. Plusieurs choses appellent gustan.',
  'trap-fr-large':'Largo signifie long. Ancho signifie large.',
  'trap-fr-subir':'En espagnol, subir veut dire monter. Pour subir une épreuve, pense à sufrir.',
  'trap-fr-vase':'Pour boire, un vaso. Pour les fleurs, un florero.',
  'trap-fr-prouver':'Pour un aliment, probar signifie goûter. Pour prouver un fait, pense à demostrar.',
  article:'Le genre peut changer en espagnol. Apprends le nom avec son article, par exemple el mapa.',
  agreement:'L’adjectif suit le genre et le nombre du nom. Una bici roja, dos bicis rojas.',
  object:'Pour reprendre un objet, choisis lo, la, los ou las selon le nom espagnol. El billete → lo.',
  'pronoun-before':'Avec un seul verbe conjugué à l’indicatif, place le pronom juste devant. La veo.',
  infinitive:'Avec ir a + infinitif, tu peux dire Lo voy a buscar ou Voy a buscarlo. Le pronom reste attaché à l’infinitif.',
  idad:'Beaucoup de noms en -ité passent à -idad. Activité → actividad. Attention, liberté donne libertad.',
  cion:'Souvent, -tion devient -ción. Information → información. Attention, une question se dit una pregunta.',
  'en-ant-ante':'Si tu connais l’anglais, essaie -ante pour certains mots en -ant. Constant → constante.',
  'en-ent-ente':'Certains mots anglais en -ent prennent -ente. Patient → paciente. Le début peut aussi changer.',
  'trap-fr-entendre':'Entender, c’est comprendre. Pour un son qui arrive à tes oreilles, pense à oír.',
  'trap-en-actual':'En espagnol, actual signifie actuel. Pour le sens anglais de actual, pense à real.'
};
export const tasks=[];
function add(key,item,rule=principles[key],name=labels[key],verb){
  const focus=item.answer;
  const lang=key==='mente'?'es':['idad','cion'].includes(key)?'fr':key.startsWith('en-')?'en':null;
  const transfer=linksFor(key,focus);
  tasks.push({id:item.id,key,tests:[key],name,rule,verb,lang,focus,item,model:item.es,transfer});
}
for(const key of Object.keys(principles)){
  const lesson=lessons.find(l=>l.id===key);
  if(['mente','idad','cion'].includes(key)){
    const examples=lesson.items.filter(i=>i.kind==='regular');
    for(const i of examples.sort((a,b)=>Number(b.base==='rápido')-Number(a.base==='rápido')))add(key,ruleExercise(i));
  }else{
    for(const {item} of inventory.filter(t=>t.key===key))add(key,item);
  }
}
// Use the live table, including its irregularity checks, for every ending.
// Reuse the reviewed bilingual sentence frames and subject indices. Keep
// two different verbs per decision. Compare endings instead of random words.
const forms=['abrir','vivir','escribir','comer','aprender','comprar','llevar','hablar'];
const subjects=['yo','tú','ella','nosotros','ellos'];
const variants=[1,0,2,3,4];
for(const f of variants){
  const subject=SUBJECTS.find(s=>s.s===subjects[f]);
  for(const [index,inf] of forms.entries()){
    const verb={inf,tense:'pres',f}, key=endingKey(verb);
    const v=resolveVerb(inf);
    if(!key)continue;
    const row=conjugate(v,verb.tense),answer=row[f];
    const {before,after,es,fr}=formCue(v,verb.tense,subject,answer,(index+f)%2);
    const prompt=before+'___'+after;
    if((before+answer+after).toLowerCase()!==es.toLowerCase())continue;
    const why='Au présent, avec '+subject.s+', remplace -'+inf.slice(-2)+' par -'+
      answer.slice(inf.length-2)+'.'+(f===1?' Les verbes réguliers en -ar prennent -as, ceux en -er et -ir prennent -es.':'');
    const choices=[answer,row[(f+1)%5],row[(f+4)%5]];
    add(key,{id:'transfer-'+inf+'-'+f,base:inf,answer,choices,prompt,es,fr,why},
      why,subject.s+' · présent en -'+inf.slice(-2),verb);
  }
}
export function familiarClue(st,task){
  if(task.transfer?.some(t=>expectedTransfer(st,t)))return true;
  return familiarLanguage(st,task.lang) &&
    !seenForm(st,task.key,task.focus);
}
// Constrained lesson only. An unrecognised free sentence is never judged by
// the gap matcher. The conversation reader has its own facts and alternatives.
export function checkLesson(task,text){
  const {key,item}=task;
  // Extract only the missing span if the learner typed the whole frame.
  // A changed frame needs the conversational reader.
  const words=s=>s.normalize('NFC').toLowerCase().match(/\p{L}+/gu)||[];
  const [left,right]=item.prompt.split('___').map(words),reply=words(text);
  const matches=reply.length>left.length+right.length &&
    left.every((word,i)=>reply[i]===word) &&
    right.every((word,i)=>reply[reply.length-right.length+i]===word);
  const said=matches?reply.slice(left.length,reply.length-right.length).join(' '):text;
  const outcome=assessRule(item,said);
  const wrong=outcome==='miss';
  const long=wrong && !item.choices?.includes(said.toLowerCase()) &&
    words(said).length>words(item.answer).length;
  return {status:long?'unsure':'read',message:long?'unknown':'met',
    skills:{[key]:long?'check':wrong?'miss':'ok'},
    errors:wrong&&!long?[{skill:key,said,right:item.answer,why:item.why}]:[],
    notes:outcome==='accent'?['Pense à l’accent dans « '+item.answer+' ».']:[]};
}
