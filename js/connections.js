import { classify } from './meaning-map.js';
import { batches } from './learning-batches.js';
import { topics, uniqueCards } from './catalog.js';
import { metadata, facets, batchPaths } from './taxonomy.js';
import { keyFor } from './stars.js';
import { genderFor } from './word-hints.js';
import { supplemental } from './rule-words.js';
import { sentenceTerms } from './sentence-terms.js';

export const scenes={15:'bus',16:'salsa',17:'cafe',18:'gym'};
export const sources=topics.map((group,i)=>({
  group,id:group.pack || 'theme-'+i,keys:new Set(group.items.map(keyFor))
}));
export const owners=new Map();
for(const facet of facets){
  const keys=facet.items.map(keyFor);
  const owner=sources.filter(s=>keys.every(k=>s.keys.has(k)))
    .sort((a,b)=>a.keys.size-b.keys.size)[0];
  if(owner) owners.set(facet,owner);
}

export const paths=new Map([['Animaux',['Nature','Animaux']],['Paysages',['Nature','Paysages']]]);
for(const [family,parent,subs] of [
  ['Nature','Animaux',['Oiseaux','Mammifères','Insectes']],
  ['Sport et santé','Parties du corps',['Haut du corps','Jambes et pieds']],
  ['Repas et boissons','Alimentation',['Boissons','Cuisine','Ingrédients','Menu','À table']],
])for(const sub of subs)paths.set(sub,[family,parent,sub]);

for(const path of batchPaths)paths.set(path.at(-1),path);

// Keep navigation, authored memberships and word senses independent.
// A related group is an invitation to explore, never a level requirement.
const groups=new Map(sources.map(({group,id})=>[id,group]));
const category=new Map(facets.filter(f=>f.field==='category' || f.field==='family').map(f=>[f.title,'facet-'+f.id]));
for(const f of facets)groups.set('facet-'+f.id,f);
category.set('Parties du corps','theme-19');
category.set('Animaux','theme-21');
const categoryName=new Map([...category].map(([name,id])=>[id,name]));
const venues=new Map(Object.entries(scenes).map(([i,slug])=>[slug,'theme-'+i]));
const references={
  run:['Parties du corps','Couleurs'],
  'theme-18':['Parties du corps','Durées'],
  'theme-56':['Métiers et travail'],
  feel:['Besoins et envies','Famille et amis'],
  coffee:['Boissons','Paiement'],
  'theme-17':['Repas entre amis','Prix en pesos'],
  'theme-15':['Repères en ville','Prix en pesos'],
  'theme-16':['Musique','Invitations'],
};
const contexts=new Set(['run','feel','coffee',...[4,14,15,16,17,18,28,29,30].map(i=>'theme-'+i)]);
const related=[
  ['run','theme-18'],['run','theme-29'],
  ['coffee','theme-17'],['coffee','theme-30'],['feel','theme-30'],
  ['theme-16','theme-30'],['theme-14','theme-17'],['theme-15','theme-29']
];
for(const b of batches)if(b.context){
  contexts.add(b.unit);
  references[b.unit]=[...new Set([...(references[b.unit] || []),...b.categories])];
  for(const other of b.related)related.push([b.unit,other]);
}
const byTag=new Map([...contexts].map(id=>[groups.get(id).title,id]));
for(const [name,slug] of Object.entries({Gym:'gym',Café:'cafe',Transports:'bus',Danse:'salsa'}))
  byTag.set(name,venues.get(slug));

// The graph describes subjects, never the eligibility of a word. Store one
// pair per association. Only the explicit paths below support roll-up.
const graph=new Map();
function connect(a,kind,b,reverse=kind){
  for(const [from,field,to] of [[a,kind,b],[b,reverse,a]]){
    if(!graph.has(from))graph.set(from,{});
    (graph.get(from)[field]??=new Set()).add(to);
  }
}
function addPath(path){
  for(let i=1;i<path.length;i++)connect(path[i],'parents',path[i-1],'children');
}
for(const path of paths.values())addPath(path);
for(const [a,b] of related)connect(a,'contexts',b);
const books=id=>references[id] || groups.get(id)?.relatedCategories || [];
for(const id of contexts)for(const name of books(id))connect(id,'categories',name,'contexts');
for(const [a,b] of [
  ['Parties du corps','Musculation'],['Animaux','Observer la faune'],
  ['Oiseaux','Observer la faune'],['Boissons','Ingrédients'],['Musique','Danse']
])connect(a,'categories',b);

