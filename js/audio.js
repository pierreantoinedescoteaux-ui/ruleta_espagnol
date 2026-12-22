// FreePats percussion, original plucked-note cues and plaza arrangement. See docs/SOUND.md.
let ctx, effects, vocal, track, timer, on = true;
let sessionEnabled = false, volume = 0.6, mic = false, recording = false, armed = false;
const browser = typeof window !== 'undefined' ? window : {};
const hidden = () => typeof document !== 'undefined' && document.hidden;
export const voicing = () => browser.speechSynthesis?.speaking || browser.speechSynthesis?.pending;
const muted = () => hidden() || mic || voicing();
// Keep Sprint's pulse behind narration and recognition. A deliberate
// recording (pronunciation comparison) still needs a quiet room.
function musicLevel(speaking=voicing()) {
  if (hidden() || recording || (speaking && track.mode!=='sprint')) return 0;
  return volume * track.mix * (speaking ? .36 : mic ? .5 : 1);
}
function setLevel(level) {
  if(track.level===level)return;
  const gain=track.output.gain;
  if(level && track.level!=null && gain.setTargetAtTime){
    gain.setTargetAtTime(level,ctx.currentTime,.035);
  }else{
    gain.cancelScheduledValues?.(ctx.currentTime);
    gain.value=level;
  }
  track.level=level;
}

// Some mobile browsers interrupt Web Audio when they change input routes.
// Try once per interruption, then only on a gesture or a mic transition.
// Keep the same context, clock and band instead of restarting the track.
let triedResume = false;
function resumeAudio(retry=false) {
  if (ctx.state !== 'interrupted' && ctx.state !== 'suspended') {
    triedResume = false;
    return;
  }
  if (hidden() || (triedResume && !retry)) return;
  triedResume = true;
  try { ctx.resume().catch(()=>{}); } catch { /* The OS may own audio focus. */ }
}
// One list powers preload, lesson captions and the audio check in settings.
export const recordings = [
  ['¡Genial!', 'Génial !', 'great'], ['¡Bien!', 'Bien !', 'good'],
  ['¡Bravo!', 'Bravo !', 'super'], ['¡Perfecto!', 'Parfait !', 'perfect'],
  ['¡Felicidades!', 'Félicitations !', 'congratulation'],
  ['¡Maravilloso!', 'Merveilleux !', 'awesome'],
];
const samples = new Map(), loading = new Map();
const notes = [36,40,45,48,53,60,64,67,72,76,79];

// A scheduled milestone holds only automatic advancement. Model playback
// may start later in the answer handler, before the reward is ready to play.
let reservation, playback = 0, playingUntil = 0;
export function reservePraise() {
  const ticket = {until:Date.now()+7500};
  reservation = ticket;
  return ()=>{ if (reservation===ticket) reservation=null; };
}
export function rewardBusy() {
  return on && !mic && !hidden() &&
    (Date.now() < reservation?.until || Date.now() < playingUntil);
}

// Keep recorded praise independent of the music transport and its cues.
export function stopPraise() {
  playback++;
  playingUntil = 0;
  vocal?.disconnect();
  vocal = null;
}

function clearEffects() {
  stopPraise();
  effects?.disconnect();
  effects = null;
}

let voiceRewards=false;
export const spokenCheers=()=>voiceRewards;
export function configureAudio(settings) {
  voiceRewards=settings.spokenCheers===true;
  setSound(settings.sound !== false);
  sessionEnabled = settings.sessionMusic === true;
  if (!sessionEnabled) stopSessionMusic();
  volume = Number.isFinite(settings.musicVolume) ? Math.max(0, Math.min(100, settings.musicVolume)) / 100 : 0.6;
  if (track) setLevel(musicLevel());
}

