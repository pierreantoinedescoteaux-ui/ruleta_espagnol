// Cosmetic progress is a projection of saved XP. Replaying a save, resuming
// an answer or changing the paint can never award or consume anything.
export const route=[
  {id:'cartagena',city:'Cartagena',gift:'drum',es:'el tambor',fr:'le tambour',
    detail:'Sur la côte caraïbe, plusieurs tambours se répondent dans la cumbia.',
    evening:'¿Oyes los tambores en la plaza?',translation:'Tu entends les tambours sur la place ?'},
  {id:'medellin',city:'Medellín',gift:'flowers',es:'las flores',fr:'les fleurs',
    detail:'À la Feria de las Flores, les silleteros portent de grands tableaux de fleurs sur le dos.',
    evening:'¡Qué lindas se ven las flores!',translation:'Comme elles sont belles, les fleurs !'},
  {id:'salento',city:'Salento',gift:'coffee',es:'el tinto',fr:'le café noir',
    detail:'En Colombie, on commande un tinto pour boire un petit café noir. À Salento, les caféiers poussent sur les flancs des montagnes.',
    evening:'¿Nos tomamos un tinto?',translation:'On prend un petit café ?'},
  {id:'cali',city:'Cali',gift:'maracas',es:'las maracas',fr:'les maracas',
    detail:'Dans la salsa qu’on danse à Cali, écoute le petit grésillement des maracas derrière les cuivres.',
    evening:'¡Sigue el ritmo de las maracas!',translation:'Suis le rythme des maracas !'},
  {id:'bogota',city:'Bogotá',gift:'guitar',es:'la guitarra',fr:'la guitare',
    detail:'Dans les Andes colombiennes, la guitare accompagne souvent le tiple, un petit cousin à douze cordes.',
    evening:'¿Quién toca la guitarra?',translation:'Qui joue de la guitare ?'},
  {id:'leticia',city:'Leticia',gift:'macaw',es:'la guacamaya',fr:'l’ara',
    detail:'Leticia est au bord de l’Amazone. Les aras utilisent leur puissant bec recourbé pour ouvrir les noix.',
    evening:'La guacamaya vuelve a su nido.',translation:'L’ara retourne dans son nid.'}
];
export const paints=[
  {id:'mango',label:'Mangue',color:'#ffb514',xp:0},
  {id:'laguna',label:'Lagon',color:'#00c0ba',xp:50},
  {id:'pitaya',label:'Pitaya',color:'#fc4688',xp:200}
];
const first=15, step=40;
export const distanceTo=stop=>first+stop*step;
export function travel(xp,origin){
  const distance=xp-origin;
  const arrivals=distance<first?0:1+Math.floor((distance-first)/step);
  const lap=Math.floor(arrivals/route.length);
  const remaining=distanceTo(arrivals)-distance;
  const index=arrivals%route.length;
  return {arrivals,lap,index,remaining,distance,next:route[index],
    fraction:1-remaining/(arrivals?step:first),night:lap%2===1};
}
export function restoreTour(data,points){
  const xp=Number.isSafeInteger(points)&&points>=0?points:0;
  const origin=Number.isSafeInteger(data?.origin)&&data.origin>=0&&data.origin<=xp?data.origin:xp;
  const {arrivals}=travel(xp,origin);
  return {origin,paint:paints.find(p=>p.id===data?.paint&&p.xp<=xp)?.id || paints[0].id,
    pin:route.slice(0,arrivals).find(place=>place.id===data?.pin)?.id || '',
    read:Number.isSafeInteger(data?.read)&&data.read>=0?Math.min(data.read,arrivals):0,
    quiet:data?.optIn!==true || data.quiet===true, ...(data?.optIn===true ? {optIn:true} : {})};
}
export function trip(st){
  const {origin,paint,pin,read,quiet}=st.tour;
  const run=travel(st.xp,origin);
  const latest=route[(run.arrivals-1)%route.length];
  return {...run,paint,quiet,latest,cargo:route.find(place=>place.id===pin)||latest,
    discovery:run.arrivals>read};
}
