"""Offline proof using the existing local classic Sprint player and CC0 samples."""
from pathlib import Path
import json,base64,re,hashlib
from check import ROOT,HERE,WORK,embed,which,sync_playwright

M=HERE/'motion'


def template():
    app=(ROOT/'js/audio.js').read_text()
    # Reuse only the reviewed local playback functions. No imports or network.
    notes=re.search(r'const notes = (\[.*?\]);',app)[1]
    play=app[app.index('function play('):app.index('function cue(')]
    arrangement=app[app.index('const chords ='):app.index('// The alternate timed theme')]
    assert '96 + 4 * track.points' in app and '30 / bpm' in app
    code='const notes='+notes+';\n'+play+arrangement
    assert all(s not in code for s in ('import ','fetch(','</script','eval('))
    sounds=['conga','bongo','clave','muted','maracas']+['nylon'+str(n) for n in json.loads(notes)]
    wav={k:base64.b64encode((ROOT/f'assets/sounds/{k}.wav').read_bytes()).decode() for k in sounds}
    bank=HERE/'sound'
    code+='\n'+(bank/'salsa.js').read_text()
    files=json.loads((bank/'instruments.json').read_text())['samples']
    for name in [*files,'crowd.mp3','bravo.mp3','ole.mp3','wood.wav']:
        assert re.fullmatch(r'(?:(?:piano|bass|trombone|trumpet|lead|low|bell)[0-9]+\.wav|(?:bravo|ole|crowd)\.mp3|wood\.wav)',name)
        wav[Path(name).stem]=base64.b64encode((bank/name).read_bytes()).decode()
    src={k:embed(M/(k+'.webp'),'image/webp') for k in ('deck','band','turn','stumble','solos','join')}
    for k in ('cartagena','hold'):
        src[k]=embed(HERE/'art'/(k+'.webp'),'image/webp')
    return ((M/'stage.html.in').read_text().replace('/*SRC*/',json.dumps(src))
            .replace('/*BAND*/',(M/'ending.js').read_text()+(M/'band.js').read_text())
            .replace('/*STAGING*/',(M/'staging.json').read_text())
            .replace('/*META*/',(M/'dance.json').read_text()).replace('/*APP*/',code)
            .replace('/*WAV*/',json.dumps(wav)))


def package():
    cfg=json.loads((M/'presets.json').read_text())['performance']['finale']
    page=template().replace('/*CFG*/',json.dumps(cfg))
    (WORK/'Salsa.html').write_text(page)
    return page


if __name__=='__main__':
    package()