export function setSound(enabled) {
  on = enabled;
  if (!enabled) {
    clearEffects();
    pauseSprintMusic();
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
      const instruments = ['conga', 'bongo', 'clave', 'muted', 'maracas', ...notes.map(n => 'nylon'+n)];
      const voices = recordings.map(([,,name])=>'cheers/'+name);
      for (const name of [...voices,...instruments]) {
        const decoded = fetch(new URL('../assets/sounds/' + name + '.wav', import.meta.url))
          .then(response => response.arrayBuffer())
          .then(bytes => ctx.decodeAudioData(bytes))
          .then(buffer => samples.set(name, buffer))
          .catch(() => {})
          .finally(()=>loading.delete(name));
        loading.set(name, decoded);
      }
    }
    resumeAudio(true);
  } catch { /* Speech and the lesson work without Web Audio. */ }
}

// A lesson may use speech exclusively until the first correct answer.
// Decode on the opening gesture so that the first cheer is ready on mobile.
function warm() {
  if (hidden()) return;
  if (!ctx && on) unlock();
  else if (track && musicLevel()) resumeAudio(true);
}
browser.addEventListener?.('click', warm, true);

// MIDI pitches use the closest recorded string. Percussion keeps its native pitch.
function play(output, time, note, volume, length = 0.42, speed = 1) {
  const pitched = typeof note === 'number';
  const base = pitched && notes.reduce((a,b) => Math.abs(note-a) <= Math.abs(note-b) ? a : b);
  const buffer = samples.get(pitched ? 'nylon'+base : note);
  if (!buffer) return;
  const source = ctx.createBufferSource(), gain = ctx.createGain();
  source.buffer = buffer;
  source.playbackRate.value = pitched ? 2 ** ((note - base) / 12) : speed;
  if (pitched) {
    const level = volume * 1.55;
    gain.gain.setValueAtTime(level,time);
    gain.gain.setValueAtTime(level,time + length * .55);
    gain.gain.exponentialRampToValueAtTime(.0001,time + length);

  } else gain.gain.value = volume;
  source.connect(gain).connect(output);
  source.start(time);
  if(pitched) source.stop(time + length + .01);
  return source;
}

function cue(...notes) {
  if (!on || muted()) return;
  unlock();
  if (!ctx) return;
  effects ||= bus();
  const now = ctx.currentTime;
  for (const [delay, note, volume, length] of notes) play(effects, now + delay, note, volume, length);
}

export const sfx = {
  async praise(name) {
    if (!on || muted()) return false;
    unlock();
    if (!ctx) return false;
    stopPraise();
    const id=playback, clip='cheers/'+name;
    // A first answer or an immediate settings audition can outrun decoding.
    // Give an interrupted phone a brief chance to restore its audio route.
    playingUntil=Date.now()+850;
    if (loading.has(clip)) {
      let timer;
      await Promise.race([loading.get(clip),new Promise(resolve=>{timer=setTimeout(resolve,650);})]);
      clearTimeout(timer);
    }
    while (id===playback && ['suspended','interrupted'].includes(ctx.state) && Date.now()<playingUntil) {
      await new Promise(resolve=>setTimeout(resolve,50));
    }
    if (id!==playback) return false;
    playingUntil=0;
    if (!on || muted() || (ctx.state && ctx.state!=='running')) return false;
    if (!samples.has(clip)) {
      cue([0,'bongo',.14],[0,67,.08],[.12,72,.08],[.24,'clave',.09]);
      return false;
    }
    vocal=bus();
    const source=play(vocal,ctx.currentTime,clip,.64);
    // onended normally releases at the exact final frame. A bounded fallback
    // avoids a stuck lesson if the OS interrupts the context during a clip.
    playingUntil=Date.now()+(source.buffer.duration || 1.4)*1000+350;
    source.onended=()=>{ if (id===playback) stopPraise(); };
    return true;
  },
  tick: () => cue([0, 'maracas', 0.075]),
  land: () => cue([0, 'muted', 0.23]),
  reveal: () => cue([0, 'bongo', 0.13], [0.11, 'conga', 0.18]),
  good: () => cue([0, 'conga', 0.22], [0, 67, 0.085], [0.105, 72, 0.09], [0.21, 76, 0.075]),
  ok: () => cue([0, 'bongo', 0.17], [0, 64, 0.07], [0.12, 67, 0.075]),
  miss: () => cue([0, 'muted', 0.16]),
  combo: level => cue([0, 'conga', 0.22], [0.26, 'clave', 0.1],
    ...[64, 67, 72, 76].slice(0, 2 + level).map((note, i) => [i * 0.09, note, 0.093])),
  dance: stage => {
    // One short answer to the dancer's step. Never queue a late effect
    // behind a spoken answer or let it spill into the next microphone turn.
    if (!on || muted()) return;
    clearEffects();
    const turn = stage === 'turn';
    const phrase = stage === 'solo' ? [64, 67, 72] : turn ? [76, 79, 77, 74, 72] : [72, 76, 74, 79];
    const offsets = [0, .133, .4, .533, .667];
    cue([0, 'conga', .17], [.4, 'clave', .08],
      ...phrase.map((note,i) => [offsets[i], note, .072, i === phrase.length-1 ? .35 : .22]),
      ...(stage==='solo' ? [] : [[.267, 'bongo', .11], [.533, 'maracas', .08]]),
      ...(turn ? [[.667,48,.095,.36],[.667,64,.045,.33]] : []));
  },
  fanfare: () => finale(false),
  gate: () => finale(true),
};

