import {assess,norm} from './check.mjs';

// Fixed miniature course. A day change is a simulation, never a due-date claim.
const path=[
  {title:'Poser ou enfiler ?',rule:'Pour enfiler un vêtement, garde le pronom. Il change avec la personne et peut se placer à deux endroits.',examples:[
    ['Yo → me · Tú → te · Nosotros → nos','Je, tu, nous. En espagnol, tu peux omettre le sujet.'],
    ['Voy a poner la chaqueta en la silla.','Je vais poser la veste sur la chaise.'],
    ['Me voy a poner la chaqueta.','Je vais mettre la veste.'],
    ['Voy a ponerme la chaqueta.','Même idée. Le pronom se colle à l’infinitif.']
  ]},
  'gap:p5','gap:p4','full:p3','reply:p1',
  {title:'Qu’est-ce qui plaît ?',rule:'Ce qui plaît commande l’accord. Pour un événement terminé, change aussi le temps.',examples:[
    ['Me gusta el juego.','J’aime le jeu.'],['Me gustan los juegos.','J’aime les jeux.'],
    ['Me gustó el juego.','Le jeu m’a plu.'],['Me gustaron los juegos.','Les jeux m’ont plu.']
  ]},
  'gap:g2','gap:g4','gap:g1','gap:g3',
  'full:c5','reply:c1',
  {title:'Depuis combien de temps ?',rule:'Pour une activité qui continue, utilise le présent avec desde hace et une durée.',examples:[
    ['Bailo desde hace un mes.','Je danse depuis un mois.'],
    ['Bailé hace un mes.','J’ai dansé il y a un mois.']
  ]},
  'reply:d1','full:d2','full:d7'
];
export const start=()=>({position:0,focus:0,mode:'guide',drafts:{},seen:[],log:[],aided:{},done:{}});
export function current(s,bank) {
  if(s.mode==='focus'){
    const available=bank.past.filter(t=>!s.seen.includes(norm(t.models[0])));
    if(!available.length)return {kind:'empty'};
    if(s.focus&&s.focus%2===0&&s.boundary!==s.focus)return {kind:'round'};
    return {kind:'full',task:available[0],day:1};
  }
  const step=path[s.position],day=s.position<10?1:s.position<15?4:8;
  if(!step)return {kind:'end'};
  if(typeof step==='object')return {kind:'teach',...step,day};
  const [kind,id]=step.split(':');
  return {kind,task:bank.course[id],day};
}

export function submit(s,bank,value) {
  const {kind,task:t,day}=current(s,bank);
  if(!t||!value.trim()||s.done[t.id])return;
  const support=!!s.aided[t.id];
  let result;
  if(kind==='gap'){
    const correct=norm(value)===norm(t.contrast.answer);
    result={message:'?',grammar:'?',target:correct?'y':'n',independent:false,
      next:correct?'passer au contraste suivant':'comparer les formes'};
  }else result=assess(t,value,support);
  const event={attempt:s.mode+'-'+t.id,day,context:t.context,exercise:kind,
    skill:kind==='gap'&&t.skill==='reflexive'?'reflexive:person':t.skill,
    help:support,...result};
  s.log.push(event);
  s.done[t.id]=event;
  return event;
}

export function advance(s,bank) {
  const {kind,task}=current(s,bank);
  if(task&&!s.done[task.id])return;
  if(kind==='round'){s.boundary=s.focus;return}
  if(kind==='empty'){s.mode='guide';return}
  if(kind==='end')return;
  if(task)delete s.drafts[task.id];
  if(s.mode==='focus'){s.seen.push(norm(task.models[0]));s.focus++}
  else s.position++;
}
