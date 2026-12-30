import { grammarWeights } from './grammar-evidence.js';
import { hasGrammarFocus } from './grammar-memory.js';
// Project an existing topic onto one book, a practice bookmark and a catalogue
// of actual playable conversations. The book never changes membership or scores.
import { keyFor } from './stars.js';
import { metadata } from './taxonomy.js';
import { wordStrength, needsIntro, needsMeaning } from './review.js';
import { sentenceCards, contextWeights } from './sentence-memory.js';
import { createExchange } from './exchange.js';
import { socialExchange, socialRoles } from './social.js';
import { prepareExchange } from './verb-prep.js';
import { scenariosFor, generateScenario, scopedTask } from './scenario-engine.js';
import { scenarioStatus, suggestScenario, previousDraw, startScenario, finishScenario, scenarioWeight } from './scenario-progress.js';

export const metals=['En plus','Bronze','Argent','Or'];
const chapters={
  run:['Inviter un ami','Faire une pause','Après la course'],
  coffee:['Commander ensemble','Donner son avis','Musique et sorties'],
  feel:['Demander du soutien','Apaiser le stress','Prendre des nouvelles'],
};
export function dialogueList(pack,progress){
  if(pack.reviewOnly || pack.practiceItems)return [];
  const defs=scenariosFor(pack.id).map(d=>scopedTask(d,c=>{
    const rank=progress.rankOf(c);
    return rank>0 && rank<=d.level;
  })).filter(Boolean);
  for(const [index,title] of (chapters[pack.id] || []).entries()){
    defs.push({id:pack.id+'-chapter-'+index,title,level:index+1,chapter:index,pack:pack.id});
  }
  for(const role of pack.social || socialRoles(pack.id,pack.items)){
    // Eligibility comes from the reviewed role and the available senses.
    // A missing display label must never hide a playable exchange.
    const title=role.title || pack.title;
    for(const level of [1,2,3]){
      const scope=role.pool.filter(c=>progress.rankOf(c)>0 && progress.rankOf(c)<=level);
      if(scope.length>=2)defs.push({id:pack.id+'-'+role.key+'-'+level,level,title,role,scope,pack:pack.id});
    }
  }
  return [...defs.filter(d=>!d.task),...defs.filter(d=>d.task)];
}

export function topicGroups(pack,st,progress,defs=dialogueList(pack,progress)){
  const groups=[1,2,3,0].map(level=>({level,verbs:[],words:[],scenarios:[]}));
  const used=new Set();
  for(const card of [...pack.items,...(pack.extraWords || [])]){
    const key=keyFor(card);
    if(used.has(key))continue;
    used.add(key);
    const rank=progress.rankOf(card);
    const section=groups.find(g=>g.level===rank) || groups[3];
    const verb=metadata(card).pos==='Verbe';
    const seen=wordStrength(st,card)>=60 || !needsIntro(st,card) || !!st.topicProgress?.[pack.id]?.records[key];
    section[verb?'verbs':'words'].push({card,seen,mastered:seen && wordStrength(st,card)>=85});
  }
  for(const def of defs)groups[def.level-1].scenarios.push(scenarioStatus(st,def));
  return groups.filter(g=>g.level || g.verbs.length || g.words.length);
}

export function dialogueSuggestion(st,defs,level){
  // Libre can revisit Bronze-only topics after the three word medals.
  if(!level)level=Math.max(0,...defs.map(d=>d.level));
  const here=defs.filter(d=>d.level===level);
  if(!here.length)return;
  const next=suggestScenario(st,here);
  if(next && !scenarioStatus(st,next).mastered)return next;
  return suggestScenario(st,defs.filter(d=>d.level<=level && !scenarioStatus(st,d).mastered)) || next;
}

