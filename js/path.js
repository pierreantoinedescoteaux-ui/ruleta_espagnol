import { observeGrammar } from './grammar-memory.js';
// Curated frames. Each pair of columns can be recombined without changing
// the other column's agreement, intent or French meaning.
import { uniqueCards } from './catalog.js';
import { checkWord, recordWord } from './review.js';
import { countPractice } from './store.js';

import { observeSentence } from './sentence-memory.js';
import { keyFor } from './stars.js';
import { locations } from './free-engine.js';

const capitalize=s=>s[0].toUpperCase()+s.slice(1);
export const stops=[
  {id:'meet',forms:[['llamar',0],['ser',0]],title:'Se présenter',short:'Dire son nom',topic:'theme-30',
    prompt:['¡Hola! ¿Cómo te llamas? ¿De dónde eres?', 'Salut ! Comment tu t’appelles ? Tu viens d’où ?'],
    left:['Dani','Ana','Luis'],right:[['Montreal','Montréal'],['Cali','Cali'],['Medellín','Medellín']],
    variants:(name,[city])=>['soy de ','vengo de '].flatMap(origin=>[
      'Me llamo '+name+' y '+origin+city+'.',
      'Yo me llamo '+name+' y '+origin+city+'.',
      capitalize(origin)+city+' y me llamo '+name+'.'
    ]),
    build:(name,[city,fr])=>[['Me llamo',name,'y soy de',city],
      'Je m’appelle '+name+' et je viens de '+fr+'.',['me llamo']]},
  {id:'invite',forms:[['querer',1]],title:'Inviter à courir',short:'Inviter',topic:'run',
    prompt:['¿Qué plan propones?', 'Tu proposes quoi ?'],
    left:['por el parque','por el barrio','por la orilla del río'],right:['el viernes','el sábado','después del trabajo'],
    variants:(place,day)=>locations(place).flatMap(where=>
      ['quieres correr','quieres ir a correr','quieres salir a correr','tú quieres correr'].flatMap(invite=>[
        '¿'+capitalize(invite)+' '+where+' '+day+'?',
        '¿'+capitalize(invite)+' '+day+' '+where+'?',
        capitalize(day)+', ¿'+invite+' '+where+'?'
      ])),
    build:(place,day,fr)=>[['¿Quieres','correr',place,day+'?'],
      'Tu veux courir '+fr(place)+' '+fr(day)+' ?',['correr',place,day]]},
  {id:'time',forms:[['ver',3]],title:'Fixer le rendez-vous',short:'Se retrouver',topic:'theme-26',
    prompt:['¡De una! ¿A qué hora y dónde nos vemos?', 'Ça marche ! À quelle heure et où on se retrouve ?'],
    left:['a la una','a las ocho y cuarto','a las cuatro y media'],right:['frente al estadio','cerca del puente','al lado de la fuente'],
    variants:(time,place)=>locations(place).flatMap(where=>
      ['nos vemos','nos encontramos'].flatMap(meet=>[
        capitalize(meet)+' '+time+' '+where+'.',
        capitalize(meet)+' '+where+' '+time+'.',
        capitalize(time)+' '+meet+' '+where+'.',
        capitalize(where)+' '+meet+' '+time+'.'
      ])),
    build:(time,place,fr)=>[['Nos vemos',time,place],
      'On se retrouve '+fr(time)+' '+fr(place)+'.',[time,place]]},
  {id:'cafe',forms:[['pedir',0]],title:'Commander au café',short:'Commander',topic:'coffee',
    prompt:['¿Qué me recomiendas aquí?', 'Tu me conseilles quoi ici ?'],
    left:['un café con leche','un chocolate caliente','un jugo de maracuyá'],right:['una galleta','un pan de queso','un cruasán'],
    variants:(drink,food)=>['¿Te pido ','¿Quieres que te pida '].flatMap(order=>[
      order+drink+' y '+food+'?',order+food+' y '+drink+'?'
    ]),
    build:(drink,food,fr)=>[['¿Te pido',drink,'y',food+'?'],
      'Je te commande '+fr(drink)+' et '+fr(food)+' ?',[drink,food]]}
];
const cards=new Map(uniqueCards.map(c=>[c.es,c]));
// A grammar or free-mode detour never replaces the guided route. Each
// stop retains its own first unanswered exercise, even when taken out of order.
export function progressAt(st,pos){
  const row=st.settings.caliRoute?.steps?.[stops[pos].id];
  return {turn:[1,2].includes(row?.turn)?row.turn:0,cycle:[1,2].includes(row?.cycle)?row.cycle:0,
    done:row?.done===true,solo:row?.solo===true,helped:row?.helped===true};
}
export function pathState(st){
  const pos=Math.max(0,stops.findIndex(s=>s.id===st.settings.caliRoute?.id));
  const steps=stops.map((_,i)=>progressAt(st,i));
  return {pos,steps,...steps[pos]};
}