// Replace any overlapping last-answer cue with one ending.
function finale(gate) {
  clearEffects();
  const motif = gate ? [67, 72, 76, 79, 76, 74, 72] : [67, 72, 76, 72];
  const end = (motif.length - 1) * 0.14;
  cue([0, 'conga', 0.24], [0.21, 'bongo', 0.18], [end, 'maracas', 0.15],
    [end, 48, 0.13, 1.1], [end, 64, 0.055, 1], [end, 67, 0.06, 1.1],
    ...motif.map((note, i) => [i * 0.14, note, 0.09, i === motif.length - 1 ? 1 : 0.48]),
    ...(gate ? [[0.42, 'clave', 0.15], [0.56, 'muted', 0.2], [0.7, 'bongo', 0.17], [end, 'conga', 0.25]] : []));
}

// Eight bars of call and response. The bass anticipates the next chord on beat four.
const chords = [[45, 60, 64, 67], [38, 60, 65, 69], [43, 59, 62, 65], [36, 59, 64, 67]];
const melody = [
  [76, 79, 81], [77, 76, 72], [74, 77, 79], [76, 74, 72],
  [72, 76, 79], [81, 79, 77], [74, 71, 67], [72, 76, 79],
];
// The second eight bars answer the first over the same son clave and harmony.
const response = [
  [72, 76, 79], [77, 81, 76], [74, 71, 74], [76, 72, 67],
  [69, 72, 76], [77, 76, 72], [71, 74, 77], [76, 74, 72],
];
// Carte keeps the plaza's chords and pulse. Give the guitar room between
// short phrases. Each row is one bar of eighths, with zero for a rest.
const mapTune = [
  [0,0,72,76,0,79,0,76], [77,0,0,74,0,72,0,0],
  [0,71,0,74,0,0,77,79], [76,0,0,74,72,0,0,0],
  [0,0,69,72,0,76,0,0], [0,77,0,76,0,74,0,72],
  [71,0,0,67,0,71,74,0], [72,0,0,0,0,0,0,0],
  [0,76,0,79,0,81,0,0], [0,77,0,74,0,76,77,0],
  [79,0,0,77,0,74,0,71], [72,0,0,76,0,0,0,0],
  [0,72,0,71,0,69,0,0], [0,0,69,72,0,74,0,0],
  [0,71,0,74,0,77,76,74], [72,0,0,0,0,0,0,0],
];
let onMap = false, worldBeat = 0;
function arrange({ output, mode, points, index }, time) {
  const bar = Math.floor(index / 8) % 8, step = index % 8;
  const answer = index >= 64 && mode !== 'session';
  const [root, ...chord] = chords[bar % 4];
  const hit = (note, gain, length, speed) => play(output, time, note, gain, length, speed);
  const world = mode === 'world', sprint = mode === 'sprint';
  if (world && onMap) {
    const line = mapTune[Math.floor(index / 8)];
    const pitch = line[step];
    if (step === 0) hit(root, .115, 1.2);
    if (step === 5) hit(root + 7, .075, .68);
    if (step === 1 || step === 4) {
      const notes = step === 1 ? chord : [chord[2], chord[1]];
      notes.forEach((n,i) => play(output, time + .028*i, n, step === 1 ? .042 : .03, .75));
    }
    if (pitch) play(output, time + .012, pitch, step % 2 ? .072 : .081,
      line[step+1] ? .29 : step === 7 ? .5 : .96);
    if ([0,3,6,10,12].includes(index % 16)) hit('clave', .042);
    if (step === 6) hit('conga', .115);
    if (step === 2) hit('muted', .075);
    if (answer && step % 2) hit('maracas', .038);
    return;
  }
  // Leave space in the opening bars and build sustained progress into the arrangement.
  const layers = world ? [1, 2, 3, 3, 4, 4, 4, 2][bar] : points;
  if ([0, 3, 6, 10, 12].includes(index % 16)) hit('clave', 0.09);
  if (layers >= 1) {
    if (step === 2) hit('muted', 0.16);
    if (step === 6 || step === 7) hit('conga', 0.2, 0, step === 6 ? 1 : 1.13);
    if (sprint && step === 0) hit('conga', 0.18);
  }
  if (layers >= 2 || world) {
    if (step === 3) hit(root + 7, 0.115, 0.7);
    if (step === 6) hit(chords[(bar + 1) % 4][0], 0.14, 1.25);
  }
  if (layers >= 3) hit('maracas', step % 2 ? 0.085 : 0.038, 0, step % 2 ? 1.04 : 0.97);
  if (layers >= 4) {
    if ((answer ? [1, 5] : [1, 4]).includes(step)) hit('bongo', 0.15);
    if (answer && bar % 2 && step === 7) hit('bongo', .10, 0, 1.19);
  }
  if (!sprint || layers >= 4) {
    const accents = answer ? [1, 4, 7] : [0, 3, 5];
    if (step === accents[0] || (layers >= 3 && accents.includes(step))) {
      chord.forEach((pitch, i) => play(output, time + i * 0.018, pitch, 0.035, step ? 0.45 : 1.1));
    }
  }
  if (world) {
    const phrase = ((bar % 2 === 1) !== answer ? [0, 2, 4] : [1, 4, 7]).indexOf(step);
    if (phrase >= 0) hit((answer ? response : melody)[bar][phrase], 0.07, 0.92);
  }
}

