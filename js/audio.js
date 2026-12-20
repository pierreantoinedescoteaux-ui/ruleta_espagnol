// FreePats percussion, original plucked-note cues and plaza arrangement. See docs/SOUND.md.
let ctx, effects, music, timer, on = true;
const samples = new Map();

export function setSound(enabled) {
  on = enabled;
  if (!enabled) {
    effects?.disconnect();
    effects = null;
  }
}

function bus() {
  const output = ctx.createGain();
  output.connect(ctx.destination);
  return output;
}

// Call from a tap. A missing recording leaves the other instruments playable.
export function unlock() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      for (const name of ['conga', 'bongo', 'clave', 'muted', 'maracas']) {
        fetch(new URL('../assets/sounds/' + name + '.wav', import.meta.url))
          .then(response => response.arrayBuffer())
          .then(bytes => ctx.decodeAudioData(bytes))
          .then(buffer => samples.set(name, buffer))
          .catch(() => {});
      }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  } catch { /* Speech and the lesson work without Web Audio. */ }
}

// Named notes trigger recordings. MIDI pitches play a rounded two-part pluck.
function play(output, time, note, volume, length = 0.42, speed = 1) {
  if (typeof note === 'string') {
    if (!samples.has(note)) return;
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = samples.get(note);
    source.playbackRate.value = speed;
    gain.gain.value = volume;
    source.connect(gain).connect(output);
    source.start(time);
    return;
  }
  for (const harmonic of [1, 2]) {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.frequency.value = 440 * 2 ** ((note - 69) / 12) * harmonic;
    const end = time + length / harmonic;
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume / harmonic ** 2, time + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(gain).connect(output);
    osc.start(time);
    osc.stop(end + 0.01);
  }
}

function cue(...notes) {
  if (!on || document.hidden) return;
  unlock();
  if (!ctx) return;
  effects ||= bus();
  const now = ctx.currentTime;
  for (const [delay, note, volume, length] of notes) play(effects, now + delay, note, volume, length);
}

export const sfx = {
  tick: () => cue([0, 'maracas', 0.075]),
  land: () => cue([0, 'muted', 0.23]),
  reveal: () => cue([0, 'bongo', 0.13], [0.11, 'conga', 0.18]),
  good: () => cue([0, 'conga', 0.22], [0, 67, 0.085], [0.105, 72, 0.09], [0.21, 76, 0.075]),
  ok: () => cue([0, 'bongo', 0.17], [0, 64, 0.07], [0.12, 67, 0.075]),
  miss: () => cue([0, 'muted', 0.16]),
  combo: level => cue([0, 'conga', 0.22], [0.26, 'clave', 0.1],
    ...[64, 67, 72, 76].slice(0, 2 + level).map((note, i) => [i * 0.09, note, 0.093])),
  fanfare: () => cue([0, 'conga', 0.24], [0.24, 'bongo', 0.17], [0.36, 'bongo', 0.15],
    [0.6, 'conga', 0.22], [0.84, 'maracas', 0.18], [0.84, 48, 0.12, 1],
    ...[60, 64, 67, 69, 72, 76, 74, 72].map((note, i) => [i * 0.12, note, 0.095, 0.7])),
};

// Eight bars, 3–2 son clave. The bass anticipates the next chord on beat four.
const chords = [[45, 60, 64, 67], [38, 60, 65, 69], [43, 59, 62, 65], [36, 59, 64, 67]];
const melody = [
  [76, 79, 81], [77, 76, 72], [74, 77, 79], [76, 74, 72],
  [72, 76, 79], [81, 79, 77], [74, 71, 67], [72, 76, 79],
];
function arrange(index, time) {
  const bar = Math.floor(index / 8), step = index % 8;
  const [root, ...chord] = chords[bar % 4];
  const hit = (note, volume, length, speed) => play(music, time, note, volume, length, speed);
  if ([0, 3, 6, 10, 12].includes(index % 16)) hit('clave', 0.085);
  hit('maracas', step % 2 ? 0.075 : 0.038, 0, step % 2 ? 1.04 : 0.97);
  if (step === 2) hit('muted', 0.16);
  if (step === 6 || step === 7) hit('conga', 0.18, 0, step === 6 ? 1 : 1.13);
  if (bar % 2 && (step === 1 || step === 4)) hit('bongo', 0.13);
  if (step === 3) hit(root + 7, 0.105, 0.7);
  if (step === 6) hit(chords[(bar + 1) % 4][0], 0.13, 1.25);
  if ([0, 3, 5].includes(step)) chord.forEach(pitch => hit(pitch, 0.035, 0.52));
  const phrase = (bar % 2 ? [0, 2, 4] : [1, 4, 7]).indexOf(step);
  if (phrase >= 0) hit(melody[bar][phrase], 0.062, 0.8);
}

export function stopPlazaMusic() {
  clearInterval(timer);
  music?.disconnect();
  music = null;
}

export function togglePlazaMusic() {
  if (music) { stopPlazaMusic(); return false; }
  unlock();
  if (!ctx || document.hidden) return false;
  music = bus();
  let next = ctx.currentTime + 0.055, step = 0;
  function schedule() {
    const now = ctx.currentTime;
    if (next < now) next = now;
    while (next < now + 0.12) {
      arrange(step, next);
      step = (step + 1) % 64;
      next += 30 / 104;
    }
  }
  schedule();
  timer = setInterval(schedule, 40);
  return true;
}

if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopPlazaMusic();
    effects?.disconnect();
    effects = null;
  }
});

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
