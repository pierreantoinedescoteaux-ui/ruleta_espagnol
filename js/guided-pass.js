// A guided pass owns a small list of bilingual identities, never an answer
// transcript. Manual exercises and timed rounds keep their own format.
import { meaningLabel } from './word-building.js';
import { eyeButton } from './known.js';
import { pairIntroductions } from './word-links.js';
import { keyFor } from './stars.js';
import { retired, checksLeft, lessonRecalls, evidenceFor, memoryBand, needsMeaning, observe, availableWord, reviewDate, reviewPriority } from './review.js';
import { lessonStage, priorProduction, wordLesson, wordContext } from './word-lesson.js';
import { roundLength } from './rounds.js';
import { reviewMix } from './practice-plan.js';
import { wordCue } from './word-cue.js';
import { playAnswer } from './playback.js';
import { hasVoice, speak } from './audio.js';
import { pauseVoice } from './voice-input.js';
import { knownCombination } from './measures.js';
import { sentenceCards } from './sentence-memory.js';

const valid=(n,choices,fallback)=>choices.includes(n)?n:fallback;
const lessonKey=c=>keyFor(c.source||c);
// Explicit discovery is independent of the normal review mix and its pace.
export function newTargets(st,items){
  const seen=new Set();
  return pairIntroductions(items.filter(card=>{
    const key=lessonKey(card);
    if(!card.fr || seen.has(key) || !needsMeaning(st,card) || !availableWord(st,card) || priorProduction(st,card))return false;
    seen.add(key);
    return true;
  }));
}
export function expressRate(rate,correct){
  return correct ? Math.min(4,rate+.25) : Math.max(1,rate-.5);
}
export function sizeFor(settings){
  // Size of the starting selection for the review mix. The live lesson
  // counts actual questions and can introduce additional groups.
  return ({5:4,10:6,15:8,20:10,30:15})[roundLength(settings)];
}
export function threshold(settings,mode){
  return mode==='words'?valid(settings.choiceGoal,[70,80,90],80):valid(settings.recallGoal,[60,75,90],75);
}
export function eligibleWord(st,c,mode,now=Date.now()){
  const e=evidenceFor(st,c);
  if(checksLeft(st,e))return mode==='recall';
  return availableWord(st,c,now) && (!e.known || e.missed || mode==='recall');
}

// Prune only unattempted cards, including a saved pass reopened after book edits.
export function skipKnown(pass,st){
  const drop=new Set(pass.cards.slice(pass.cursor).filter(c=>!eligibleWord(st,c,pass.mode)));
  if(!drop.size)return false;
  pass.cards=pass.cards.filter(c=>!drop.has(c));
  pass.all=pass.all.filter(c=>!drop.has(c) || checksLeft(st,evidenceFor(st,c)));
  for(const c of drop)pass.assisted.delete(c);
  return true;
}

