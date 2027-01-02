"""Restore the keyboard in the original Orquesta review loop. See KEYBOARD.md."""
from pathlib import Path
import hashlib
import json
import subprocess

import numpy as np
from scipy import signal
from scipy.io import wavfile


HERE = Path(__file__).resolve().parent
RATE = 48000
FRAMES = 460800
STEP = RATE * 15 // 100

# A quiet, connected second player under the original plucked attacks.
# In each pair the animated left wrist lands first, then the right wrist.
# Voicings follow the bass anticipations already in the Orquesta estimates.
HANDS = [
    ((53, 57), (62, 69)), ((57, 62), (67, 74)),
    ((58,), (62, 65)), ((58, 62), (64, 72)),
    ((55, 58), (62, 67)), ((55, 58), (60, 65)),
    ((57, 60), (64, 67)), ((57, 60), (62, 70)),
    ((58, 62), (65, 69)), ((58,), (62, 67)),
    ((58,), (62, 65)), ((55, 58), (62, 69)),
    ((55, 58), (64, 67)), ((55, 58), (64, 69)),
    ((57, 60), (64, 69)), ((57,), (62, 65)),
]


def recordings(work):
    # The review WAVs are short mono takes. Use the same bank's full stereo
    # originals to retain soundboard decay and allow overlapping releases.
    bank = json.loads((HERE / 'instruments.json').read_text())['samples']
    notes = {}
    for name, item in bank.items():
        if not name.startswith('piano'):
            continue
        path = work / 'one-shots' / Path(item['source']).name
        if hashlib.sha256(path.read_bytes()).hexdigest() != item['sha256']:
            raise ValueError(f'Unexpected source for {name}')
        rate, wave = wavfile.read(path)
        assert rate == 44100 and wave.shape[1] == 2
        take = wave[:2 * rate].astype(float)
        take /= take.std(axis=0).mean()
        # A modest stereo spread keeps the instrument stable on headphones.
        notes[item['midi']] = take * .69 + take.mean(axis=1, keepdims=True) * .31
    return notes


