"""Build the warmer percussion and theater calls from CC0 one-shots."""
from pathlib import Path
import hashlib, subprocess, json

out=Path(__file__).resolve().parent
raw=out.parents[1]/'.work/atelier'
theater=raw/'audience/438393.mp3'
wood=raw/'one-shots-alt/wood_click_pp_rr1.wav'
notes={}
for src,digest,url,credit in [
    (theater,'12ebd97c6a8f1ed78052a08042a32da20b409f0a4c67ae69bbc3097c5282a9d7',
     'https://cdn.freesound.org/previews/438/438393_2524442-hq.mp3',
     'G28-33-Audience Cheers and Applauds, craigsmith, USC Cinema, https://freesound.org/people/craigsmith/sounds/438393/'),
    (wood,'2c21a5de6f3ddd51ce851325ba6caa4a187422c51299da7b2fdc4f51ae5e9ee1',
     'https://raw.githubusercontent.com/sgossner/VCSL/7f9e4b50cf48d03092cbcb8091c77bc67cd81409/Idiophones/Struck%20Idiophones/Woodblock/wood_click_pp_rr1.wav',
     'Versilian Community Sample Library, Versilian Studios LLC')]:
    assert hashlib.sha256(src.read_bytes()).hexdigest()==digest
    notes[src.name]=dict(url=url,credit=credit,license='CC0-1.0',sha256=digest,edits=[])
for src,name,start,duration,filters in [
    (wood,'wood.wav',.006,.225,'lowpass=f=3600,afade=t=out:st=.14:d=.085'),
    (theater,'bravo.mp3',2.275,1.12,'afade=t=in:d=.069,afade=t=out:st=.90:d=.22'),
    (theater,'ole.mp3',17.965,5.2,'afade=t=in:d=.14,afade=t=out:st=2.12:d=3.08')]:
    fmt=['-b:a','80k'] if name.endswith('.mp3') else ['-c:a','pcm_s16le']
    filters=filters.replace('=.','=0.')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-ss',str(start),'-i',str(src),'-t',str(duration),
                    '-ac','1','-ar','24000','-af',filters,*fmt,str(out/name)],check=True)
    notes[src.name]['edits'].append(dict(file=name,start=start,duration=duration,filters=filters,bytes=(out/name).stat().st_size))
(out/'accents.json').write_text(json.dumps(notes,indent=2)+'\n')
