import {moves,returns} from './intent-data.js';

const bilingual=line=>['es','fr'].every(k=>typeof line?.[k]==='string' && line[k].trim());
const join=(a,b)=>a && b ? {es:a.es+' '+b.es,fr:a.fr+' '+b.fr} : a || b;

// Check a reviewed opening and all reachable turns before publishing it.
// 'resume' receives the same scoped order choices as the original request.
function validMove(id,seen=new Set()){
  if(seen.has(id))return true;
  seen.add(id);
  const row=moves[id];
  return !!(row?.aim && row.instruction && row.subject && (!row.prompt || bilingual(row.prompt)) &&
    (row.options.length>=2 || row.slot==='drink') &&
    row.options.every(o=>bilingual(o) && bilingual(o.reply) && (!o.next || validMove(o.next,seen)) &&
      (!o.defer || (bilingual(returns[id]) && validMove(returns[id].next,seen)))));
}
export function validOpenings(openings){
  return Array.isArray(openings) && openings.length>0 && openings.every(id=>moves[id]?.prompt && validMove(id));
}

function openingsFor({pool,narrow,openings}){
  return narrow && pool.every(c=>narrow.terms.includes(c.es)) ? narrow.openings : openings;
}

function canStart(move,focus,level){
  return move.slot==='drink' || move.options.some(o=>o.word===focus && !(o.min>(level || 3)));
}

// An optional reply three turns down a branch is not a guaranteed chance
// to use this word. Action frames can put the focus directly in the pair.
export function offersFocus(role,focus,level){
  return !role.openings || !!role.actions ||
    openingsFor(role).some(id=>canStart(moves[id],focus,level));
}

// No inferred commitments or free text. The role supplies exact senses, the
// last confirmed choice supplies a cue, and the selected move owns the turn.
export function intentExchange(role,{level,sequence,focus,memory,scope,pair,surface}){
  const {key,pool}=role;
  const openings=openingsFor(role);
  const stage=level || 3;
  const visible=card=>!scope || scope.includes(card);
  const terms=new Set([...pool,...(role.support || []).filter(visible)].map(c=>c.es));
  const prior=memory[key]?.recent || [];
  // Rotate ties deterministically, skip the last opening when possible,
  // and preserve a requested word even when it was just practised.
  const candidates=openings.map((id,index)=>{
    const distance=(index+openings.length-sequence%openings.length)%openings.length;
    return {id,distance,focused:!!focus && canStart(moves[id],focus,level),repeat:id===prior[0]};
  });
  const opening=candidates.sort((a,b)=>b.focused-a.focused || a.repeat-b.repeat || a.distance-b.distance)[0].id;
  const recent=[],mentioned=new Set(),agreed=[];
  let deferred,offered=false,current;
  function drinks(){
    return pair.map(card=>{
      const {es,fr}=surface(card);
      return {es:'Voy a pedir '+es+'.',fr:'Je vais commander '+fr+'.',word:card.es,
        alternatives:['Quiero '+es+'.',es],reply:{es:'¡Buena elección!',fr:'Bon choix !'},accept:card.es};
    });
  }
  function start(id,answer){
    const move=moves[id];
    if((move.requires && !mentioned.has(move.requires)) || (move.agreement && !agreed.includes(move.agreement)))return null;
    const prompt=join(answer,move.prompt);
    const options=move.slot==='drink'?drinks():[];
    for(const option of move.options){
      if(option.min>stage)continue;
      options.push(option);
    }
    let instruction=stage===1 && move.starter ? move.starter : move.instruction;
    if(deferred && !offered && level && !prompt.es.includes('?')){
      options.push(returns[deferred]);
      instruction+=' '+returns[deferred].hint;
      offered=true;
    }
    recent.push(id);
    return {id,aim:move.aim,subject:move.subject,prompt,instruction,options:options.map(option=>{
      const {word,...rest}=option;
      return terms.has(word)?option:rest;
    })};
  }
  current=start(opening);
  return {
    role:key,tone:role.tone || 'friendly',conflict:false,
    get turn(){return current},
    get state(){return {opening,subject:moves[recent.at(-1)].subject,mentioned:[...mentioned],
      agreed:[...agreed],pending:current?.id,recent:[...recent],deferred}},
    choose(index){
      if(!Number.isInteger(index) || !current?.options[index])return null;
      const option=current.options[index];
      if(option.mention)mentioned.add(option.mention);
      if(option.accept)agreed.push(option.accept);
      if(option.decline)agreed.length=0;
      if(option.defer)deferred=current.id;
      if(option.resume)deferred=undefined;
      const next=option.next && !option.decline && (stage>1 || recent.length<2) && !recent.includes(option.next);
      current=next?start(option.next,option.reply):null;
      const result=option.word?{hits:[option.word]}:{};
      if(!current){
        deferred=undefined;
        result.reply=option.reply;
      }
      return result;
    },
    commit(){
      if(!current)memory[key]={recent:[...recent],agreed:[...agreed]};
    }
  };
}