export function categoryLinks(name){
  const node=contexts.has(name) ? undefined : graph.get(name);
  return {parents:[...node?.parents || []],children:[...node?.children || []],
    categories:[...node?.categories || []],contexts:[...node?.contexts || []]};
}
// The offline audit and the topic home read the same links. Return
// copies so a report or book can sort them without mutating the graph.
export function topicGraph(){
  const names=new Set([...graph.keys()].filter(key=>!contexts.has(key)));
  return {
    categories:[...names].sort().map(name=>({name,...categoryLinks(name)})),
    contexts:[...contexts].map(id=>({id,title:groups.get(id).title,...contextLinks(id)})),
  };
}
export function contextLinks(id){
  const node=contexts.has(id) ? graph.get(id) : undefined;
  return {categories:[...node?.categories || []],contexts:[...node?.contexts || []]};
}

// These secondary paths apply to one sense, never to a headword or an
// entire related category. They do not edit a book or its level requirements.
const size=['Descriptions','Taille et difficulté'];
const additional=new Map([
  ['cafe.leche',paths.get('Boissons')],
  [keyFor({es:'el café',fr:'le café'}),paths.get('Boissons')]
]);
// Agreement of the actual Spanish form. Leave unknown features absent.
// A suitable place to meet is a narrower role than any location. Keep
// French and Spanish articles on the sense to inflect each independently.
const meetingOrder=[];
const meetingPath=['Lieux','Repères en ville','Points de rendez-vous'];
for(const [es,fr] of [['el estadio','le stade'],['el puente','le pont'],['la fuente','la fontaine'],
    ['la iglesia','l’église'],['el parque','le parc']]){
  const id=keyFor({es,fr});
  additional.set(id,meetingPath);
  meetingOrder.push(id);
}
const forms=new Map();
for(const [es,fr,number,genders,extra] of [
  ['grande','grand','singular','mf',size],['pequeño','petit','singular','m',size],
  ['difícil','difficile','singular','mf',size],['largo','long','singular','m'],
  ['fácil','facile (singulier)','singular','mf'],
  ['grandes','grands ou grandes (taille, pluriel)','plural','mf'],
  ['leve','léger','singular','mf'],['intenso','intense','singular','m']
]){
  const id=keyFor({es,fr});
  forms.set(id,{number,genders});
  if(extra)additional.set(id,extra);
}

const senses=new Map(), pools=new Map(), concepts=new Map();
// Cross-topic concept lookup is independent of lesson and level membership.
export const conceptCards=key=>[...(concepts.get(key) || [])];
const tagContexts=tags=>new Set(tags.map(tag=>byTag.get(tag)).filter(Boolean));
function index(card,catalog){
  const id=keyFor(card),{family,category:leaf,pos,tags}=metadata(card);
  if(senses.has(id))return; // A supplemental entry cannot replace the catalog.
  const routes=[paths.get(leaf) || [family,leaf]];
  if(additional.has(id))routes.push(additional.get(id));
  const direct=tagContexts(tags);
  for(const source of sources)if(contexts.has(source.id) && source.keys.has(id))direct.add(source.id);
  const article=pos==='Nom' ? /^(el|la|los|las|un|una|unos|unas) /.exec(card.es)?.[1] : undefined;
  const form=pos==='Adjectif' ? forms.get(id) : undefined;
  const number=article ? (article.endsWith('s')?'plural':'singular') : form?.number;
  const genders=article ? genderFor(card) : form?.genders;
  const sense=Object.freeze({id,pos,...(catalog && classify(card,pos)),paths:Object.freeze(routes.map(path=>Object.freeze([...path]))),
    contexts:Object.freeze([...direct]),article,number,genders:Object.freeze([...(genders || '')])});
  senses.set(id,{es:card.es,fr:card.fr,sense});
  for(const path of routes)addPath(path);
  if(!catalog)return;
  if(sense.concept){
    if(!concepts.has(sense.concept))concepts.set(sense.concept,[]);
    concepts.get(sense.concept).push(card);
  }
  // A label such as Équipement has two family parents. Index the actual
  // paths of this sense only, without walking every parent of that label.
  for(const name of new Set(routes.flat())){
    if(!pools.has(name))pools.set(name,new Map());
    const classes=pools.get(name);
    if(!classes.has(pos))classes.set(pos,[]);
    classes.get(pos).push(card);
  }
}
for(const card of uniqueCards)index(card,true);
for(const card of sentenceTerms)index(card,false);
for(const card of supplemental)index(card,false);

