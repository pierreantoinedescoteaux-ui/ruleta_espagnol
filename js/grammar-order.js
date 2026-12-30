// Grammar shares the vocabulary and verb path. The first ID is a nearby
// stop, never a prerequisite. Reuse this order for standalone suggestions.
import { lessons } from './rule-data.js';

const anchors=[
  // Premiers pas
  ['theme-26','questions','articles'],
  ['-ir|pres','negation'],
  ['estar|pres','estar'],
  // Au quotidien
  ['theme-28','possessifs'],
  ['theme-13','accords'],
  ['theme-4','reflexifs'],
  ['feel','gustar'],
  ['theme-30','expressions'],
  // En ville
  ['ir|pres','lieux','futur'],
  ['theme-15','para'],
  ['theme-12','objets'],
  ['theme-14','impersonnel'],
  // En mouvement
  ['theme-19','regime'],
  ['collection-mouvement','temps'],
  ['run','comparer'],
  ['theme-20','llevar'],
  // Récits
  ['ir|pret','auxiliaires'],
  ['theme-5','liens'],
  ['theme-2','idad'],
  // Projets
  ['theme-8','cion'],
  ['theme-10','mente']
];

// Unlisted lessons join both the map and standalone suggestions. Choose
// an existing anchor explicitly only when a dependency calls for it.
export function placeGrammar(all){
  const groups=new Map(anchors.map(([id,...ids])=>[id,ids]));
  const placed=new Set(anchors.flatMap(([, ...ids])=>ids));
  const byId=new Map(all.map(l=>[l.id,l]));
  if(byId.size!==all.length)throw Error('Duplicate grammar lesson');
  for(const lesson of all){
    if(placed.has(lesson.id))continue;
    const anchor=lesson.anchor || (lesson.type==='bridge'?'theme-8':
      lesson.cefr==='A1'?'theme-26':lesson.cefr==='B1'?'theme-5':'theme-30');
    if(!groups.has(anchor))throw Error('Unknown grammar anchor '+anchor);
    groups.get(anchor).push(lesson.id);
  }
  const after=[...groups].map(([id,ids])=>[id,...ids.filter(k=>byId.has(k))]);
  return {after,path:after.flatMap(([, ...ids])=>ids.map(id=>byId.get(id)))};
}
export const {after:grammarAfter,path:grammarPath}=placeGrammar(lessons);

const fold=text=>text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
const label=text=>text.replace(/\b(?:vs|versus|ou)\b/g,' ').replace(/ +/g,' ').trim();
const terms=l=>[l.title,l.short,...l.aliases,l.model.es,l.model.fr,l.summary].filter(Boolean);
export function ruleMatches(l,query,section=''){
  const words=fold([...terms(l),section].join(' '));
  return label(fold(query)).split(' ').every(w=>words.includes(w));
}

// Resolve an explicit practice mode only when the target is unambiguous.
// Leave topic dialogues, verb drills and ordinary dictionary queries alone.
export function grammarShortcut(text){
  if(['prepositions','determinants','articles','grammaire en phrase','articles et prepositions','determinants et prepositions'].includes(text))
    return {kind:'rules',mode:'library',title:'Grammaire en phrase',subtitle:'Déterminants, prépositions et autres usages'};
  const match=text.match(/^(quiz|qcm|de memoire|rappel|dialogue|en situation|pratiquer) (.+)$/);
  const [,request,raw]=match || [null,null,text];
  const question=/^(?:comment )?poser (?:une question|des questions)$/.test(raw);
  const query=question?'questions':label(raw);
  if(!query || (!match && !question && !/\b(?:vs|versus)\b/.test(raw)))return;
  const mode=['quiz','qcm'].includes(request)?'guided':['de memoire','rappel'].includes(request)?'recall':
    request==='pratiquer'?'auto':'exchange';
  const exact=grammarPath.filter(l=>terms(l).some(t=>label(fold(t))===query));
  const targets=exact.length?exact:grammarPath.filter(l=>query.length>=4 && ruleMatches(l,query));
  if(targets.length!==1)return;
  const [l]=targets;
  if(!match)return {kind:'rules',lesson:l.id,title:l.title,subtitle:'Grammaire · voir la règle'};
  if(mode==='exchange' && l.type!=='usage' && l.id!=='para')return;
  return {kind:'rules',lesson:l.id,mode,title:l.title,
    subtitle:{auto:'Pratiquer',guided:'Quiz guidé',recall:'De mémoire',exchange:'En situation'}[mode]};
}
