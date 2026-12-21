// One local imitation per open exercise. No transcription, upload or storage.
// The active object owns its callbacks, even if permission or playback settles late.
export function createMirror(onChange) {
  let active, take, disposed = false;
  const emit = (state, error = '') => onChange({state, hasTake:!!take, error});
  const release = stream => stream?.getTracks().forEach(track=>track.stop());

  function reset() {
    const task = active;
    if (!task) return;
    active = null;
    clearTimeout(task.timer);
    const {recorder, stream, player, url} = task;
    if (recorder) {
      recorder.ondataavailable = recorder.onstop = recorder.onerror = null;
      if (recorder.state !== 'inactive') {
        try { recorder.stop(); } catch { /* Still release the microphone. */ }
      }
    }
    release(stream);
    if (player) {
      player.onended = player.onerror = null;
      player.pause();
      player.removeAttribute('src');
      player.load();
    }
    if (url) URL.revokeObjectURL(url);
  }

  function finish(task, error = '') {
    if (active !== task || disposed) return;
    reset();
    emit('idle', error);
  }

  function cancel() {
    if (disposed) return;
    reset();
    emit('idle');
  }

  function dispose() {
    disposed = true;
    reset();
    take = null;
  }

  const failed = 'Enregistrement impossible. Vérifie ton micro et réessaie.';

  function stop() {
    const task = active;
    if (!task?.recorder) return cancel();
    if (task.stopping) return;
    task.stopping = true;
    clearTimeout(task.timer);
    // The final dataavailable event is asynchronous. Keep the previous take
    // until the new one is complete, even on devices that drop the stop event.
    task.timer = setTimeout(()=>finish(task, failed), 2000);
    try {
      task.recorder.stop();
      release(task.stream);
      task.stream = null;
    } catch { finish(task, failed); }
  }

  async function start() {
    if (disposed || (active && !active.player)) return;
    reset();
    const devices = window.navigator?.mediaDevices;
    if (!devices?.getUserMedia || !window.MediaRecorder) {
      emit('idle', 'Enregistrement indisponible dans ce navigateur.');
      return;
    }
    const task = active = {};
    emit('requesting');
    if (active !== task) return;
    try {
      const stream = await devices.getUserMedia({audio:true});
      if (active !== task) return release(stream);
      task.stream = stream;
      const recorder = task.recorder = new window.MediaRecorder(stream);
      const chunks = [];
      recorder.ondataavailable = ({data}) => {
        if (active === task && data?.size) chunks.push(data);
      };
      recorder.onerror = ()=>finish(task, failed);
      recorder.onstop = () => {
        if (active !== task) return;
        if (!chunks.length) return finish(task, 'Prise vide. Essaie de parler un peu plus longtemps.');
        take = new Blob(chunks, {type:chunks[0].type || recorder.mimeType});
        finish(task);
      };
      recorder.start();
      task.timer = setTimeout(stop, 8000);
      emit('recording');
    } catch (e) {
      const denied = e?.name === 'NotAllowedError' || e?.name === 'SecurityError';
      finish(task, denied ? 'Micro bloqué. Autorise le micro dans les réglages du site.' : failed);
    }
  }

  function play() {
    if (disposed || !take || (active && !active.player)) return;
    reset();
    const task = active = {};
    const fail = ()=>finish(task, 'Lecture impossible. Essaie une nouvelle prise.');
    try {
      task.url = URL.createObjectURL(take);
      const player = task.player = new window.Audio(task.url);
      player.onended = ()=>finish(task);
      player.onerror = fail;
      emit('playing');
      if (active === task) player.play()?.catch(fail);
    } catch { fail(); }
  }

  emit('idle');
  return {start, stop, play, cancel, dispose};
}
