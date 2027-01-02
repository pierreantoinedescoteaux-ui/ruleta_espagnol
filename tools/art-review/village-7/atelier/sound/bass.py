"""Support the low Orquesta estimate with plucked string detail for small speakers."""
from pathlib import Path
import hashlib
import json
import subprocess

import numpy as np
from scipy import signal
from scipy.io import wavfile


HERE = Path(__file__).resolve().parent
RATE = 48000
STEP = 7200
FRAMES = 64 * STEP
# 150 ms tick, sounding MIDI pitch, relative pluck. Measured against the
# Orquesta upright estimate. At 43 the player slides to A on the same string.
PLUCKS = [
    (0, 38, 1.17), (3, 45, .92), (6, 43, 1.02), (11, 38, .91),
    (14, 36, 1.03), (19, 43, .86), (22, 41, 1.04), (27, 48, .85),
    (30, 46, 1.08), (35, 41, .98), (38, 46, .89), (41, 46, .8),
    (43, 43, .91), (46, 43, 1.08), (50, 40, 1.0), (54, 45, .98),
    (59, 45, .89), (62, 45, .76),
]


def notes(work):
    manifest = json.loads((HERE / 'instruments.json').read_text())['samples']
    bank = {}
    for name, item in manifest.items():
        if name not in ('bass31.wav', 'bass40.wav'):
            continue
        src = work / 'one-shots' / Path(item['source']).name
        if hashlib.sha256(src.read_bytes()).hexdigest() != item['sha256']:
            raise ValueError(f'Unexpected bass recording {src.name}')
        rate, audio = wavfile.read(src)
        assert rate == 44100 and audio.shape[1] == 2
        # Mono low end, with a little of the original stereo room.
        x = audio.astype(float)
        bank[item['midi']] = x * .26 + x.mean(axis=1, keepdims=True) * .74
    return bank


def stroke(bank, key, n, slide):
    # G1 has a longer ringing upper register than E2. Reach for that take
    # on the lowest notes, where a phone loses most of the fundamental.
    base = 40 if key >= 40 else 31
    source = bank[base]
    t = np.arange(n) / RATE
    speed = np.full(n, 2 ** ((key - base) / 12))
    if slide:
        ramp = np.clip((t - .118) / .065, 0, 1)
        speed *= 2 ** ((1 - np.cos(np.pi * ramp)) / 12)
    read = np.cumsum(speed) * 44100 / RATE
    assert read[-1] < len(source)
    x = np.column_stack([np.interp(read, np.arange(len(source)), ch) for ch in source.T])
    # Leave the fundamental to the original bass player. Restore the attack
    # and body separately so transposing the instrument does not make the
    # upper notes jump out at the listener.
    def band(lo, hi):
        sos = signal.butter(3, [lo, hi], btype='bandpass', fs=RATE, output='sos')
        y = signal.sosfilt(sos, x, axis=0)
        return y / np.std(y[:RATE // 6])
    pluck = .060 * band(142, 1150) + .040 * band(300, 2900)
    sustain = -.32 if base == 31 else .46
    pluck *= (1 + sustain * np.clip((t - .12) / .20, 0, 1))[:, None]
    # Roll off just before the next pluck, always inside this event.
    tail = min(n // 3, int(.088 * RATE))
    pluck[:100] *= np.linspace(0, 1, 100)[:, None]
    pluck[-tail:] *= np.cos(np.linspace(0, np.pi / 2, tail))[:, None] ** 2
    return pluck


def render(work):
    from loops import seam
    sr, raw = wavfile.read(work / 'Orquesta-parts' / 'upright.wav')
    assert sr == RATE and raw.shape == (FRAMES * 3, 2)
    body = seam(raw[FRAMES:2 * FRAMES], raw[FRAMES - 1920:FRAMES])
    bank = notes(work)
    line = np.zeros_like(body, dtype=float)
    for (step, key, level), stop in zip(PLUCKS, [t for t, _, _ in PLUCKS[1:]] + [64]):
        start = step * STEP
        finish = stop * STEP
        line[start:finish] = level * stroke(bank, key, finish - start, step == 43)
    return .81 * body + line


def rebuild_bass(work, dest, spec):
    """Update just the isolated bass. The transport gates it at unlock two."""
    assert spec['bpm'] == 100 and spec['beats'] == 16
    assert spec['rate'] == RATE and spec['frames'] == FRAMES
    assert list(spec['parts'])[2] == 'upright' and spec['entryScores'][2] == 11
    y = render(work)
    assert np.isfinite(y).all() and np.max(np.abs(y)) < 1
    path = dest / 'upright.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE),
                    '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '160k',
                    '-write_xing', '1', str(path)], input=y.astype('<f4').tobytes(), check=True)
    assert decode(path).shape == (FRAMES, 2)
    spec['parts']['upright'] = dict(file=path.name, bytes=path.stat().st_size,
                                    kind='estimate + acoustic bass plucks',
                                    pluckSteps=[k for k, _, _ in PLUCKS], stepsPerBeat=4)


def decode(path):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path),
                                   '-f', 'f32le', '-'])
    return np.frombuffer(raw, dtype='<f4').reshape(-1, 2)


def phone_level(y):
    """Approximate a small mono speaker. Actual phones vary."""
    band = signal.butter(4, [265, 5100], fs=RATE, btype='bandpass', output='sos')
    mono = signal.sosfilt(band, y.mean(axis=1))
    return 20 * np.log10(np.std(mono))


def check():
    """Use the packaged stems only. Model the two-stage entrance in loops.demo."""
    folder = HERE / 'loop'
    manifest = json.loads((folder / 'loop.json').read_text())
    assert manifest['parts']['upright']['pluckSteps'] == [t for t, _, _ in PLUCKS]
    x = {k: decode(folder / info['file']) for k, info in manifest['parts'].items()}
    assert all(a.shape == (FRAMES, 2) for a in x.values())
    perc = x['pulse'] + x['hands']
    bass = x['upright']
    # One loop before and one after promotion. Apply no boost to the comparison.
    age = (np.arange(2 * FRAMES) - FRAMES) / RATE
    gate = np.clip(age / .012, 0, 1) * (.56 + .44 * np.clip(age / .46, 0, 1))
    y = np.tile(bass, (2, 1)) * gate[:, None]
    assert not y[:FRAMES].any()
    first = phone_level(y[FRAMES:FRAMES + STEP])
    assert first > -34 and phone_level(bass) > -36
    assert np.max(np.abs(sum(x.values()))) < 1
    print('Phone model, dBFS RMS. Bass %.1f, first 150 ms %.1f, percussion %.1f'
          % (phone_level(bass), first, phone_level(perc)))


if __name__ == '__main__':
    check()
