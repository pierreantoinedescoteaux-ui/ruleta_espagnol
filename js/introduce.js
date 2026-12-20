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
  cue.append(text);
  if (example && item.example && item.translation) {
    const sample=document.createElement('small');
    sample.textContent=item.example+' · '+item.translation;
    text.append(sample);
  }
  if (hasVoice()) {
    const button=document.createElement('button');
    button.type='button';
    button.textContent='Écouter';
    button.onclick=()=>speak(item.es, st.settings.rate);
    cue.append(button);
  }
  parent.append(cue);
  observe(st,item,'shown');
  save();
  return true;
}