export function selectBatch(st,{cards,pace=4,priority}, {recent=[],lastScore,now=Date.now(),random=Math.random,onlyReview=false}={}){
  const distinct=[...new Map(cards.map(c=>[lessonKey(c),c])).values()];
  const old=new Set(recent.map(lessonKey));
  const pool=distinct.filter(c=>onlyReview || priority?.(c)!==0 || reviewDate(st,c)<=now).filter(c=>eligibleWord(st,c,onlyReview?'recall':'words',now)).filter(c=>!old.has(lessonKey(c)));
  const fresh=[],seen=[];
  for(const c of pool)(needsMeaning(st,c)?fresh:seen).push(c);
  const size=Math.min(sizeFor(st.settings),onlyReview?seen.length:pool.length);
  const weak=c=>!!(evidenceFor(st,c).missed ?? st.wordReview?.[lessonKey(c)]?.missed);
  const due=c=>reviewDate(st,c)<=now;
  // Having one weak word out of two doesn't mean a subject is exhausted.
  // Adjust against seen items, never against the entire dictionary.
  const trouble=seen.filter(weak).length;
  const pressure=trouble/Math.max(4,seen.length);
  const score=Number.isFinite(lastScore) && lastScore>=0 && lastScore<=100 ? lastScore : 100;
  const debt=score<60 || pressure>=.5 ? .75 : score<80 || pressure>=.25 ? .5 : 0;
  const share=valid(st.settings?.reviewShare,[0,10,25,50,75],25)/100;
  // Zero excludes review while this unit still has unseen material.
  if(!onlyReview && !share && fresh.length)return pairIntroductions(fresh).slice(0,size);

  const base=share===.1 ? .9 : Math.min(.875, Math.max(.125,1-share+(pace-4)*.055));
  // A fast four-item pass can otherwise round up to four new words, even
  // with something due. Fill either shortfall from the other side.
  const target=Math.round(size*Math.min(base,1-debt));
  const maxFresh=Math.min(fresh.length,seen.length?size-1:size);
  const quota=onlyReview ? 0 : Math.min(maxFresh,Math.max(size-seen.length,target));
  const reviews=reviewMix(seen,{settings:st.settings,
    size:size-quota,weak,due,dueAt:c=>reviewDate(st,c),random,
    // Cooldown lowers priority but cannot qualify a new word for a
    // retention check. Only the retained band crosses the 70-point cutoff.
    strength:c=>memoryBand(st,c,now)===3 ? 90 : Math.min(69,75-reviewPriority(st,c.source || c,now)*8)
  });
  const ordered=pairIntroductions(fresh).slice(0,quota).concat(reviews);
  for(let i=ordered.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [ordered[i],ordered[j]]=[ordered[j],ordered[i]];
  }
  const paired=pairIntroductions(ordered.filter(c=>fresh.includes(c)));
  return ordered.map(c=>fresh.includes(c)?paired.shift():c);
}

// The first page follows the guided review mix. Future pages prefer
// this level before borrowing fresh words from the same unit.
export function guidedLesson(st,scope,pace,saved,lastScore){
  const here=scope.cards.filter(c=>{
    const stage=lessonStage(st,c);
    return stage && !(stage==='new' && scope.priority?.(c)===0);
  });
  const later=(scope.later || []).filter(c=>lessonStage(st,c)==='new');
  const checks=here.filter(c=>lessonStage(st,c)==='check');
  const seed=saved?.cards || checks.concat(selectBatch(st,{...scope,cards:here,priority:null},{lastScore})).slice(0,4);
  const reserve=pairIntroductions(here).concat(later);
  const lesson=wordLesson(st,seed,{reserve,pace,history:saved?.history});
  const group={...makePass('words',lesson.cards,scope.level),...saved,
    rolling:true,cards:lesson.cards,all:lesson.cards,history:lesson.snapshot()};
  return {group,lesson};
}

// The position in a mixed lesson counts answers, not distinct cards.
// Persist just the bilingual identities, spacing and aggregate counters.
function restoreLesson(row,scope){
  const {cursor,level,cards,xp,right,red,history}=row;
  if(row.mode!=='words' || cursor>30 || !history || !Number.isInteger(right) || right<0 || right>cursor)return;
  const pool=new Map(scope.cards.concat(scope.later || []).map(c=>[lessonKey(c),c]));
  if(cards.length>pool.size || new Set(cards).size!==cards.length || cards.some(k=>!pool.has(k)))return;
  const lookup=k=>pool.get(k);
  if(history.cap!==undefined && (roundLength({spins:history.cap})!==history.cap || cursor>history.cap))return;
  const {last,failures,parked,introduced}=history;
  for(const keys of [parked,introduced,red]){
    if(!Array.isArray(keys) || keys.length>cards.length || new Set(keys).size!==keys.length || keys.some(k=>!cards.includes(k)))return;
  }
  for(const list of [last,failures]){
    if(!Array.isArray(list) || list.length>cursor || list.some(p=>!Array.isArray(p) || p.length!==2 ||
      !cards.includes(p[0]) || !Number.isInteger(p[1]) || p[1]<1 || p[1]>cursor) || new Map(list).size!==list.length)return;
  }
  const used=new Map(last);
  if(cursor && !last.some(([,n])=>n===cursor) || red.some(k=>!used.has(k)) || failures.some(([k])=>!used.has(k)))return;
  if(!Array.isArray(row.errors) || row.errors.length>cursor || row.errors.some(e=>!Array.isArray(e) ||
    e.length!==2 || !used.has(e[0]) || typeof e[1]!=='boolean'))return;
  const errors=row.errors.map(([k,context])=>{
    const card=lookup(k),sentence=context && wordContext(card);
    return {card,es:sentence?.example || card.es,fr:sentence?.translation || card.fr};
  });
  const mapped=list=>new Map(list.map(([k,n])=>[lookup(k),n]));
  const turns={cap:history.cap,turns:cursor,last:mapped(last),failures:mapped(failures),
    parked:new Set(parked.map(lookup)),introduced:new Set(introduced.map(lookup))};
  const decisions=Array.isArray(row.decisions)?row.decisions.slice(0,2).filter(k=>typeof k==='string' && /^[a-z-]{1,50}$/.test(k)):[];
  return {...makePass('words',cards.map(lookup),level),rolling:true,history:turns,cursor,right,errors,
    ...(decisions.length?{decisions}:{}),
    red:new Set(red.map(lookup)),xp:Number.isInteger(xp) && xp>=0 && xp<=5*cursor?xp:0};
}