// Make encounter-only nouns available to reviewed slots without adding
// them to every unit, or changing an existing learner's vocabulary tiers.
export const meetingPlaces=()=>slotTerms({category:'Points de rendez-vous',pos:'Nom',singular:true},
  [...sentenceTerms,...uniqueCards]).sort((a,b)=>meetingOrder.indexOf(keyFor(a))-meetingOrder.indexOf(keyFor(b)));

export function senseFor(card){
  const row=card && senses.get(keyFor(card));
  if(row && row.es===card.es && row.fr===card.fr &&
     (card.pos===undefined || row.sense.pos===card.pos))return row.sense;
}

export function contextsFor(card){
  // A private tag can narrow an optional book detour. Never index it.
  if(card?.id?.startsWith('mine-'))return card.tags ? [...tagContexts(metadata(card).tags)] : [];
  return [...(senseFor(card)?.contexts || [])];
}

export function subjectLinks(source){
  const links={contexts:[],categories:[],children:[],parents:[]};
  if(source.reviewOnly || source.id?.startsWith('mine:'))return links;
  const id=venues.get(source.slug) || source.pack || (source.field && !source.id?.startsWith('facet-')?'facet-'+source.id:source.id)
    || sources.find(s=>s.group===source)?.id;
  const here=groups.get(id);
  if(!here)return links;
  const root=owners.get(here)?.id || id;
  function add(kind,to,title){
    const target=groups.get(to);
    if(!target || target===here || links[kind].some(l=>l.id===to))return;
    links[kind].push({id:to,title:title||target.title,target});
  }
  const node=contexts.has(id) ? contextLinks(id) : categoryLinks(categoryName.get(id));
  // Narrow views keep the owner's book shortcuts. They do not inherit its
  // semantic edges. Some abstract parents have no navigable group.
  if(root!==id || !contexts.has(id))for(const name of books(root))add('categories',category.get(name),name);
  for(const name of node.categories)add('categories',category.get(name),name);
  for(const key of node.contexts)add('contexts',key);
  // A multi-family facet is a mixed list. Neither family owns it in full.
  if(node.parents?.length===1)add('parents',category.get(node.parents[0]));
  for(const name of node.children || []){
    if(categoryLinks(name).parents.length===1)add('children',category.get(name));
  }
  return links;
}

// A missing requirement never acts as a wildcard. Omit context for a
// general descriptor. The existing singular flag still requires el/la.
const fields=new Set(['pos','category','context','singular','article','number','gender','concept','field']);
export function slotTerms(query,cards=uniqueCards){
  if(!query?.category || !query.pos || !Array.isArray(cards))return [];
  if(Object.keys(query).some(key=>!fields.has(key)))return [];
  const {pos,category,context,singular,article,number,gender}=query;
  const pool=cards===uniqueCards ? pools.get(category)?.get(pos) || [] : cards;
  const seen=new Set();
  return pool.filter(card=>{
    const sense=senseFor(card);
    if(!sense || seen.has(sense.id) || sense.pos!==pos || !sense.paths.some(path=>path.includes(category)))return false;
    for(const k of ['field','concept'])if(k in query && (!query[k] || sense[k]!==query[k]))return false;
    if('context' in query && !sense.contexts.includes(context))return false;
    if('singular' in query && singular!==false && (singular!==true || !['el','la'].includes(sense.article)))return false;
    if('article' in query && (!article || sense.article!==article))return false;
    if('number' in query && (!number || sense.number!==number))return false;
    if('gender' in query && !sense.genders.includes(gender))return false;
    seen.add(sense.id);
    return true;
  });
}