// A fresh start changes the draw. Reprendre rebuilds a pending turn from
// slot indices and branch numbers. Never write speech, typed text or generated
// lines. Older social planners need just a reproducible random stream.
function randomStream(state){
  return ()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
}
function openingGaps(st,turn){
  const options=turn.target==null?turn.options:[turn.options[turn.target]];
  return Math.min(...options.map(line=>{
    const cards=sentenceCards(st,line.es);
    return cards.length?cards.filter(c=>needsMeaning(st,c)).length:Infinity;
  }));
}
// Older authored branches have no named slots. Try at most three legal
// openings and favour a reply with fewer unfamiliar meanings. Draw only
// when starting. Resume must use the original seed even as evidence grows.
export function dialogueOpening(st,generate,previousSeed,random=Math.random){
  const build=seed=>prepareExchange(generate,randomStream(seed));
  if(previousSeed!=null)return {...build(previousSeed),seed:previousSeed};
  let best=[];
  const history=Object.keys(st.evidence || {}).length || Object.keys(st.wordReview || {}).length || hasGrammarFocus(st);
  for(let i=0;i<3;i++){
    const seed=Math.floor(random()*4294967296);
    const prepared=build(seed);
    const {turn}=prepared.scene;
    if(!turn?.options?.length)return {...prepared,seed};
    const gaps=openingGaps(st,turn);
    if(!best.length || gaps<best[0].gaps)best=[];
    if(!best.length || gaps===best[0].gaps)best.push({...prepared,seed,gaps});
    if(!gaps && !history)break;
  }
  // A tie can revisit a shaky word on a legal learner line. The prepared
  // intersection excludes partner cues, distractors and branch-only text.
  // Keep the first random draw on equal weight. Never reroll a saved seed.
  if(best.length===1 || !history)return best[0];
  const lines=best.map(({scene})=>scene.requirements.lines);
  const groups=lines.map(group=>group.flatMap(line=>sentenceCards(st,line.es)));
  const weights=grammarWeights(st,contextWeights(st,groups),lines);
  return best[weights.indexOf(Math.max(...weights))];
}
function draw(st,def,sequence,restore,random=Math.random){
  const previous=previousDraw(st,def);
  if(def.steps){
    const indices=restore || def.forced;
    const make=()=>generateScenario(def,{previous,indices,random,weight:(es,fr)=>scenarioWeight(st,es,fr)});
    const first=make();
    if(indices || !hasGrammarFocus(st))return first;
    // Named slots can belong to either speaker. Only compare the rendered
    // learner lines, excluding shared preparation terms. Spend at most one
    // extra draw and never increase the unfamiliar opening vocabulary.
    const second=make();
    const lines=[first,second].map(scene=>{
      const all=scene.requirements.lines;
      return def.sharedTerms?.length ? all.slice(0,-def.sharedTerms.length) : all;
    });
    const [a,b]=grammarWeights(st,[0,0],lines);
    return b>a && openingGaps(st,second.turn)<=openingGaps(st,first.turn) ? second : first;
  }
  const indices=restore?{...restore}:{sequence};
  const n=indices.sequence,level=def.level;
  const generate=random=>def.role
    ? socialExchange([def.role],{level,sequence:n,scope:def.scope,random})
    : createExchange(def.pack,{level,sequence:3*n+def.chapter+(def.pack==='run'?1:0),initiator:n%2===0,random});
  const {scene,forms,seed}=dialogueOpening(st,generate,indices.seed,random);
  indices.seed=seed;
  return Object.assign(scene,{indices,forms});
}

// A repeatable preview for the list. Reading a prerequisite must never
// consume a live draw, start a scene or move either practice bookmark.
export function sampleDialogue(st,def,sequence=0){
  const draft=st.settings.manualScenes?.[def.pack];
  if(draft?.id===def.id && draft.level===def.level && validDraw(def,draft.indices)){
    const preview=draw(st,def,sequence,draft.indices,randomStream(sequence+1));
    if(sameDraw(draft.indices,preview.indices))return preview;
  }
  return draw(st,def,sequence,null,randomStream(sequence+1));
}

