// The three recordings share the same 32 bars and the same rubato curve.
// A fraction of a loop therefore identifies the same moment in each take.
const tempo = [99,104,104,102,108,109,108,100,110,111,111,112,110,110,107,101,
  111,113,113,113,112,112,107,97,103,108,108,106,104,101,100,98];
const roots = [40,42,43,48,45,47,40,47,40,42,43,48,45,50,43,50,
  43,48,47,50,40,48,45,47,40,42,43,48,45,47,40,47];
const pulse = [];
let seconds = 0;
for (const bpm of tempo) {
  for (let i=0; i<6; i++) {
    pulse.push(seconds);
    seconds+=20/bpm;
  }
}

// Only retain the latest decode. Switching scenes or leaving while a file
// is loading must never start a late track on top of a lesson.
let recent;
function decode(ctx,name) {
  if (recent?.name===name && recent.ctx===ctx) return recent.buffer;
  const url = new URL('../assets/sounds/'+name+'.mp3',import.meta.url);
  const buffer = fetch(url).then(r=>r.arrayBuffer()).then(bytes=>ctx.decodeAudioData(bytes));
  recent = {ctx,name,buffer};
  buffer.catch(()=>{if (recent?.buffer===buffer) recent=null;});
  return buffer;
}

export function caminoPlayer(ctx, output, position=0) {
  let current, wanted, generation=0;
  function fraction(at) {
    return current ? ((at-current.zero)/current.duration%1+1)%1 : position;
  }
  function release(at,fade) {
    if (!current) return;
    const {source,level}=current;
    if (fade) {
      level.gain.setTargetAtTime(0,at,.035);
      source.stop(at+.19);
    } else {
      source.stop();
      level.disconnect();
    }
    current=null;
  }
  async function select(name) {
    if (wanted===name) return;
    wanted=name;
    const request=++generation;
    if (name===current?.name) return;
    let buffer;
    try {
      buffer=await decode(ctx,name);
      if (!buffer?.duration) throw Error('Missing guitar audio');
    } catch {
      if (generation===request) wanted=null;
      return;
    }
    if (generation!==request) return;
    const at=ctx.currentTime+.018;
    const offset=buffer.duration*fraction(at);
    const source=ctx.createBufferSource(), level=ctx.createGain();
    source.buffer=buffer;
    source.loop=true;
    source.connect(level).connect(output);
    source.onended=()=>level.disconnect();
    level.gain.value=0;
    level.gain.setTargetAtTime(.30,at,current?.source ? .035 : .012);
    release(at,true);
    source.start(at,offset);
    current={source,level,name,zero:at-offset,duration:buffer.duration,scheduled:-1};
  }
  function stop() {
    generation++;
    wanted=null;
    position=fraction(ctx.currentTime);
    release(ctx.currentTime,false);
    return position;
  }
  // Align the earned Sprint players to the actual phrasing of Carrera.
  function accompany(hit) {
    if (current?.name!=='carrera') return;
    const now=ctx.currentTime;
    const {zero,duration}=current;
    const cycle=Math.max(0, Math.floor((now-zero)/duration));
    for (let pass=cycle; pass<=cycle+1; pass++) {
      const start=zero+pass*duration+.074;
      if (start>now+.12) return;
      for (let i=Math.max(0,current.scheduled+1-pass*pulse.length);i<pulse.length;i++) {
        const at=start+pulse[i]*duration/seconds;
        if (at>now+.12) return;
        current.scheduled=pass*pulse.length+i;
        if (at>=now) hit(at,i%6,roots[Math.floor(i/6)]);
      }
    }
  }
  return {select,stop,accompany,get failed(){return wanted===null;}};
}