export function savePass(st,id,pass){
  const map=st.settings.activePasses={...st.settings.activePasses};
  if(!pass){delete map[id];return}
  const {level,mode,cards,cursor,red,assisted,repair,all,xp=0}=pass;
  if(pass.rolling){
    const {last,failures,parked,introduced}=pass.history;
    const pairs=map=>[...map].map(([card,n])=>[lessonKey(card),n]);
    map[id]={level,mode,cursor,xp,...(pass.decisions?.length?{decisions:pass.decisions}:{}),right:pass.right || 0,rolling:true,cards:cards.map(lessonKey),red:[...red].map(lessonKey),
      errors:(pass.errors || []).map(({card,es})=>[lessonKey(card),es!==card.es]),
      history:{cap:pass.history.cap,last:pairs(last),failures:pairs(failures),parked:[...parked].map(lessonKey),introduced:[...introduced].map(lessonKey)}};
    return;
  }
  map[id]={level,mode,cursor,xp,repair:!!repair,cards:cards.map(lessonKey),
    all:all.map(lessonKey),red:[...red].map(lessonKey),assisted:[...assisted].map(lessonKey)};
}
export function makePass(mode,cards,level,all=cards,repair=false){
  return {mode,cards,level,cursor:0,red:new Set(),assisted:new Set(),all,repair};
}
export function readPass(st,id,scope,mode){
  const row=st.settings.activePasses?.[id];
  if(!row || !['words','recall'].includes(mode) || row.mode!==mode || row.level!==scope.level ||
     !Number.isInteger(row.cursor) || row.cursor<0 || !Array.isArray(row.cards) || !row.cards.length)return;
  if(row.rolling===true)return restoreLesson(row,scope);
  if(row.cursor>row.cards.length)return;
  const byId=new Map(scope.cards.map(c=>[lessonKey(c),c]));
  for(const keys of [row.cards,row.all,row.red,row.assisted]){
    if(!Array.isArray(keys) || keys.length>15 || new Set(keys).size!==keys.length || keys.some(k=>!byId.has(k)))return;
  }
  if(row.cards.some(k=>!row.all.includes(k)) || row.red.some(k=>!row.cards.slice(0,row.cursor).includes(k)) ||
      row.assisted.some(k=>!row.cards.includes(k)))return;
  const lookup=k=>byId.get(k);
  return {...makePass(mode,row.cards.map(lookup),row.level,row.all.map(lookup),row.repair),
    xp:Number.isInteger(row.xp) && row.xp>=0 && row.xp<=5*row.cursor ? row.xp : 0,
    cursor:row.cursor,red:new Set(row.red.map(lookup)),assisted:new Set(row.assisted.map(lookup))};
}
export function markPass(pass,card,outcome,solved){
  if(!pass || pass.cards[pass.cursor]!==card)return;
  if(!solved)pass.red.add(card);
  else if(pass.mode==='recall' && outcome!=='right')pass.assisted.add(card);
  pass.cursor++;
}
export function passResult(pass,settings){
  const retry=pass.cards.filter(c=>pass.red.has(c)||pass.assisted.has(c));
  const score=pass.rolling?100*(pass.right || 0)/Math.max(1,pass.cursor):100*(pass.cards.length-retry.length)/pass.cards.length;
  const passed=score>=threshold(settings,pass.mode);
  return {retry,score,passed,autoRetry:!pass.rolling && !passed && !pass.repair};
}

