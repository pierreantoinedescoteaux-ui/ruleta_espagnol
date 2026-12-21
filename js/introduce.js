import { wordHints } from './word-hints.js';
import { pauseVoice } from './voice-input.js';
import { playAnswer } from './playback.js';
import { hasVoice, speak } from './audio.js';
import { needsIntro, observe } from './review.js';

// Give a first meaning in place. This scaffold can never unlock Sprint.
export function introduce(parent, card, st, save, example=true) {
  if (!needsIntro(st,card)) return false;
  const item=card.source || card;
  const cue=document.createElement('div');
  cue.className='new-cue';
  const title=document.createElement('strong');
  title.lang='es';
  title.textContent=item.es;
  const text=document.createElement('div');
  text.append(title,' · '+item.fr);
  const hints=wordHints(item);
  if(hints){
    const origin=hints.querySelector('.word-origin');
    if(origin)text.append(origin);
    if(hints.childElementCount)title.append(hints);
  }
  cue.append(text);
  if (example && item.example && item.translation) {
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
    button.onclick=()=>{pauseVoice();speak(item.es, st.settings.rate)};
    cue.append(button);
  }
  parent.append(cue);
  playAnswer(item.es);
  observe(st,item,'shown');
  save();
  return true;
}
