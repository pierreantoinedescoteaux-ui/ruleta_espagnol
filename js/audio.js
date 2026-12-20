// Salsa-flavoured game sounds made with WebAudio (no audio files) + Spanish voice via speechSynthesis.
let ctx = null;
let on = true;
export function setSound(v) { on = v; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
// Call from a tap so the browser allows sound later.
export function unlock() { ac(); }

function tone(freq, t0, dur, type = 'sine', vol = 0.3, slideTo = null) {
  const c = ac(); if (!c || !on) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, c.currentTime + t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + t0 + dur);
  g.gain.setValueAtTime(0.0001, c.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + t0 + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.02);
}
// Wood block (clave)
const clave = (t) => { tone(2500, t, 0.06, 'sine', 0.35); tone(1250, t, 0.05, 'triangle', 0.12); };
// Cowbell: two detuned squares
const cowbell = (t, v = 0.12) => { tone(587, t, 0.25, 'square', v); tone(845, t, 0.25, 'square', v); };
// Conga: pitched-down sine
const conga = (t, f = 220, v = 0.4) => tone(f, t, 0.18, 'sine', v, f * 0.6);

export const sfx = {
  tick: () => tone(1800 + Math.random() * 600, 0, 0.025, 'triangle', 0.08),
  land: () => { conga(0, 260); },
  reveal: () => { conga(0, 330, 0.25); conga(0.09, 260, 0.25); },
  // son clave 3-2 feel: three hits
  good: () => { clave(0); clave(0.16); clave(0.32); },
  ok: () => { clave(0); clave(0.2); },
  miss: () => { conga(0, 140, 0.45); },
  combo: (level) => { cowbell(0); cowbell(0.14); [523, 659, 784, 1047].slice(0, 2 + Math.min(level, 2)).forEach((f, i) => tone(f, 0.28 + i * 0.08, 0.22, 'triangle', 0.18)); },
  fanfare: () => {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.11, i === 5 ? 0.6 : 0.16, 'sawtooth', 0.09));
    cowbell(0); cowbell(0.44); cowbell(0.66); clave(0.22); clave(0.55);
  },
};

// ---------- Voice ----------
const RATES = { lent: 0.6, normal: 0.92, natif: 1.2 };
let voice = null;
export function pickVoice() {
  if (!('speechSynthesis' in window)) return null;
  const vs = speechSynthesis.getVoices();
  const pref = ['es-CO', 'es-419', 'es-US', 'es-MX', 'es-AR', 'es'];
  for (const p of pref) {
    const v = vs.find((x) => x.lang.replace('_', '-').startsWith(p));
    if (v) { voice = v; return v; }
  }
  return null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
export const hasVoice = () => 'speechSynthesis' in window;
export function voiceName() { return voice ? `${voice.name} (${voice.lang})` : 'voix espagnole par défaut'; }

export function speak(texts, rate = 'normal') {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  [].concat(texts).forEach((t) => {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = voice ? voice.lang : 'es-CO';
    if (voice) u.voice = voice;
    u.rate = RATES[rate] || 0.92;
    speechSynthesis.speak(u);
  });
}