function drafts(settings,manual){
  const name=manual?'manualScenes':'sceneBookmarks';
  return settings[name]={...settings[name]};
}
function validDraw(def,indices){
  return !!indices && typeof indices==='object' && !Array.isArray(indices) &&
    Object.keys(indices).length<=100 && Object.values(indices).every(n=>Number.isSafeInteger(n) && n>=0) &&
    (!!def.steps || Number.isSafeInteger(indices.seed) && Number.isSafeInteger(indices.sequence));
}
// Rebuild prior model lines only in memory. Reading the recap must never
// record another attempt or put raw speech into a saved profile.
function replayChoices(scene,path){
  if(!Array.isArray(path) || path.length>24)return false;
  const earlier=[];
  for(const index of path){
    const turn=scene.turn;
    if(!Number.isSafeInteger(index) || !turn?.options[index] || !scene.choose(index))return false;
    earlier.push({prompt:turn.prompt,model:turn.options[index]});
  }
  if(!scene.turn)return false;
  scene.earlier=earlier;
  return true;
}
// Resolve saved choices without advancing either bookmark or consuming a
// random live draw. A stale scenario must not advertise a fresh first turn.
function sameDraw(saved,drawn){
  // A missing slot can silently redraw a fact. Only the previously implicit
  // first wording may be filled in on an older bookmark.
  return Object.entries(saved).every(([k,v])=>drawn[k]===v) &&
    Object.entries(drawn).every(([k,v])=>saved[k]===v || k==='wording' && v===0 && !Object.hasOwn(saved,k));
}
function replay(st,def,sequence,stored){
  const indices=stored?.indices ?? (st.settings.scenarioProgress?.[def.id]?.pending && previousDraw(st,def));
  if(stored?.id!==def.id || stored.level!==def.level || !validDraw(def,indices))return;
  const scene=draw(st,def,sequence,indices,randomStream(sequence+1));
  if(sameDraw(indices,scene.indices) && replayChoices(scene,stored.path))
    return {scene,indices};
}
export function manualContinuation(st,def){
  const draft=st.settings.manualScenes?.[def.pack];
  if(!draft?.path?.length || !replay(st,def,0,draft))return;
  return {id:def.id,title:def.title,turn:draft.path.length+1};
}
export function openScenario(st,def,sequence,resuming,save,manual=false){
  const settings=st.settings;
  const bookmarks=drafts(settings,manual);
  const stored=bookmarks[def.pack];
  const other=(manual?settings.sceneBookmarks:settings.manualScenes)?.[def.pack];
  // A manual play of the same named scenario can rotate the common score
  // ledger. Preserve the old draw too when resuming a pre-upgrade save.
  if(other?.id===def.id && !other.indices)other.indices=previousDraw(st,def);
  let draft,scene;
  const restored=resuming && replay(st,def,sequence,stored);
  if(restored){
    scene=restored.scene;
    draft=stored;
    const prior=settings.scenarioProgress?.[def.id];
    if(!prior?.pending || Object.entries(restored.indices).some(([k,v])=>prior.indices?.[k]!==v))
      startScenario(st,def.steps?def:{...def,slots:{}},scene.indices);
  }
  if(!draft){
    // The selector evaluated this precise draw. Only the immediate launch
    // can use its indices. A later replay generates a new encounter.
    const preview=def.preview?.sequence===sequence ? def.preview.indices : null;
    scene=draw(st,def,sequence,preview);
    // A changed seed alone cannot establish that two facts differed.
    startScenario(st,def.steps?def:{...def,slots:{}},scene.indices);
    draft=bookmarks[def.pack]={id:def.id,level:def.level,indices:{...scene.indices},path:[]};
  }
  return checkpoint(scene,draft,save, outcome=>{
    delete bookmarks[def.pack];
    return finishScenario(st,def,outcome);
  });
}

// Automatic follow-ups share the named player, but have no named scenario
// score. Persist identifiers and a reproducible draw, never a transcript.
export function openPass(st,pack,plan,level,sequence,generate,save,manual=false){
  const bookmarks=drafts(st.settings,manual);
  const build=d=>dialogueOpening(st,generate,d.seed);
  let draft=plan.draft, prepared;
  if(draft){
    prepared=build(draft);
    const {scene}=prepared;
    if(!replayChoices(scene,draft.path))draft=null;
  }
  if(!draft){
    prepared=dialogueOpening(st,generate);
    draft={kind:'pass',level,sequence,seed:prepared.seed,
      batch:plan.batch.map(keyFor),tried:plan.tried?.map(keyFor),focus:keyFor(plan.cards[0]),role:plan.role?.key,path:[]};
  }
  bookmarks[pack.id]=draft;
  const used=new Set(Array.isArray(draft.used) ? draft.used.filter(k=>draft.batch.includes(k)) : []);
  const scene=checkpoint(prepared.scene,draft,save,()=>{delete bookmarks[pack.id]});
  scene.noteUse=(matches,hits)=>{
    const ids=new Set(matches.map(keyFor));
    for(const c of plan.batch)if(ids.has(keyFor(c)) || hits.includes(c.es))used.add(keyFor(c));
    draft.used=[...used];
  };
  scene.unused=()=>plan.batch.filter(c=>!used.has(keyFor(c)));
  return prepared;
}

function checkpoint(scene,draft,save,finish){
  const preview=Array.isArray(draft.preview) ? draft.preview.filter(k=>typeof k==='string') : [];
  scene.resume={preview,index:draft.path.length,missed:!!draft.missed,assisted:!!draft.assisted,self:!!draft.self,
    prepared:!!draft.prepared,helped:!!draft.helped,reviewed:!!draft.reviewed};
  scene.checkpoint=(index,flags)=>{
    Object.assign(draft,flags);
    if(index!=null && scene.turn){
      draft.path.push(index);
      draft.helped=false;
    }
    save();
  };
  scene.finish=finish;
  return scene;
}
