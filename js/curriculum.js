// Suggestions for building a course. These functions never read learner scores.
import { frequencyRank } from './frequency.js';
import { keyFor } from './stars.js';

// Optional CEFR evidence applies to a particular meaning. Subtitle frequency
// only estimates familiarity with a spelling. Unknown frequencies are neutral.
const complexity={A1:0,A2:30,B1:60,B2:70,C1:80,C2:90};
export function cardScore(card){
  const rank=frequencyRank(card);
  const frequency=rank===null?15:rank<=1000?0:rank<=5000?10:25;
  const words=card.es.trim().replace(/^(?:el|la|los|las|un|una|unos|unas)\s+/i,'').split(/\s+/).length;
  const level=card.cefr || card.band;
  const prior=Object.hasOwn(complexity,level)?complexity[level]:15;
  return prior+frequency+Math.min(24,8*(words-1));
}

// Preserve the reviewed prefix of each append-only list from 1.75, including
// dialogue pools. Never extend this snapshot when importing more material.
const reviewed={
  'theme-0':33,'theme-1':10,'theme-2':9,'theme-3':9,'theme-4':37,'theme-5':10,
  'theme-6':7,'theme-7':88,'theme-8':12,'theme-9':10,'theme-10':10,'theme-11':10,
  'theme-12':24,'theme-13':10,'theme-14':20,'theme-15':47,'theme-16':33,'theme-17':20,
  'theme-18':25,'theme-19':41,'theme-20':20,'theme-21':54,'run':59,'feel':46,
  'coffee':39,'theme-25':13,'theme-26':34,'theme-27':47,'theme-28':119,'theme-29':20,
  'theme-30':20,'theme-31':20,'theme-32':42,'theme-33':26,'theme-34':49,'theme-35':40,
  'theme-36':88,'theme-37':56,'theme-38':80,'theme-39':83,'theme-40':51,'theme-41':49,
  'theme-42':51,'theme-43':48,'theme-44':99,'theme-45':73,'theme-46':83,'theme-47':78,
  'theme-48':48,'theme-49':49,'theme-50':43,'theme-51':61,'theme-52':62,'theme-53':57,
  'theme-54':71,'theme-55':51,'theme-56':55,'theme-57':38,'theme-58':66,'theme-59':54,
  'theme-60':29,'theme-61':30,'theme-62':30,'collection-plein-air':10,'collection-mouvement':14,
};

export function syllabus(pack,lead,sizes){
  const byName=new Map(pack.items.map(c=>[c.es,c]));
  const first=lead.map(es=>byName.get(es)).filter(Boolean);
  const seen=new Set();
  const unique=items=>items.filter(card=>{
    const key=keyFor(card);
    if(seen.has(key))return false;
    seen.add(key);
    return true;
  });
  const fixed=unique(first);
  // A facet, private filter or ad hoc practice set borrows a topic's
  // dialogue roles. Re-ranking its small pool can remove the only replies.
  const unit=/^theme-\d+$|^collection-/.test(pack.id) || pack.frames || Object.hasOwn(reviewed,pack.id);
  if(!unit)return [...fixed,...unique(pack.items)].map(keyFor);
  const n=Object.hasOwn(reviewed,pack.id)?reviewed[pack.id]:0;
  const previous=unique(pack.items.slice(0,n));
  const additions=unique(pack.items.slice(n));
  if(!additions.length)return [...fixed,...previous].map(keyFor);

  // Keep each old tier ahead of new cards of comparable difficulty.
  // Authored starters always come first, including for new dialogue roles.
  const [a,b]=sizes(fixed.length+previous.length);
  const ordered=previous.map((card,i)=>({card,score:i+fixed.length<a?0:i+fixed.length<b?30:50}));
  for(const card of additions)ordered.push({card,score:cardScore(card)});
  ordered.sort((a,b)=>a.score-b.score);
  return [...fixed,...ordered.map(r=>r.card)].map(keyFor);
}

// Prefer specific subjects over broad families. A new domain can still be
// placed from its level and sample of cards, even without a human adjustment.
const domains=new Map([
  ['Conversation',0],['Origines et langues',0],['Clarifications',0],
  ['Vie quotidienne',1],['Soins quotidiens',1],['Ciel et météo',1],
  ['Repas et boissons',2],['Achats et services',2],['Voyage',2],['Lieux et impressions',2],
  ['Nature',3],['Sport et santé',3],['Sports et jeux',3],
  ['Vie sociale',4],['Le fil du récit',4],['Nuances et avis',4],
  ['Projets en équipe',5],['Métiers et travail',5],['Connexion et dépannage',5]
]);
export function topicScore({path=[],items=[],context=false,cefr,count=items.length}){
  const chapter=path.slice().reverse().map(name=>domains.get(name)).find(n=>n!==undefined);
  const sample=items.slice(0,20);
  const load=sample.length?Math.round(sample.reduce((sum,c)=>sum+cardScore(c),0)/sample.length):30;
  const band=cefr==='A1'?0:cefr==='A2'?2:cefr==='B1'?4:['B2','C1','C2'].includes(cefr)?5:null;
  const city=Math.max(chapter ?? band ?? (load<25?1:load<45?2:3),band??0);
  // Within a chapter, put more involved topics and conversations later.
  return city*100+40+Math.min(54,Math.round(load/2)+Math.min(15,Math.floor(count/5))+(context?8:0));
}