function writePath(st,pos,steps){
  st.settings.caliRoute={id:stops[pos].id,steps:Object.fromEntries(stops.map((s,i)=>[s.id,steps[i]]))};
}

// Save the attempted stop, never the reply. Seeing help or a correction
// still counts as assistance if the learner leaves before trying again.
export function rememberPathAttempt(st,pos,helped=false){
  const {steps}=pathState(st);
  if(st.settings.caliRoute?.id===stops[pos].id && (!helped || steps[pos].helped))return false;
  steps[pos].helped ||= helped;
  writePath(st,pos,steps);
  return true;
}

export function pathTask(pos,turn,cycle=0){
  const stop=stops[pos];
  // The third sentence uses familiar chunks in a combination never shown.
  const left=stop.left[(cycle+(turn===1?1:0))%stop.left.length];
  const right=stop.right[(cycle+(turn?1:0))%stop.right.length];
  const [bits,fr,keys]=stop.build(left,right,key=>cards.get(key).fr);
  const es=bits.join(' ')+(bits.at(-1).endsWith('?')?'':'.');
  const forms=stop.forms.map(([inf,person])=>({inf,person,tense:'pres'}));
  const alternatives=stop.variants(left,right).filter(line=>line!==es);
  return {bits,es,fr,forms,cards:keys.map(k=>cards.get(k)),stop,alternatives};
}

export function pathSolution(task,text,spoken=false){
  return [task.es,...(task.alternatives || [])].find(es=>{
    const grade=checkWord(text,{es});
    return grade==='exact' || (spoken && grade==='accent');
  });
}
export function pathMatch(task,text,spoken=false){
  return !!pathSolution(task,text,spoken);
}

export function advancePath(st,pos,turn,cycle,solo,solution){
  const {steps}=pathState(st);
  const task=pathTask(pos,turn,cycle);
  const row=steps[pos];
  solo=solo && !row.helped;
  // An acceptable paraphrase can omit a study item. Never award the
  // original card for saying a different expression, e.g. en el parque.
  const line=solution || task.es;
  const tokens=s=>' '+s.normalize().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' ';
  const accepted=tokens(line);
  const targets=[...new Map(task.cards.filter(c=>accepted.includes(tokens(c.es))).map(c=>[keyFor(c),c])).values()];
  countPractice(st);
  if(solo && solution)observeGrammar(st,line,solution);
  observeSentence(st,line,{kind:solo?'context':'guided',targets});
  // The sentence already counted each target once. Only schedule it here.
  if(solo)for(const card of targets)recordWord(st,card,'recalled',Date.now(),null);
  row.helped=false;
  row.solo ||= solo;
  row.turn=(turn+1)%3;
  if(turn===2){
    row.done=true;
    row.cycle=(cycle+1)%3;
  }
  const complete=steps.every(s=>s.done);
  let next=pos;
  if(turn===2){
    const order=stops.map((_,i)=>(pos+1+i)%stops.length);
    next=order.find(i=>steps[i].turn || !steps[i].done) ?? order.find(i=>!steps[i].solo) ?? order[0];
  }
  const xp=solo?5:2;
  st.xp+=xp;
  writePath(st,next,steps);
  return {next,xp,solo,complete,count:steps.filter(s=>s.solo).length};
}

// Offer a bridge only after independent practice in the corresponding topic.
// A personal list, an outstanding repair or a filtered session retains its own scope.
export function pathNudge(st,pack,gate,mode){
  if(pack.reviewOnly || pack.practiceItems || gate.repairs.size || gate.right<4 ||
      gate.right/gate.n<.8 || !['mix','words','recall','gap'].includes(mode))return;
  const index=stops.findIndex(s=>s.topic===pack.id);
  if(index>=0 && !progressAt(st,index).solo)return {index,title:stops[index].title};
}
