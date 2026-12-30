import { grammarWeights } from './grammar-evidence.js';
import { hasGrammarFocus } from './grammar-memory.js';
import { pref, paceBounds } from './learning-policy.js';
// One scheduler per open topic. Only record() writes to learner state.
// Recognition / recall and conjugation grades still belong to review and store.
import { adaptivePlanner, reviewFormat } from './adaptive-review.js';
import { dueTarget } from './next-step.js';
import { lastExample, rememberExample, varySentence } from './example-rotation.js';
import { varyDistance, knownCombination } from './measures.js';
import { paces, defaultPace, validPace } from './levels.js';
import { packs } from './free-data.js';
import { scenariosFor, scopedTask } from './scenario-engine.js';
import { suggestScenario } from './scenario-progress.js';
import { talkWords, bestStory } from './exchange.js';
import { offersFocus } from './intent.js';
import { examples, variations } from './free-engine.js';
import { evidenceFor, needsIntro, sprintReady, availableWord } from './review.js';
import { sentenceCards, contextWeights } from './sentence-memory.js';
import { choiceDeck } from './target-kind.js';
import { keyFor } from './stars.js';
import { flowModes } from './group-practice.js';

const outcomes = ['right','miss','help','self'];
const banks = new Map();
function bank(id) {
  if (!banks.has(id)) {
    const topic = packs.find(p=>p.id===id);
    if (!topic) throw new RangeError('Sujet inconnu');
    const rows = [...examples(id), ...variations(id)];
    const pairs = new Map();
    for (const {inf,tense} of rows) {
      if (inf) pairs.set(inf+'|'+tense,{inf,tense});
    }
    banks.set(id,{items:topic.items, rows, pairs:[...pairs.values()]});
  }
  return banks.get(id);
}
export const flowChoices = id => bank(id).pairs;
export const flowForms = id => bank(id).rows;

export function activeFilters(id, settings={}) {
  const pairs = flowChoices(id);
  const list=value=>typeof value==='string' ? [...new Set(value.split('+').filter(Boolean))] : [];
  const verbs=list(settings.flowInf).filter(inf=>pairs.some(p=>p.inf===inf));
  const times=list(settings.flowTense).filter(tense=>pairs.some(p=>
    (!verbs.length || verbs.includes(p.inf)) && p.tense===tense));
  // A topic can support one verb in the past and a different one in the
  // present. Keep both sides of each available pair, never invent a form.
  const available=verbs.filter(inf=>!times.length || pairs.some(p=>p.inf===inf && times.includes(p.tense)));
  return {inf:available.join('+'),tense:times.join('+')};
}

// Count each exercise separately per meaning. A complete dialogue counts once
// for its topic. It does not prove recall of a particular word or form.
export function validSkills(x) {
  return !!x && typeof x==='object' && !Array.isArray(x) &&
    Object.entries(x).every(([key,row])=>
      /^(words|recall|gap|full|talk|form)\|.+/u.test(key) &&
      row && typeof row==='object' && !Array.isArray(row) &&
      Object.keys(row).length===outcomes.length &&
      outcomes.every(k=>Number.isSafeInteger(row[k]) && row[k]>=0));
}

