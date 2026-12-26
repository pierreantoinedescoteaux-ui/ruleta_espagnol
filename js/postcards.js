// One campaign. Keep goals independent of wording, artwork and hit areas.
import { wordPool } from './goal-words.js';
import { album, collect, progress } from './souvenirs.js';

// A whole unit can contain side topics (even music in a café). Choose the
// intended meanings explicitly. The same key still works in every lesson.
const themes={
  cafe:{
    units:['theme-17','coffee'],
    keys:['cafe.tinto','cafe.taza','cafe.leche','cafe.azucar','cafe.cuenta','cafe.agua',
      'cafe.hielo','cafe.jugo','cafe.vaso','cafe.arepa','cafe.pan','cafe.propina',
      ['pedir','commander, demander quelque chose'],['tomar','prendre, boire']]
  },
  sport:{
    units:['run','theme-18'],
    keys:[['correr','courir'],['el gimnasio','la salle de sport'],['entrenar','s’entraîner'],
      ['las pesas','les poids'],['estirar','faire des étirements'],['trotar','trottiner'],
      ['calentar','s’échauffer'],['la distancia','la distance'],['desacelerar','ralentir'],
      ['la caminadora','le tapis de course'],['la mancuerna','l’haltère'],['la repetición','la répétition'],
      ['las sentadillas','les squats'],['las flexiones','les pompes']]
  }
};
// Use the same bilingual keys across units and exercises. A personal note
// tagged with a theme mustn't expand or shrink a challenge on another phone.
const pools=new Map();
function pool(metric){
  if(!pools.has(metric)){
    const {units,keys}=themes[metric];
    const all=wordPool({},units);
    const ordered=keys.map(k=>typeof k==='string'?k:JSON.stringify(k));
    pools.set(metric,new Map(ordered.filter(k=>all.has(k)).map(k=>[k,all.get(k)])));
  }
  return pools.get(metric);
}
function won(st,key){
  const e=st.evidence?.[key],r=st.wordReview?.[key];
  // A manual check, a displayed solution or an assisted attempt isn't a win.
  return !!(e?.firstWin || e?.recalled || e?.context>=3 || r?.choices || r?.level);
}
export function remaining(st,metric){
  return [...pool(metric)].filter(([key])=>!won(st,key)).map(([,card])=>card);
}
export function metrics(st){
  const details=Object.keys(places).reduce((sum,id)=>
    sum+Math.min(st.album?.marks[id]?.length || 0,places[id].clues.length),0);
  const data={xp:st.xp,details};
  for(const name in themes){
    let n=0;
    for(const key of pool(name).keys())if(won(st,key))n++;
    data[name]=n;
  }
  return data;
}
export function updateAlbum(st){
  const quiet=!st.album;
  const book=st.album ??= album();
  return collect(book,campaign,metrics(st),quiet);
}
export function stops(st){
  const data=metrics(st);
  return campaign.filter(r=>r.scene).map(rule=>({...rule,...progress(st.album,rule,data),
    marked:st.album.marks[rule.id],fresh:st.album.fresh.includes(rule.id)}));
}

// Clues concern visible details in the illustration. Coordinates in percent
// of the uncropped 1100 × 640 scene. More than one object can be correct.
export const places={
  pueblo:{
    title:'Mi pueblo',area:'CORDILLÈRE DES ANDES',picture:'rumbo',icon:'bus',
    note:'Dans les Andes, la chiva est un bus rural peint de couleurs vives.',
    clues:[
      ['Busca la chiva de colores.','Trouve le bus multicolore.',[57,77,17,23]],
      ['¿Dónde está el puente?','Où est le pont ?',[16,86,20,17]],
      ['Toca la bandera de Colombia.','Touche le drapeau colombien.',[42,31,8,13]]
    ]
  },
  salento:{
    title:'Salento',area:'QUINDÍO',picture:'salento',icon:'cafe',task:'Au café',unit:'mots du café',
    note:'Dans cette région du café, les jeeps chargées de sacs empruntent les chemins de montagne.',
    clues:[
      ['Busca la taza de tinto.','Trouve la tasse de café noir.',[31,45,13,17]],
      ['¿Dónde está el jeep rojo?','Où est la jeep rouge ?',[55,76,22,27]],
      ['Toca una canasta de café.','Touche un panier de café.',[42,83,10,15],[76,88,20,20]]
    ]
  },
  medellin:{
    title:'Medellín',area:'ANTIOQUIA',picture:'medellin',icon:'gym',task:'Course et salle de sport',unit:'mots de la course ou de la salle de sport',
    note:'Le Metrocable relie les quartiers à flanc de montagne au métro de la vallée.',
    clues:[
      ['¿Dónde está la corredora?','Où est la coureuse ?',[55,69,14,39]],
      ['Toca la pesa del gimnasio.','Touche l’haltère de la salle de sport.',[30,46,22,16]],
      ['Busca la cabina roja.','Trouve la cabine rouge.',[79,31,11,17]]
    ]
  },
  cartagena:{
    title:'Cartagena',area:'CÔTE CARAÏBE',picture:'cartagena',icon:'cartagena',
    note:'La Torre del Reloj marque une entrée de la vieille ville fortifiée de Cartagena.',
    clues:[
      ['Busca el velero de rayas rojas.','Trouve le voilier à rayures rouges.',[60,72,21,36]],
      ['Toca el reloj de la torre.','Touche l’horloge de la tour.',[39,52,10,15]],
      ['¿Dónde está el velero amarillo?','Où est le voilier jaune ?',[76,58,12,19]]
    ]
  },
  velitas:{
    title:'Noche de las Velitas',area:'RETOUR AU VILLAGE',picture:'velitas',icon:'salento',
    note:'Le soir du 7 décembre, des familles colombiennes allument des bougies devant leur maison.',
    clues:[
      ['Busca la luna llena.','Trouve la pleine lune.',[70,18,9,14]],
      ['Toca una vela del camino.','Touche une bougie du chemin.',[46,72,14,16],[52,89,11,22],[63,86,8,19]],
      ['¿Dónde está el río?','Où est la rivière ?',[21,73,11,18],[13,94,14,13]]
    ]
  }
};

export const detailCount=Object.values(places).reduce((sum,place)=>sum+place.clues.length,0);
export const campaign=[
  {id:'pueblo',scene:true},
  {id:'mariposa',metric:'xp',target:5},
  {id:'salento',scene:true,metric:'cafe',target:3},
  {id:'medellin',scene:true,metric:'sport',target:5},
  {id:'cartagena',scene:true,metric:'xp',target:200},
  {id:'velitas',scene:true,requires:['pueblo','salento','medellin','cartagena']},
  {id:'luciernagas',metric:'details',target:detailCount}
];
