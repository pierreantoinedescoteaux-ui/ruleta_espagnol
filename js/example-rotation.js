import { keyFor } from './stars.js';

// One bilingual sense across views. Remember the last authored line and
// separate cursors for graded phrases and examples shown after an answer.
// These are model sentences only. No microphone or typed replies.
const limit=256;
const short=text=>typeof text==='string' && text.length<=300;
const counter=n=>Number.isSafeInteger(n) && n>=0 && n<1000000;
export function validExampleHistory(rows){
  return Array.isArray(rows) && rows.length<=limit && rows.every(row=>
    Array.isArray(row) && row.length===4 && short(row[0]) && short(row[1]) &&
    counter(row[2]) && counter(row[3]));
}

export function lastExample(st,card){
  const key=keyFor(card);
  return st.exampleHistory?.find(r=>r[0]===key) || [key,'',0,0];
}

export function rememberExample(st,card,line,feedback=false){
  const previous=lastExample(st,card);
  if(!short(previous[0]) || !short(line))return;
  const row=previous.slice();
  row[1]=line;
  const i=feedback ? 3 : 2;
  row[i]=(row[i]+1)%1000000;
  const rows=st.exampleHistory??=[];
  const index=rows.indexOf(previous);
  if(index>=0)rows.splice(index,1);
  rows.push(row);
  if(rows.length>limit)rows.shift();
}

// Whole duration pairs preserve gender, plural and accent. Use an aligned
// segment in both languages, never a bare number (los dos amigos, dos meses).
const durations=[
  [['un año','un an'],['dos años','deux ans'],['cinco años','cinq ans'],['tres años','trois ans']],
  [['un mes','un mois'],['dos meses','deux mois'],['cinco meses','cinq mois'],['seis meses','six mois']],
  [['un día','un jour'],['dos días','deux jours'],['tres días','trois jours'],['cinco días','cinq jours']],
  [['una noche','une nuit'],['dos noches','deux nuits'],['tres noches','trois nuits'],['cuatro noches','quatre nuits']],
  [['una hora','une heure'],['dos horas','deux heures'],['tres horas','trois heures']],
  [['diez minutos','dix minutes'],['quince minutos','quinze minutes'],['veinte minutos','vingt minutes'],['cinco minutos','cinq minutes']],
];

function swapDuration(es,fr,count){
  if(!count)return;
  for(const group of durations){
    for(const [i,[spanish,french]] of group.entries()){
      if(!es.includes(spanish) || !fr.includes(french))continue;
      const next=group[(i+count)%group.length];
      const change=(text,from,to)=>{
        const pattern=new RegExp('(?<![\\p{L}-])'+from+'(?![\\p{L}-]| y medi| et demi)','gu');
        return text.match(pattern)?.length===1 ? text.replace(pattern,to) : text;
      };
      const inEs=s=>change(s,spanish,next[0]);
      const inFr=s=>change(s,french,next[1]);
      if(inEs(es)!==es && inFr(fr)!==fr)return {inEs,inFr};
    }
  }
}

// Change only supporting material. The expected answer, alternatives and
// target span must agree. Keep the authored frame and its grading key.
export function varySentence(row,count){
  if(!count || row.slots || row.alternatives || row.reply || row.support)return row;
  const change=swapDuration(row.es,row.fr,count);
  if(!change)return row;
  const {inEs,inFr}=change;
  const before=inEs(row.before),after=inEs(row.after),es=inEs(row.es);
  if(before+row.answer+after!==es)return row;
  return {...row,es,fr:inFr(row.fr),before,after};
}

export function varyRule(item,count){
  if(!item.prompt.includes('___'))return item;
  const change=swapDuration(item.prompt,item.fr,count);
  if(!change)return item;
  const {inEs,inFr}=change;
  const cue=inFr(item.cue),prompt=inEs(item.prompt);
  if(cue===item.cue || prompt.replace('___',item.answer)!==inEs(item.es))return item;
  return {...item,prompt,cue,es:inEs(item.es),fr:inFr(item.fr)};
}

export function feedbackPair(card,es,fr,count){
  // The feedback can demonstrate transfer of a construction. Never change
  // the value for flash cards teaching a number or a precise unit of time.
  const change=swapDuration(es,fr,count);
  if(change){
    const example=change.inEs(es);
    const target=card.es.startsWith('desde hace ') ? 'desde hace ' : card.es;
    if(example.toLowerCase().includes(target.toLowerCase()))return {example,translation:change.inFr(fr)};
  }
  return {example:es,translation:fr};
}
