import { eyeButton, masteryButton } from './known.js';
import { wordCue } from './word-cue.js';
import { wordHints } from './word-hints.js';
import { pauseVoice } from './voice-input.js';
import { playAnswer } from './playback.js';
import { hasVoice, speak } from './audio.js';
import { knownCombination } from './measures.js';
import { needsMeaning, observe } from './review.js';

// Give a first meaning in place. This scaffold can never unlock Sprint.
export function introduce(parent, card, st, save, example=true) {
  if (!needsMeaning(st,card) || knownCombination(st,card)) return false;
  const item=card.source || card;
  const lesson=wordCue(item);
  const cue=document.createElement('div');
  cue.className='new-cue';
  const title=document.createElement('strong');
  title.lang='es';
  title.textContent=lesson.full || item.es;
  const text=document.createElement('div');
  text.append(title,' · '+lesson.prompt);
  const hints=wordHints(item);
  if(hints){
    const origin=hints.querySelector('.word-origin');
    if(origin)text.append(origin);
    if(hints.childElementCount)title.append(hints);
  }
  cue.append(text);
  if (!lesson.full && example && item.example && item.translation) {
    const sample=document.createElement('small');
    const spanish=document.createElement('span');
    spanish.textContent=item.example;
    spanish.lang='es';
    sample.append(spanish,' · '+item.translation);
    text.append(sample);
  }
  if (hasVoice()) {
    const button=document.createElement('button');
    button.type='button';
    button.textContent='Écouter';
    button.onclick=()=>{pauseVoice();speak(lesson.full || item.es, st.settings.rate)};
    cue.append(button);
  }
  const known=eyeButton(st,save,item);
  known.textContent='✓ Assez bien';
  const master=masteryButton(st,save,item);
  master.textContent='✓✓ Maîtrisé';
  cue.append(known,master);
  parent.append(cue);
  playAnswer(lesson.full || item.es);
  observe(st,item,'shown');
  save();
  return true;
}

// A batch is the selection size, independent of the ongoing intake setting.
export function batchSizes(available){
  if(!available)return [];
  return [...new Set([5,10].map(size=>Math.min(available,size)))];
}
export function batchButtons(parent,available,choose){
  const row=document.createElement('div');
  row.className='word-batches';
  row.setAttribute('role','group');
  row.setAttribute('aria-label','Ajouter des mots');
  for(const n of batchSizes(available)){
    const button=document.createElement('button');
    button.type='button';
    button.textContent='+ '+n+(n===1?' mot':' mots');
    button.onclick=()=>choose(n);
    row.append(button);
  }
  parent.append(row);
  return row;
}

// Keep the model, potential choices and live mic in distinct phases. The
// existing advance clock respects playback, accessibility and manual pause.
export function afterIntro(parent,choices,respond,recall=false){
  const cue=parent.querySelector('.new-cue');
  if(!cue)return respond();
  if(choices)choices.hidden=true;
  const ready=document.createElement('button');
  ready.type='button';
  ready.className='quiz-next study-ready'+(recall?' flow-ready':'');
  ready.dataset.advance='study';
  ready.textContent=recall?'De mémoire':'À toi';
  ready.onclick=()=>{
    window.speechSynthesis?.cancel();
    cue.remove();
    ready.remove();
    if(choices)choices.hidden=false;
    respond();
  };
  cue.after(ready);
}
