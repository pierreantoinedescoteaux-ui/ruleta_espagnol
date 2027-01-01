import {labels} from './grammar-context.js';
import {noteUse} from './grammar-memory.js';
import {grade,itemKey,today,countPractice} from './store.js';
import {formPattern} from './verb-progress.js';
import {family,conjugate} from './conjugate.js';
import {resolveVerb} from './verb-roster.js';
import {TENSES} from './verbs.js';
import {formationWord,seenForm} from './transfer-evidence.js';

export function endingKey(verb){
  const {inf,tense,f}=verb||{};
  if(!Number.isInteger(f)||f<0||f>4||!Object.hasOwn(TENSES,tense)||tense==='irA')return;
  const v=typeof inf==='string' && resolveVerb(inf);
  if(!v || formPattern(v,tense).variants[f])return;
  return 'ending-'+family(v)+'-'+tense+'-'+f;
}

function formFor(turn,key){
  const forms=turn.verbs || (turn.verb?[turn.verb]:[]);
  return forms.find(v=>(v.skill===undefined || v.skill===key) && endingKey(v)===key);
}

export function verdict(turn,reply,help=[]){
  const read=reply?.status==='read';
  const message=read && ['met','changed'].includes(reply.message)?reply.message:'unknown';
  const assisted=new Set([...help,...(turn.supplied||[]),...(reply?.help||[])]);
  const skills={};
  for(const key of new Set(turn.tests)){
    if(!Object.hasOwn(labels,key) && !formFor(turn,key))continue;
    const result=message==='met'?reply.skills?.[key]:null;
    skills[key]=['ok','miss','other'].includes(result)?result:'check';
  }
  return {message,skills,partial:reply?.partial===true,help:[...assisted],errors:reply?.errors||[],notes:reply?.notes||[],facts:reply?.facts||[]};
}

// Only model text and bounded identifiers cross the persistence boundary.
// The UI calls this once, on submit. Rendering, restoring and rereading do not.
export function recordReply(st,turn,result,day=today()){
  if(result.message!=='met' || result.partial || turn.limit)return [];
  const written=[];
  for(const key of new Set(turn.tests)){
    const value=result.skills[key];
    if(value!=='ok' && value!=='miss')continue;
    const aided=result.help.includes(key)||turn.supplied?.includes(key);
    const right=value==='ok';
    const verb=formFor(turn,key);
    if(verb){
      const {inf,tense,f}=verb;
      const form=conjugate(resolveVerb(inf),tense)[f];
      const model=turn.task==='understand'?turn.ask:turn.model;
      if(!model.toLowerCase().match(/\p{L}+/gu)?.includes(form))continue;
      // Successful paraphrases can use a different verb. Do not credit
      // a form absent from this answer, even if it appeared in the model.
      if(right && !aided && result.words && !result.words.includes(form))continue;
      grade(st,itemKey(inf,tense,f),aided?2:right?3:0,{count:false,assisted:!!aided});
    }else{
      if(!Object.hasOwn(labels,key))continue;
      if(key==='mente' && seenForm(st,key,formationWord(turn.model)))continue;
      const prior=st.ruleProgress?.uses?.[key]?.tries;
      noteUse(st,key,turn.model,right,{aided,day,guidedOnly:true});
      if(st.ruleProgress?.uses?.[key]?.tries===prior)continue;
    }
    written.push(key);
  }
  if(written.length)countPractice(st);
  return written;
}
