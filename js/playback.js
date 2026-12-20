import { speak } from './audio.js';
import { pauseVoice } from './voice-input.js';

let state;
export function setupPlayback(st) { state = st; }

// Use live preferences, including edits made inside an open exercise.
export function playAnswer(text) {
  if (!state?.settings.autoplay || !text) return;
  pauseVoice();
  speak(text, state.settings.rate);
}