function prepareSpeech() {
  clearEffects();
  if (track) setLevel(musicLevel(true));
}

export function setMicActive(active, {recording: capture=false}={}) {
  mic = active;
  recording = active && capture;
  if (active) {
    clearEffects();
    if (voicing()) browser.speechSynthesis.cancel();
  }
  if (track) {
    const level = musicLevel();
    setLevel(level);
    if (level) resumeAudio(true);
  }
}

function schedule() {
  if (!track) return;
  // Query the browser so external speech cancellation also releases the mute.
  const level = musicLevel();
  const silent = level === 0;
  if (silent) {
    setLevel(0);
    if (muted()) clearEffects();
    // Keep the beat aligned even if the learner muted the volume.
    if (track.mode !== 'sprint' || hidden()) return;
  } else {
    setLevel(level);
    resumeAudio();
  }
  const now = ctx.currentTime;
  if (track.next < now) track.next = now;
  while (track.next < now + 0.12) {
    if (!silent) arrange(track, track.next);
    track.index = (track.index + 1) % 128;
    const bpm = track.mode === 'world' ? 104 : track.mode === 'session' ? 90
      : 96 + 4 * track.points;
    track.next += 30 / bpm;
  }
}

function stopTrack(mode) {
  if (!track || (mode && mode !== track.mode)) return;
  if (track.mode === 'world') worldBeat = track.index;
  clearInterval(timer);
  track.output.disconnect();
  track = null;
}