export function shuffle(items, random=Math.random) {
  const copy = [...items];
  for (let i=copy.length-1;i>0;i--) {
    const j = Math.floor(random()*(i+1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
}
function prefer(pool, predicate) {
  const first = pool.filter(predicate);
  return first.length ? first : pool;
}
const formKey = row => [row.inf,row.tense,row.person].join('|');
const wordKey = (type,card) => type+'|'+keyFor(card);
const struggle = x => x && x.help+x.miss>x.right;

// A short, single-purpose phrase is a gentler first encounter than several
// combined slots or a conjugation outside the present. Only order reviewed
// models, never discard a difficult form needed by an explicit filter.
function complexity(row) {
  return row.es.split(/\s+/u).length + Object.keys(row.slots || {}).length +
    (row.inf && row.tense!=='pres' ? 3 : 0);
}

// Vocabulary-only topics keep their original cards and review keys. Never put
// them in the authored frame cache, even when two views share an identifier.
export function createFlow(id, st, options={}, customPack=null) {
  const {random=Math.random}=options;
  const planner=adaptivePlanner(st,random);
  const reserve=customPack?.studyPool || [];
  const {items,rows=[]} = customPack || bank(id);
  if (!items?.length) throw new RangeError('Ce thème ne contient aucun mot.');
  const social=customPack?.social || options.social || [];
  const rankReview=customPack?.priority;
  // Personal words join Libre word rounds without entering the shared
  // grammar bank or inheriting lines from a homonymous authored target.
  const allWords=options.extraWords?.length ? items.concat(options.extraWords) : items;
  const deck=choiceDeck(allWords,st,list=>shuffle(list,random));
  const privateCard=c=>!!c.id?.startsWith('mine-');
  const targetKey=card=>(customPack?.senseKeys || privateCard(card)) ? keyFor(card) : card.es;
  const extra=options.extraWords || [];
  const extraRows=options.extraRows || [];
  const distractors=new Map();
  function alternatives(card) {
    if (distractors.has(card)) return distractors.get(card);
    const allowed=item=>!level || !extra.includes(item) && (!customPack?.field || scope.includes(item));
    const choices=deck.alternatives(card,allowed,customPack?.distractors);
    distractors.set(card,choices);
    return choices;
  }
  const recent = [], frames = [], prompts = new Map();
  const issued = new WeakMap(), solvedFrame = new Map();
  const uses = new Map(), rotations = new Map();
  let level, scope, priority, supported, speaking, pace, preview=[];
  // Named recipes can be the only conversation in an imported topic.
  // Keep manual Mix and social exchanges on their existing planners.
  const recipes=customPack?.reviewOnly || customPack?.practiceItems ? []
    : scenariosFor(id).filter(d=>d.focusSlot && (customPack || d.boundFocus));
  function recipe(targets,includeTransfer=true){
    if(!recipes.length)return;
    const keys=new Set(scope.map(keyFor));
    const ready=recipes.filter(d=>!level || d.level===level)
      .map(d=>scopedTask(d,c=>keys.has(keyFor(c)))).filter(Boolean);
    if(!targets)return ready[0];
    const wanted=new Set(targets.map(keyFor));
    const eligible=ready.filter(d=>(includeTransfer || !d.transfer) && d.slots[d.focusSlot].some(({source},i)=>
      (!d.allowed || d.allowed.includes(i)) && wanted.has(keyFor(source))));
    // New transfer scenes fill gaps without displacing a familiar task.
    const original=eligible.filter(d=>!d.transfer);
    const matching=original.length?original:eligible;
    // Keep an authored task first on its original route. Let subsequent
    // rounds surface other purposes that genuinely exercise the same cue.
    const available=level?matching:matching.filter(d=>d.level===Math.max(...matching.map(m=>m.level)));
    return available.length?suggestScenario(st,available):undefined;
  }
  const offered=new Set();
  let mixTurn=0, introduced=0, relatedUsed=false, fasterRequested=false, later, pending;
  const presented=new Set(), intake=new Map();
  const windowSize=flowModes.mix.every;
  let adjust=paceTracker(), pendingPace;
  let pool, byWord, fallback, chain, retries, filters;
  let turn=0, grammarHelp=0, lastRetry=0;

  function configure({inf='',tense='',cards,level:stage=1,priority:rank,pace:size,later:future=[]}={}) {
    // A pace change only adjusts the unused budget. Keep the live answer,
    // scheduled repairs and any words waiting for their first recall.
    const nextPace=validPace(size) ? size : defaultPace;
    if (pace!==nextPace) {
      fasterRequested=nextPace>pace;
      offered.clear();
      adjust=paceTracker();pendingPace=undefined;
    }
    pace=nextPace;
    const scoped=Array.isArray(cards) && [1,2,3].includes(stage)
      ? [...new Set(cards)].filter(c=>items.includes(c)) : [];
    const nextScope=scoped.length ? scoped : items;
    const nextLevel=scoped.length ? stage : 0;
    later=nextLevel ? future.filter(c=>items.includes(c) && !nextScope.includes(c)) : [];
    priority=card=>level && scope.includes(card) && rank ? rank(card) : 0;
    const f=customPack ? {inf:'',tense:''} : activeFilters(id,{flowInf:inf,flowTense:tense});
    fallback = inf!==f.inf || tense!==f.tense ? 'Filtre indisponible pour ce sujet.' : '';
    // The gear can supply a fresh array and callback for the same scope.
    // Keep the unfinished chain in that case, but refresh live priorities.
    if (f.inf===filters?.inf && f.tense===filters?.tense && level===nextLevel &&
        scope.length===nextScope.length && scope.every((c,i)=>c===nextScope[i])) return;
    offered.clear();
    level=nextLevel;
    scope=nextScope;
    preview=[];
    filters=f;
    rotations.clear();
    planner.reset();
    intake.clear();
    solvedFrame.clear();
    distractors.clear();
    adjust=paceTracker();pendingPace=undefined;
    chain=[];
    pending=[];
    retries=[];
    if(customPack){
      speaking=social.map(role=>role.pool.filter(c=>scope.includes(c))).filter(p=>p.length>=2).flat();
      supported=new Set(speaking.map(c=>c.es));
      if (!rows.length) {pool=scope;return}
    }else{
      supported=new Set(talkWords(id,{level}));
      speaking=prefer(items.filter(c=>supported.has(c.es)),c=>scope.includes(c));
    }
    byWord=new Map();
    const active=new Set(scope.map(targetKey));
    const allowed=customPack?.field && level
      ? new Set(rows.filter(r=>active.has(r.sense)).map(r=>r.answer)) : null;
    const verbs=f.inf.split('+'), times=f.tense.split('+');
    for (const row of level ? rows : rows.concat(extraRows)) {
      if ((f.inf && !verbs.includes(row.inf)) || (f.tense && !times.includes(row.tense))) continue;
      const sense=row.sense || row.headword;
      if (!byWord.has(sense)) byWord.set(sense,[]);
      const scoped=allowed && !row.inf ? {...row,options:row.options.filter(answer=>allowed.has(answer))} : row;
      byWord.get(sense).push(scoped);
    }
    // Respect a deliberate grammar choice even if its only reviewed models
    // fall outside this stage. Other modes remain inside the chosen scope.
    pool=(level ? scope : allWords).filter(c=>byWord.has(targetKey(c)));
    if (!customPack && (!pool.length || verbs.length>1 || times.length>1))
      pool=items.filter(c=>byWord.has(targetKey(c)));
  }
  configure(options);

  // Pick a sense, then a sentence. Adding hundreds of compatible slot
  // combinations to one frame must not crowd out other words or intentions.
  const recalled = card => st.wordReview ? sprintReady(st,card) : evidenceFor(st,card).recalled;
  function choose(cards,type) {
    const avoid=recent.slice(-Math.max(1,cards.length-1));
    let available=prefer(cards,c=>!avoid.includes(c));
    if (turn%4===1) available=prefer(available,c=>!uses.has(c));
    const ranked=available.map(card=>{
      const evidence=evidenceFor(st,card);
      const review=st.wordReview?.[keyFor(card)];
      const weak=evidence.missed || review?.missed || struggle(st.flowSkills?.[wordKey(type,card)]);
      const weight=weak ? 6 : recalled(card) ? 1 : evidence.recognized ? 3 : 2;
      return {card, weight:weight/(1+(uses.get(card)||0))};
    });
    let draw=random()*ranked.reduce((sum,x)=>sum+x.weight,0);
    return (ranked.find(x=>(draw-=x.weight)<0) || ranked.at(-1)).card;
  }

  // First-try rotations stay independent of scheduled repairs. Even after a
  // long run of mistakes, every eligible target can still come up.
  function rotation(cards,mode) {
    let remaining=rotations.get(mode);
    if (!remaining?.size) rotations.set(mode,remaining=new Set(cards));
    return remaining;
  }
  function draw(cards,mode,narrow) {
    const libreWords=!level && (['words','recall'].includes(mode) ? extra.length : extraRows.length);
    // Even with no private additions, a long category or manual subset
    // must offer all eligible words before repeating the first cycle.
    const categoryWords=(customPack?.field || customPack?.practiceItems) && ['words','recall'].includes(mode);
    const remaining=(level || libreWords || categoryWords || rankReview || rotations.has(mode)) && rotation(cards,mode);
    if (remaining) {
      const ranks=new Map([...remaining].map(c=>[c,rankReview ? rankReview(c) : libreWords ? newPersonal(c) : priority(c)]));
      const best=Math.max(...ranks.values());
      cards=[...remaining].filter(c=>ranks.get(c)===best);
    }
    const target=choose(narrow ? narrow(cards) : cards,mode);
    if (remaining) remaining.delete(target);
    return target;
  }

  function sentence(card,type) {
    const options=byWord.get(targetKey(card));
    const history=(prompts.get(card) || []).filter(es=>options.some(row=>row.es===es));
    const [,previous,count]=lastExample(st,card);
    let candidates=prefer(options,r=>!history.includes(r.es));
    candidates=prefer(candidates,r=>r.es!==previous);
    // After a success, let the same meaning transfer to a new structure.
    // Otherwise an entire short template can win before any longer one.
    // Keep fresh wording first and allow easier repairs after help or a miss.
    if (grammarHelp<2 && solvedFrame.has(card)) {
      candidates=prefer(candidates,r=>r.frame!==solvedFrame.get(card));
    }
    if (level===1 || grammarHelp>=2 || !recalled(card)) {
      const easiest=Math.min(...candidates.map(complexity));
      candidates=prefer(candidates,r=>complexity(r)<=easiest+1);
    } else if (level===3 && recalled(card)) {
      const hardest=Math.max(...candidates.map(complexity));
      candidates=prefer(candidates,r=>complexity(r)>=hardest-1);
    }
    candidates=prefer(candidates,r=>!frames.includes(r.frame));
    if (random()<0.65) {
      candidates=prefer(candidates,r=>{
        if (!r.inf) return grammarHelp>=2;
        const form=st.flowSkills?.['form|'+formKey(r)];
        const grade=st.items?.[formKey(r)]?.g;
        return grammarHelp>=2 ? grade>=2 || form?.right>0 : grade<=1 || struggle(form);
      });
    }
    // Choose only after the target, frame, complexity and grammar gates.
    // Gaps expose supporting words and cannot test them. Keep the original
    // draw (and RNG stream) when there is no relevant history.
    const vary=row=>privateCard(card) ? row : varyDistance(st,varySentence(row,count),count);
    const roll=random();
    let row=candidates[Math.floor(roll*candidates.length)];
    if(type==='full' && candidates.length>1 && !privateCard(card) &&
        (Object.keys(st.evidence || {}).length || Object.keys(st.wordReview || {}).length || hasGrammarFocus(st))){
      const focus=keyFor(card.source || card);
      const lines=candidates.map(vary);
      const groups=lines.map(({es,support})=>sentenceCards(st,es,{support}).filter(c=>keyFor(c)!==focus));
      const weights=grammarWeights(st,contextWeights(st,groups),lines.map(line=>[line]));
      if(weights.some(w=>w!==weights[0])){
        let pick=roll*weights.reduce((a,b)=>a+b,0);
        row=candidates.find((_,i)=>(pick-=weights[i])<0) || candidates.at(-1);
      }
    }
    frames.push(row.frame);
    history.push(row.es);
    if (frames.length>4) frames.shift();
    if (history.length>=options.length) history.shift();
    prompts.set(card,history);
    const varied=vary(row);
    return {...varied,originalLine:row.es,options:shuffle(varied.options,random)};
  }

  // Keep grammar represented even when a pack has many more lexical senses.
  function focusPool(cards) {
    const grammar=random()<(grammarHelp>=2 ? 0.18 : 0.4);
    return prefer(cards,c=>byWord.get(targetKey(c)).some(row=>!!row.inf===grammar));
  }

  // Introduce a small group together. Revisit the same meanings after an
  // interval, first from memory, then in short prompts and fuller sentences.
  // Give one recent addition an early turn. Keep the rest of the
  // rotation intact so a large notebook doesn't crowd out the subject.
  function newPersonal(c){
    return Number(uses.size===0 && privateCard(c) && !recalled(c));
  }
  function mixCards() {
    const collection=customPack ? scope : pool;
    const all=!level && !filters.inf && !filters.tense && extra.length
      ? [...new Set(collection.concat(extra))] : collection;
    return selected.length ? all : prefer(all,c=>availableWord(st,c));
  }

  // A fresh slot means the learner actually sees an introduction. A known
  // mark or prior review in any other topic already makes this a review.
  const fresh=c=>!knownCombination(st,c) && !presented.has(c) && needsIntro(st,c) && !recalled(c) && !evidenceFor(st,c).recognized;
  const availableLater=()=>later.filter(c=>customPack || byWord.has(targetKey(c)));
  function supply(mode='mix',lesson=false) {
    if(mode==='words' || mode==='recall')return {here:wordScope().filter(fresh).length,later:lesson?later.filter(fresh).length:0};
    return {here:mixCards().filter(fresh).length,later:availableLater().filter(fresh).length};
  }
  function ordered(cards) {
    const batch=level ? cards : shuffle(cards,random);
    const score=rankReview || priority;
    if (level || rankReview) {
      const ranks=new Map(batch.map(c=>[c,score(c)]));
      batch.sort((a,b)=>ranks.get(b)-ranks.get(a));
    }
    if (!level && extra.length && uses.size===0) batch.sort((a,b)=>newPersonal(b)-newPersonal(a));
    return batch;
  }
  function applications(group) {
    if (!rows.length || !group.length) return;
    // A singleton has only one sentence. Showing it twice in succession
    // would give away the production task, so save it for a later pass.
    const full=[];
    for (const card of group) {
      if(!byWord.has(targetKey(card)))continue;
      const multiple=byWord.get(targetKey(card)).length>1;
      const ready=recalled(card) || st.flowSkills?.[wordKey('gap',card)]?.right;
      if (multiple || !ready) chain.push({type:'gap',card});
      if (multiple || ready) full.push({type:'full',card});
    }
    chain.push(...full);
    const connection=group.find(c=>!privateCard(c) && supported.has(c.es));
    if(!customPack || connection){
      const focus=connection || choose(speaking,'talk');
      chain.push({type:'talk',card:focus});
    }
  }

  function mix() {
    const cards=mixCards();
    const current=t=>!['recall','words'].includes(t.type) || availableWord(st,t.card);
    pending=pending.filter(current);
    chain=chain.filter(current);
    // Opening a saved word marks it shown before its first practice.
    // Preserve the Libre shortcut without charging a second introduction.
    if (!level && !uses.size && extra.length) {
      const saved=cards.find(c=>newPersonal(c) && !fresh(c));
      if (saved) {
        pending.push({type:'recall',card:saved});
        return {type:'words',card:saved};
      }
    }
    // Protect a weak word early even in a fast round. Scheduled repairs
    // still take precedence and consume review slots.
    if (mixTurn===0 && pace<windowSize) {
      const weak=cards.find(c=>!fresh(c) && !uses.has(c) &&
        (priority(c)===3 || evidenceFor(st,c).missed || st.wordReview?.[keyFor(c)]?.missed));
      if (weak) return {type:'recall',card:weak};
    }
    // Finish applications from the previous ten when the remaining slots
    // still cover the target. A requested increase takes effect immediately.
    const carryOver=!fasterRequested && !introduced && (pending.length || chain.length) &&
      mixTurn<windowSize-pace;
    if (!carryOver && introduced<pace) {
      fasterRequested=false;
      let candidates=ordered(cards.filter(fresh));
      // When a vocabulary-only group goes on break, finish the recall
      // of words already introduced before previewing a different tier.
      if (!candidates.length && (rows.length || !customPack || !cards.some(c=>!recalled(c))))
        candidates=availableLater().filter(fresh);
      if (candidates.length) {
        // A reviewed relative can take one existing slot, never widen the pool.
        const related=!relatedUsed && options.related?.(candidates,st);
        const card=candidates.includes(related) ? related : candidates[0];
        if (card===related) relatedUsed=true;
        introduced++;
        pending.push({type:'recall',card});
        return {type:'words',card};
      }
    }
    // Retrieval comes before harder tasks. Do not build an ever-growing
    // queue of sentences at high intake. Rotate through them as space allows.
    if (pending.length) {
      if (!chain.length) applications(pending.map(t=>t.card).filter(c=>cards.includes(c)).slice(0,defaultPace));
      return pending.shift();
    }
    if (chain.length) return chain.shift();

    // With little or no fresh supply, keep reviewing without replacement.
    const eligible=cards.filter(c=>!fresh(c));
    const remaining=rotation(eligible.length ? eligible : cards,'mix');
    const group=ordered([...remaining]).slice(0,defaultPace);
    for (const card of group) {
      remaining.delete(card);
      const evidence=evidenceFor(st,card);
      if (!recalled(card) && (!evidence.known && !evidence.recognized || evidence.missed) &&
          alternatives(card).length) chain.push({type:'words',card});
    }
    for (const card of group) {
      if (customPack || extra.includes(card) || !recalled(card) || struggle(st.flowSkills?.[wordKey('recall',card)])) {
        chain.push({type:'recall',card});
      }
    }
    applications(group);
    return chain.shift();
  }

  const wordScope=()=>level?scope.concat(preview):allWords;
  // Carry the actual bilingual cards across a checkpoint. A shared scene
  // needs two reviewed choices at this level. Prefer a pair from this pass,
  // then an authored target, then one focus with another in-scope choice.
  function followUp(mode,targets) {
    const practiced=[...new Set(targets)].filter(c=>wordScope().includes(c));
    if(!practiced.length)return;
    if(mode==='words')return {mode:'recall',cards:practiced};
    if(mode==='recall' || mode==='full'){
      const matches=social.flatMap(role=>{
        const pool=role.pool.filter(c=>scope.includes(c));
        const used=pool.filter(c=>practiced.includes(c));
        if(pool.length<2 || !used.length)return [];
        const candidate={...role,pool:used.length>1?used:pool};
        const usable=used.filter(c=>offersFocus(candidate,c.es,level));
        return usable.length ? [{...candidate,used:usable}] : [];
      }).sort((a,b)=>b.used.length-a.used.length);
      const role=matches[0];
      // A single recalled meaning can use a named decision on an authored
      // shelf too. Keep the multi-word story planner for authored batches.
      // Preserve a shared two-word drill when a new scene would only
      // exercise one item and silently drop the other from this batch.
      // Preserve shared drills even when just one card matches the role.
      // A fallback can use two compatible recalled senses in either pack.
      const dedicated=customPack || practiced.length===1;
      const story=!customPack && bestStory(id,practiced.filter(c=>items.includes(c) && supported.has(c.es)));
      const def=!(role?.used.length>=2) && (dedicated
        ? recipe(practiced,!role || practiced.length===1)
        : !role && !story && recipe(practiced));
      if(def){
        const slot=def.slots[def.focusSlot];
        const hits=practiced.map(c=>slot.findIndex((o,i)=>(!def.allowed || def.allowed.includes(i)) && keyFor(o.source)===keyFor(c))).filter((i,n,a)=>i>=0 && a.indexOf(i)===n);
        if(hits.length){
          const forced={[def.focusSlot]:hits[0]};
          if(hits.length>1)forced[def.focusSlot+'2']=hits[1];
          const focus=practiced.find(c=>keyFor(c)===keyFor(slot[hits[0]].source));
          return {mode:'talk',cards:[focus],scenario:{...def,forced}};
        }
      }
      if(story && !(role?.used.length>=2))return {mode:'talk',cards:[story],batch:practiced};
      if(role)return {mode:'talk',cards:[role.used[0]],role,batch:practiced};
    }
    if(mode==='gap' || mode==='recall'){
      const cards=practiced.filter(c=>rows.length && pool.includes(c));
      if(cards.length)return {mode:'full',cards};
    }
  }

  // Each continuation must spend a previously unoffered focus. If the
  // learner took a different branch, keep that unused word for a final
  // sentence instead of either losing it or repeating its dialogue forever.
  function continueBatch(unused,tried=[]){
    const remaining=[...new Set(unused)];
    const next=followUp('recall',remaining.filter(c=>!tried.includes(c)));
    if(next?.mode!=='talk')return followUp('gap',remaining);
    return {...next,batch:remaining,tried:remaining.filter(c=>tried.includes(c))};
  }

  // Recover a batch from catalog IDs only. Recheck the focus and the
  // role against the current level before using a bookmark from an older save.
  function restoreBatch(draft){
    if(draft?.kind!=='pass' || draft.level!==level || !Array.isArray(draft.batch) ||
      !draft.batch.length || draft.batch.length>100 || !Number.isSafeInteger(draft.sequence) ||
      draft.sequence<0 || !Number.isInteger(draft.seed) || draft.seed<0 || draft.seed>0xffffffff ||
      !Array.isArray(draft.path) || draft.path.length>24 ||
      !draft.path.every(n=>Number.isSafeInteger(n) && n>=0))return;
    const ids=new Map(wordScope().map(c=>[keyFor(c),c]));
    const batch=draft.batch.map(k=>ids.get(k));
    if(batch.some(c=>!c) || new Set(batch).size!==batch.length)return;
    if(draft.tried!=null && (!Array.isArray(draft.tried) || draft.tried.length>=batch.length ||
        !draft.tried.every(k=>draft.batch.includes(k))))return;
    const plan=continueBatch(batch,(draft.tried || []).map(k=>ids.get(k)));
    if(plan?.mode!=='talk' || keyFor(plan.cards[0])!==draft.focus || plan.role?.key!==draft.role)return;
    for(const c of batch)presented.add(c);
    return {...plan,draft};
  }

  // Continuing is a fresh draw, not a preview or a new level award. Do not
  // loop the last group when every remaining card has already been recalled.
  function remainingWords(future=false){
    return (future ? later : wordScope()).filter(c=>availableWord(st,c) && !presented.has(c) &&
      (!recalled(c) || evidenceFor(st,c).missed || st.wordReview?.[keyFor(c)]?.missed));
  }
  function startBatch(mode){
    const cards=remainingWords();
    if(!cards.length)return 0;
    rotations.set(mode,new Set(cards));
    intake.delete(mode);
    retries=retries.filter(r=>r.mode!==mode);
    return cards.length;
  }
  // A short pass may end before the normal repair delay. Keep exactly one
  // failed card for the pace check instead of reducing intake on a first miss.
  function paceCheck(mode){
    if(!adjust.needsRetry || !['words','recall'].includes(mode) || pace<=paces[0])return;
    return retries.find(r=>r.mode===mode && r.failed)?.card;
  }
  // Deliberately continuing an exhausted word pool may preview future
  // meanings. Never modify a saved tier, selection or award to make room.
  function nextWords(take=false){
    if(!level || wordScope().some(fresh))return 0;
    const batch=later.filter(c=>!preview.includes(c) && fresh(c)).slice(0,Math.max(5,pace));
    if(take && batch.length){
      preview.push(...batch);
      for(const type of ['words','recall']){
        rotations.delete(type);
        intake.delete(type);
      }
    }
    return batch.length;
  }
  let selected=[],extension=0;
  const promoted=new Set();
  function selectModes(modes=[]){
    const next=[...new Set(modes)].filter(m=>m!=='mix' && Object.hasOwn(flowModes,m));
    if(next.join()===selected.join())return;
    selected=next;
    extension=0;
    mixTurn=introduced=0;
    relatedUsed=false;
    pending=[];
    chain=[];
    adjust=paceTracker();pendingPace=undefined;
  }

  // Match the response format to the current meaning, independent of topic.
  // A learner can restrict the formats without granting any extra evidence.
  function chooseFormat(card){
    if(!selected.includes('words'))return 'recall';
    if(!selected.includes('recall'))return 'words';
    return promoted.has(card) && !(st.settings?.reviewChoices>1) ? 'recall' : reviewFormat(st,card);
  }
  function compose(){
    const simple=selected.includes('words') || selected.includes('recall');
    // With word practice enabled, apply vocabulary already introduced.
    // An advanced format cannot silently spend another introduction.
    if(!simple || (mixTurn%4===3 && windowSize-mixTurn>pace-introduced)){
      const practiced=list=>simple ? list.filter(c=>!fresh(c) && !evidenceFor(st,c).missed) : list;
      const targets={talk:practiced(speaking||[]),gap:rows.length?practiced(pool):[]};
      targets.full=targets.gap;
      const advanced=selected.filter(m=>targets[m]?.length);
      if(advanced.length){
        const type=advanced[extension++%advanced.length],list=targets[type];
        return {type,card:type==='talk' ? choose(list,type) :
          simple ? choose(focusPool(list),type) : draw(list,type,focusPool)};
      }
    }
    const cards=mixCards();
    const known=cards.filter(c=>!fresh(c));
    const weak=known.filter(c=>!uses.has(c) && (priority(c)===3 || evidenceFor(st,c).missed));
    let card;
    if(!mixTurn && weak.length && pace<windowSize)card=choose(weak,'words');
    if(!card && introduced<pace){
      let freshPool=ordered(cards.filter(fresh));
      if(!freshPool.length)freshPool=availableLater().filter(fresh);
      const related=!relatedUsed && options.related?.(freshPool,st);
      card=freshPool.includes(related) ? related : freshPool[0];
      if(card && card===related)relatedUsed=true;
      if(card)introduced++;
    }
    if(!card){
      const pool=known.length ? known : cards;
      const low=Math.min(...pool.map(c=>uses.get(c)||0));
      const candidates=ordered(pool.filter(c=>(uses.get(c)||0)===low));
      // Honour a due review before a random easy pick on opening Mémoire.
      const first=rankReview && !uses.size;
      card=choose(first ? candidates.slice(0,1) : candidates.slice(0,6),'recall');
    }
    return {card,type:chooseFormat(card)};
  }

  function wordTurn(mode){
    const active=prefer(wordScope(),c=>availableWord(st,c));
    const cards=mode==='words' && !customPack?.reviewOnly
      ? prefer(active,c=>!evidenceFor(st,c).known || evidenceFor(st,c).missed) : active;
    const cycle=rotations.get(mode);
    if(cycle && cards!==active)for(const card of cycle)if(!cards.includes(card))cycle.delete(card);
    const budget=intake.get(mode) || {n:0,newWords:0};
    const familiar=cards.filter(c=>!fresh(c));
    const unseen=cards.filter(fresh);
    // A continuation has its own unplayed pool. At the novelty limit
    // rehearse this batch, never the previous round's exhausted rotation.
    const remaining=rotations.get(mode);
    const available=familiar.filter(c=>remaining?.has(c));
    const review=budget.newWords>=pace && familiar.length;
    let card;
    // Keep an interrupted round's known words available. A fresh target
    // must be inside the current scope and use a real introduction.
    const newPreview=unseen.find(c=>preview.includes(c));
    if(newPreview && !review){
      card=newPreview;
      rotations.get(mode)?.delete(card);
    }else if(review && unseen.length){
      card=choose(available.length ? available : budget.introductions?.length ? budget.introductions : familiar,mode);
      remaining?.delete(card);
    }else if(unseen.length && familiar.length && windowSize-budget.n<=pace-budget.newWords){
      card=choose(ordered(unseen).slice(0,6),mode);
      rotations.get(mode)?.delete(card);
    }else card=draw(cards,mode);
    if(fresh(card)){
      budget.newWords++;
      (budget.introductions??=[]).push(card);
    }
    budget.n++;
    if(budget.n>=windowSize)intake.delete(mode);
    else intake.set(mode,budget);
    return {type:mode,card};
  }

  function plan(mode) {
    retries=retries.filter(r=>!['words','recall'].includes(r.type) || availableWord(st,r.card));
    const due=retries.findIndex(r=>r.due<=turn && r.mode===mode &&
      (mode!=='mix' || !selected.length || selected.includes(r.type)));
    // Reserve at least every other turn for forward progress, even during
    // a long run of misses. A queued repair can never spawn duplicate repairs.
    if (due>=0 && turn>lastRetry+1) {
      lastRetry=turn;
      const retry=retries.splice(due,1)[0];
      if(mode==='mix' && selected.length && ['words','recall'].includes(retry.type))
        retry.type=chooseFormat(retry.card);
      return retry;
    }
    // Preserve a deliberate mode and the original pace. Only use review
    // slots. Retry turns above always have first priority.
    const position=(turn-1)%windowSize;
    if(options.resuming && position%5===0 && mode!=='talk' && pace+position/5<windowSize){
      const pattern=mode==='mix' ? selected : [mode];
      const type=!pattern.length || pattern.includes('recall')?'recall':
        pattern.includes('words')?'words':pattern.find(m=>m==='gap'||m==='full');
      if(type){
        const sentences=type==='gap'||type==='full';
        const active=sentences ? pool : mode==='mix'?mixCards():wordScope();
        const card=dueTarget(st,active,uses);
        if(card){
          rotations.get(mode)?.delete(card);
          return {type,card,review:true};
        }
      }
    }
    if (mode==='mix') return selected.length ? compose() : mix();
    if (mode==='talk') return {type:mode,card:speaking.length ? choose(speaking,mode) : scope[0]};
    if (mode==='words' || mode==='recall') return wordTurn(mode);
    return {type:mode,card:draw(pool,mode,cards=>focusPool(cards))};
  }

  function next(mode='mix', explicit, repair=false, adaptive=false, lesson=false) {
    const needs=flowModes[mode]?.needs;
    if (!Object.hasOwn(flowModes,mode) || (needs==='rows' && (!rows.length || !pool.length)) ||
        (needs==='conversation' && !speaking?.length && !(recipe() && scope.length))) {
      throw new RangeError('Mode inconnu');
    }
    turn++;
    const source=mode==='recall' || mode==='words' ? wordScope() : mode==='full' ? pool : mode==='talk' ? scope : [];
    // A guided lesson can borrow a fresh introduction from a later
    // tier of this unit. It never widens a manual drill or an award.
    const target=lesson && later.includes(explicit) ? explicit :
      explicit && source.find(c=>keyFor(c)===keyFor(explicit));
    const reviewing=adaptive && mode==='mix' && !target;
    const {type,card,due,review}=target ? {type:mode,card:target,due:repair?turn:undefined} :
      reviewing ? planner.draw(wordScope(),reserve,pace,c=>pool.includes(c) && byWord?.has(targetKey(c))) : plan(mode);
    if(target)retries=retries.filter(r=>r.mode!==mode || r.card!==target);
    if (mode==='mix') {
      mixTurn=(mixTurn+1)%windowSize;
      if (!mixTurn) {
        introduced=0;
        relatedUsed=false;
      }
    }
    if (type!=='talk') presented.add(card);
    if (recent.includes(card)) recent.splice(recent.indexOf(card),1);
    recent.push(card);
    if (recent.length>6) recent.shift();
    uses.set(card,(uses.get(card)||0)+1);
    const task=type==='talk' ? {type,focus:card.es} : {type,card};
    if(review)task.scheduled=true;
    task.retry=due!==undefined;
    if (type==='words' && !alternatives(card).length) task.type='recall';
    if (task.type==='words') {
      const choices=alternatives(card);
      const familiar=level ? choices.filter(c=>scope.includes(c)) : choices;
      task.options=deck.options(card,familiar.length>=3 ? familiar : choices);
    }
    if (type==='gap'||type==='full') {
      task.row=sentence(card,type);
      if (fallback) task.fallback=fallback;
    }
    issued.set(task,{mode,filters,reviewing,lesson});
    return task;
  }

  // A curated sequence can supply a reviewed row. It still uses the same
  // evidence keys and record path, without adding automatic retries.
  function scheduled(turn){
    const task={...turn};
    if(task.row)task.row={...task.row,originalLine:task.row.es};
    issued.set(task,{mode:'scheduled',filters:null});
    return task;
  }

  function record(task,outcome,solved=outcome==='right') {
    const issuance=issued.get(task);
    const target=task?.targetOutcome || outcome;
    if (!outcomes.includes(outcome) || !outcomes.includes(target) || !issued.delete(task)) return false;
    const {type,card,row}=task;
    if(type==='words' && target==='right')promoted.add(card);
    if(card && target==='miss')promoted.delete(card);
    // Choices and recalls share the same pace window during a lesson.
    const mode=issuance.lesson?'words':issuance.mode;
    pendingPace=undefined;
    // Preserve the introduction → recall → application chain. In Mix a
    // guided introduction is never a signal to interrupt pending recalls.
    if((['words','recall','full','gap'].includes(mode) || mode==='mix' && ['words','recall'].includes(type))
       && (target==='miss' || target==='right' || mode==='words' && !issuance.lesson && solved && target==='help')){
      const {here,later}=supply(mode,issuance.lesson);
      const proposal=adjust({mode,pace,solved:target==='right' || solved && mode==='words',
        retry:task.retry,available:here+later+(issuance.reviewing && st.settings?.reviewFresh!==0?reserve.filter(fresh).length:0),band:st.settings?.paceBand});
      if(proposal && !offered.has(proposal)){
        pendingPace=proposal;
        offered.add(proposal);
      }
    }
    const skills=st.flowSkills??={};
    function increment(key,result) {
      const counts=skills[key]??={right:0,miss:0,help:0,self:0};
      counts[result]++;
    }
    increment(type==='talk' ? 'talk|'+id : wordKey(type,card),target);
    if (row && !privateCard(card))rememberExample(st,card,row.originalLine);
    if (row && issuance.filters===filters) {
      if (target==='right') solvedFrame.set(card,row.frame);
      else solvedFrame.delete(card);
    }
    if (row?.inf && !task.skipForm) {
      increment('form|'+formKey(row),outcome);
      if (outcome==='help') grammarHelp=Math.min(3,grammarHelp+1);
      if (outcome==='right') grammarHelp=Math.max(0,grammarHelp-1);
    }
    if(issuance.reviewing){
      if(issuance.filters===filters)planner.record(card,target);
      return true;
    }
    if (!issuance.lesson && card && issuance.filters===filters && (target==='miss'||target==='help')) {
      const mode=issuance.mode==='mix' ? 'mix' : type;
      // The first Mots prompt shows the meaning. A correct guided response
      // already has its own unaided retry in the next step of this chain.
      if (mode==='mix' && target==='help' && pending.some(t=>t.card===card)) return true;
      // A taught word will reappear naturally in the selected rotation.
      // Reserve the early retry queue for errors, not the entire new batch.
      if(type==='words' && target==='help' &&
          (mode==='words' && solved || mode==='mix' && selected.includes('words')))return true;
      // Do not escalate from a missed word directly to a harder task.
      if (mode==='mix') {
        pending=pending.filter(t=>t.card!==card);
        chain=chain.filter(t=>t.card!==card);
      }
      retries=retries.filter(r=>r.card!==card || r.mode!==mode);
      retries.push({type,card,mode,due:turn+1+pref(st.settings,'retryGap'),failed:target==='miss'});
    }
    return true;
  }

  function suggestPace() {
    const size=pendingPace;
    pendingPace=undefined;
    return size;
  }
  const reviewCount=limit=>planner.size(wordScope(),reserve,limit);
  return {next,scheduled,record,configure,supply,reviewCount,wordCount:()=>wordScope().length,suggestPace,selectModes,nextWords,followUp,continueBatch,restoreBatch,remainingWords,startBatch,paceCheck};
}

// Adapt the intake of new meanings, not the microphone or the mastery score.
// Require a failed retry before slowing. Keep a deliberate manual change intact.
export { paceBounds };

// The round result uses the same lower boundary as intake. A manual
// pace disables speed changes, but still lets a low score suggest review.
export function reviewFirst(correct,total,band){
  return total>0 && correct*100<paceBounds(band)[0]*total;
}

export function paceTracker(history={}){
  // Keep only binary outcomes. A dialogue may take fewer than five turns,
  // so its short window can continue across several outings at this level.
  let prior=history.key;
  let samples=/^[01]{1,10}$/.test(history.samples || '') ? history.samples : '';
  function track({mode,pace,solved,retry,available,assisted=false,band='60-80'}){
    const key=[mode,pace,band].join('|');
    if(prior!==key || band==='off'){prior=key;samples='';track.needsRetry=false}
    const [low,high]=paceBounds(band);
    const reset=()=>{samples='';track.needsRetry=false};
    try {
      if(band==='off' || assisted)return;
      if(track.needsRetry && retry){
        reset();
        if(!solved)return paces.filter(n=>n<pace).at(-1);
        return;
      }
      if(retry && solved)return;
      samples=(samples+(solved?'1':'0')).slice(-10);
      if(samples.length<5)return;
      const correct=samples.split('1').length-1;
      if(correct*100<low*samples.length){
        if(retry && !solved){
          reset();
          return paces.filter(n=>n<pace).at(-1);
        }
        track.needsRetry=true;
        return;
      }
      track.needsRetry=false;
      if(correct*100>high*samples.length && available>0){
        const higher=[...paces,10].find(n=>n>pace);
        if(higher){reset();return higher}
      }
    } finally {
      Object.assign(history,{key:prior,samples,retry:!!track.needsRetry});
    }
  }
  track.needsRetry=history.retry===true;
  return track;
}

export function stageSuggestion({mode,correct,total,distinct,talk,full,band}){
  if(total<5 || correct*100<=paceBounds(band)[1]*total || distinct<4)return '';
  if(mode==='words')return 'recall';
  if((mode==='recall' || mode==='full') && talk)return 'talk';
  if((mode==='recall' || mode==='gap') && full)return 'full';
  return '';
}