// The study page is deliberately a separate response-free phase. Mark only
// the page actually shown. A gloss in someone else's line is not that page.
export function showStudyPage(parent,pass,st,save,ready,pair,verify=false,discover=0){
  const upcoming=pass.cards.slice(pass.cursor);
  if(pair && pass.compared)return false;
  const fresh=pair || upcoming.filter(c=>needsMeaning(st,c) && !knownCombination(st,c)).slice(0,4);
  if(pair)pass.compared=true;
  if(!fresh.length)return false;
  parent.dataset.task='study';
  const block=document.createElement('section');
  block.className='pass-preview';
  const label=document.createElement('div');
  label.className='quiz-label';
  label.textContent=pair?'À distinguer':'✓ Assez bien · ✓✓ Maîtrisé · ∞ Sans rappel';
  if(verify){
    function refresh(){
      const {recallNew,recallKnown,recallMastered}=lessonRecalls(st.settings);
      const tip=document.createElement('strong');
      tip.textContent=discover>fresh.length
        ? fresh.length+' sur '+discover+' à découvrir · déjà connu ? ○'
        : 'Déjà connu ? Touche le cercle ○';
      label.classList.add('study-hint');
      label.replaceChildren(tip,'Rappels · ○ '+recallNew+' · ✓ '+recallKnown+' · ✓✓ '+recallMastered+' · ∞ 0');
      for(const card of fresh){
        const e=evidenceFor(st,card);
        if(e.known && !retired(e) && (e.mastered?recallMastered:recallKnown))e.verify=true;
        else delete e.verify;
      }
    }
    refresh();
    block.addEventListener('recall-settings',refresh);
  }
  block.append(label);
  for(const card of fresh){
    const cue=wordCue(card);
    const term=cue.full || card.es;
    const row=document.createElement('div');
    const copy=document.createElement('div'),es=document.createElement('b');
    es.lang='es';es.textContent=term;
    const fr=document.createElement('span');
    fr.textContent=cue.prompt;
    copy.append(es,fr);row.append(copy);
    if(hasVoice()){
      const audio=document.createElement('button');
      audio.type='button';
      audio.setAttribute('aria-label','Écouter · '+term);
      audio.innerHTML='<svg width="23" height="23" aria-hidden="true"><use href="assets/symbols.svg#speaker-high"/></svg>';
      audio.onclick=()=>{pauseVoice();speak(term,st.settings.rate)};
      row.append(audio);
    }
    const saveMark=()=>{
      if(verify)block.dispatchEvent(new Event('recall-settings'));
      save();
    };
    row.append(eyeButton(st,saveMark,card));
    block.append(row);
    observe(st,card,'shown');
    if(pass.mode==='recall')pass.assisted.add(card);
  }
  const go=document.createElement('button');
  go.type='button';
  go.className='quiz-next study-ready';
  go.dataset.advance='study';
  go.dataset.studySize=String(fresh.length);
  go.textContent=upcoming.some(c=>needsMeaning(st,c))?'Suite':'À toi';
  go.onclick=()=>{window.speechSynthesis?.cancel();ready()};
  const footer=document.createElement('footer');
  footer.append(go);
  block.append(footer);
  parent.append(block);
  save();
  playAnswer(fresh.map(c=>wordCue(c).full || c.es).join('. '));
  return true;
}

export function studyHelp(st,save,instruction,turn,markHelp){
  const options=turn.target==null ? turn.options : [turn.options[turn.target]];
  const seen=new Set();
  const targets=options.flatMap(o=>o?.es?sentenceCards(st,o.es):[]).filter(c=>{
    if(!needsMeaning(st,c)||knownCombination(st,c)||seen.has(lessonKey(c)))return false;
    seen.add(lessonKey(c));return true;
  });
  if(!targets.length)return;
  const wrap=document.createElement('div');
  wrap.className='study-terms';
  for(const c of targets.slice(0,3)){
    const help=document.createElement('button');
    help.type='button';help.dataset.studyTerm='';
    help.meaning=c;help.textContent=meaningLabel(c);
    help.setAttribute('aria-label','Traduire et écouter · '+help.textContent);
    help.onclick=()=>{markHelp({card:c,es:c.es});observe(st,c,'shown');save()};
    wrap.append(help);
  }
  instruction.closest('.exchange-heading').after(wrap);
}
