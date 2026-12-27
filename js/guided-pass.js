// A guided pass owns a small list of bilingual identities, never an answer
// transcript. Manual exercises and timed rounds keep their own format.
import { eyeButton } from './known.js';
import { pairIntroductions } from './word-links.js';
import { keyFor } from './stars.js';
import { retired, checksLeft, lessonRecalls, evidenceFor, memoryBand, needsMeaning, observe, availableWord, reviewDate, reviewPriority } from './review.js';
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
    if(!card.fr || seen.has(key) || !needsMeaning(st,card) || knownCombination(st,card))return false;
    seen.add(key);
    return true;
  }));
}
export function expressRate(rate,correct){
  return correct ? Math.min(4,rate+.25) : Math.max(1,rate-.5);
}
export function sizeFor(settings){
  // Standalone drills use the full cap. A pass includes two attempts per
  // meaning plus a short conversation when the topic supports it.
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

export function savePass(st,id,pass){
  const map=st.settings.activePasses={...st.settings.activePasses};
  if(!pass){delete map[id];return}
  const {level,mode,cards,cursor,red,assisted,repair,all,xp=0}=pass;
  map[id]={level,mode,cursor,xp,repair:!!repair,cards:cards.map(lessonKey),
    all:all.map(lessonKey),red:[...red].map(lessonKey),assisted:[...assisted].map(lessonKey)};
}
export function makePass(mode,cards,level,all=cards,repair=false){
  return {mode,cards,level,cursor:0,red:new Set(),assisted:new Set(),all,repair};
}
export function readPass(st,id,scope,mode){
  const row=st.settings.activePasses?.[id];
  if(!row || !['words','recall'].includes(mode) || row.mode!==mode || row.level!==scope.level ||
     !Number.isInteger(row.cursor) || row.cursor<0 || !Array.isArray(row.cards) || !row.cards.length || row.cursor>row.cards.length)return;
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
  const score=100*(pass.cards.length-retry.length)/pass.cards.length;
  const passed=score>=threshold(settings,pass.mode);
  return {retry,score,passed,autoRetry:!passed && !pass.repair};
}

// The study page is deliberately a separate response-free phase. Mark only
// the page actually shown. A gloss in someone else's line is not that page.
export function showStudyPage(parent,pass,st,save,ready,pair,verify=false){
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
      label.textContent='Rappels · Sans coche '+recallNew+' · ✓ '+recallKnown+' · ✓✓ '+recallMastered+' · ∞ 0';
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
    help.meaning=c;help.textContent=c.fr;
    help.setAttribute('aria-label','Traduire et écouter · '+c.fr);
    help.onclick=()=>{markHelp({card:c,es:c.es});observe(st,c,'shown');save()};
    wrap.append(help);
  }
  instruction.closest('.exchange-heading').after(wrap);
}