// Preserve the next beat across an explicit pause or OS visibility change.
// Only leaving Sprint or deliberately replaying it clears this position.
let sprintBeat=0;
function startTrack(mode, points) {
  if (hidden()) return false;
  if (track?.mode === mode) {
    track.points = Math.max(track.points, points);
    return true;
  }
  stopTrack();
  unlock();
  if (!ctx) return false;
  const mix = {world: 1, session: 0.4, sprint: 1}[mode];
  const index = mode === 'world' ? worldBeat : mode === 'sprint' ? sprintBeat : 0;
  track = { mode, mix, points, output: bus(), next: ctx.currentTime + 0.055, index };
  schedule();
  timer = setInterval(schedule, 40);
  return true;
}

// A saved music preference cannot override browser autoplay restrictions.
function disarm() {
  if (!armed) return;
  armed = false;
  for (const event of ['click', 'keydown']) browser.removeEventListener(event, activate, {capture: true});
}
function activate() {
  disarm();
  startTrack('world', 0);
}
export function startPlazaMusic(view = 'home') {
  onMap = view === 'map';
  if (hidden() || !(browser.AudioContext || browser.webkitAudioContext)) return false;
  if (browser.navigator?.userActivation?.hasBeenActive === false && !ctx) {
    armed = true;
    for (const event of ['click', 'keydown']) browser.addEventListener(event, activate, {capture: true});
    return true;
  }
  disarm();
  return startTrack('world', 0);
}
export function stopPlazaMusic() {
  disarm();
  stopTrack('world');
}
export function togglePlazaMusic() {
  if (armed || track?.mode === 'world') { stopPlazaMusic(); return false; }
  return startPlazaMusic();
}

export function startSessionMusic(points = 0) {
  disarm();
  return sessionEnabled && startTrack('session', points);
}
export function stopSessionMusic() { stopTrack('session'); }
// A layer change updates the running arrangement without resetting the beat.
export function startSprintMusic(layers) {
  disarm();
  return on && startTrack('sprint', layers);
}
export function pauseSprintMusic() {
  if(track?.mode==='sprint')sprintBeat=track.index;
  stopTrack('sprint');
}
export function stopSprintMusic() {
  stopTrack('sprint');
  sprintBeat=0;
}

if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => {
  if (hidden()) {
    disarm();
    if(track?.mode==='sprint')pauseSprintMusic();
    else stopTrack();
    clearEffects();
    browser.speechSynthesis?.cancel();
  }
});

// ---------- Voice ----------
const RATES = { lent: 0.6, normal: 0.92, natif: 1.2 };
let voice = null;
export function pickVoice() {
  if (!('speechSynthesis' in browser)) return null;
  const vs = browser.speechSynthesis.getVoices();
  const pref = ['es-CO', 'es-419', 'es-US', 'es-MX', 'es-AR', 'es'];
  for (const p of pref) {
    const v = vs.find((x) => x.lang.replace('_', '-').startsWith(p));
    if (v) { voice = v; return v; }
  }
  return null;
}
if ('speechSynthesis' in browser) { pickVoice(); browser.speechSynthesis.onvoiceschanged = pickVoice; }
export const hasVoice = () => 'speechSynthesis' in browser;
export function voiceName() { return voice ? `${voice.name} (${voice.lang})` : 'voix espagnole par défaut'; }

export function speak(texts, rate = 'normal') {
  if (!hasVoice() || mic || hidden()) return;
  prepareSpeech();
  browser.speechSynthesis.cancel();
  [].concat(texts).forEach((t) => {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = voice ? voice.lang : 'es-CO';
    if (voice) u.voice = voice;
    u.rate = RATES[rate] || 0.92;
    browser.speechSynthesis.speak(u);
  });
}