def upright(work):
    bank = recordings(work)
    notes = {}
    for pitch in {p for pair in HANDS for hand in pair for p in hand}:
        base = min(bank, key=lambda k: abs(k - pitch))
        n = round(2 * RATE * 2 ** ((base - pitch) / 12))
        # Keep the sample's native attack. Fade only the far end before
        # band-limited resampling to prevent wraparound into the hammer noise.
        wave = bank[base].copy()
        wave[-800:] *= np.linspace(1, 0, 800)[:, None]
        x = signal.resample(wave, n, axis=0)[:RATE]
        x /= np.std(x[:RATE // 5])
        x[:96] *= np.linspace(0, 1, 96)[:, None]
        notes[pitch] = x

    piano = np.zeros((FRAMES, 2))
    for beat, hands in enumerate(HANDS):
        for hand, pitches in enumerate(hands):
            tick = 4 * beat + 1 + 2 * hand
            # Relax the offbeat slightly. The fingers of a dyad arrive
            # a few milliseconds apart, still within one animation frame.
            onset = STEP * tick + round(RATE * ([-.003, .004, .002, -.002][beat % 4]))
            accent = [1.04, .93, 1.01, .89][beat % 4] * (.88 if hand == 0 else 1.09)
            length = [.39, .42, .34, .46][(beat + hand) % 4]
            release = int(length * RATE)
            env = np.ones(RATE)
            env[release:] = np.exp(-np.arange(RATE - release) / (.072 * RATE))
            for finger, pitch in enumerate(pitches):
                start = onset + finger * 235
                idx = (start + np.arange(RATE)) % FRAMES
                gain = accent * (.88 if finger else 1) / np.sqrt(len(pitches))
                piano[idx] += notes[pitch] * (gain * env[:, None])
    # One short space shared by all notes. Wrap the room around sample zero.
    out = piano.copy()
    for ms, strength in [(13, .072), (27, .061), (43, .047), (71, .029), (107, .021)]:
        out += strength * np.roll(piano[:, ::-1], round(ms * RATE / 1000), axis=0)
    sos = signal.butter(2, [112, 7500], fs=RATE, btype='bandpass', output='sos')
    out = signal.sosfilt(sos, np.concatenate([out[-RATE:], out]), axis=0)[RATE:]
    return out / np.std(out)


def restore(work):
    from loops import seam

    def read(name):
        sr, x = wavfile.read(work / 'Orquesta-parts' / (name + '.wav'))
        assert sr == RATE and x.shape == (3 * FRAMES, 2)
        return seam(x[FRAMES:2 * FRAMES], x[FRAMES - 1920:FRAMES]).astype(float)

    old, horns = read('keys'), read('brass')
    # The horn estimate contains part of the plucked instrument. Give it
    # back to the keys during rests with a slow, complementary crossfade.
    time = np.arange(FRAMES) / RATE
    transfer = np.zeros(FRAMES)
    for start, stop in [(1.04, 2.46), (4.65, 7.25), (8.37, 9.53)]:
        distance = np.minimum(time - start, stop - time)
        transfer += np.sin(np.clip(distance / .146, 0, 1) * np.pi / 2) ** 2
    returned = horns * transfer[:, None]
    old += returned
    horns -= returned

    piano = upright(work)
    return .38 * old + .046 * piano, horns


def rebuild(work, dest, spec):
    """Called by loops.export before it writes the shared manifest."""
    assert spec['rate'] == RATE and spec['frames'] == FRAMES
    assert spec['bpm'] == 100 and spec['beats'] == 16
    keys, brass = restore(work)
    for name, wave, kind in [('keys', keys, 'estimate + stereo upright piano'),
                             ('brass', brass, 'estimate with keyboard returns')]:
        path = dest / (name + '.mp3')
        assert np.isfinite(wave).all() and np.max(abs(wave)) < 1
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le',
                        '-ar', str(RATE), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame',
                        '-b:a', '160k', '-write_xing', '1', str(path)],
                       input=wave.astype('<f4').tobytes(), check=True)
        raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path),
                                       '-f', 'f32le', '-'])
        assert len(raw) == FRAMES * 2 * 4
        spec['parts'][name] = dict(file=path.name, bytes=path.stat().st_size, kind=kind)


def check():
    """Check the packaged files without the source WAVs or a rebuild."""
    folder = HERE / 'loop'
    spec = json.loads((folder / 'loop.json').read_text())
    assert (spec['frames'], spec['rate'], spec['beats'], spec['bpm']) == (FRAMES, RATE, 16, 100)
    mix = np.zeros((FRAMES, 2))
    for part, meta in spec['parts'].items():
        path = folder / meta['file']
        assert path.stat().st_size == meta['bytes']
        stream = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'a:0',
                                          '-show_entries', 'stream=sample_rate,channels',
                                          '-of', 'json', str(path)])
        fmt = json.loads(stream)['streams'][0]
        assert int(fmt['sample_rate']) == RATE and fmt['channels'] == 2
        raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path),
                                       '-f', 'f32le', '-'])
        x = np.frombuffer(raw, dtype='<f4').reshape(-1, 2)
        assert x.shape == mix.shape
        mix += x
        if part in ('keys', 'brass'):
            jump = np.max(np.abs(x[0] - x[-1]))
            assert jump < np.percentile(np.abs(np.diff(x, axis=0)), 99.9)
            print(part, len(x), 'frames, seam step', round(float(jump), 5))
        if part == 'keys':
            rms = np.std(x.reshape(-1, RATE // 20, 2), axis=(1, 2))
            quiet, loud = 20 * np.log10(np.percentile(rms, [5, 95]))
            assert loud - quiet < 12, 'Check keyboard dropouts against the listening draft'
            print('Keyboard 50 ms RMS, 5th and 95th percentiles (dBFS)', round(quiet, 1), round(loud, 1))
    assert np.max(np.abs(mix)) < 1
    print('Maximum sample at unity gain', round(float(np.max(np.abs(mix))), 4))


if __name__ == '__main__':
    check()
