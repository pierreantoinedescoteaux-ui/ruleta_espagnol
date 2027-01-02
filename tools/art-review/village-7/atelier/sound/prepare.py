"""Offline trim for the review sampler. Inputs are individual CC0 notes only."""
from pathlib import Path
from scipy.io import wavfile
from scipy.signal import resample_poly
import numpy as np
import hashlib,json,subprocess

here=Path(__file__).resolve().parent
raw=here.parents[1]/'.work/atelier'
bank=raw/'one-shots'
tree=json.loads((bank/'tree.json').read_text())
assert tree['sha']=='52ceb8232052f43e60090dbdccc6eff7d0252ac2'
kit={'license':'CC0-1.0','credit':'VSCO 2 Community, Versilian Studios, Sam Gossner and contributors including Simon Dalzell, Ivy Audio',
     'base':'https://github.com/sgossner/VSCO-2-CE/tree/'+tree['sha']+'/','samples':{}}

def note(name,key,source,length):
    f=bank/(source+'.wav')
    blob=f.read_bytes()
    row,=[r for r in tree['tree'] if r['path'].endswith('/'+f.name)]
    assert row['sha']==hashlib.sha1(b'blob %d\0'%len(blob)+blob).hexdigest()
    rate,x=wavfile.read(f)
    y=resample_poly(x.mean(axis=1),24000,rate)[:round(length*24000)]
    y[-1440:]*=np.linspace(1,0,1440)
    y[:12]*=np.linspace(0,1,12)
    out=here/(name+str(key)+'.wav')
    wavfile.write(out,24000,np.rint(y*(29500/np.abs(y).max())).astype('<i2'))
    kit['samples'][out.name]=dict(midi=None if name=='bell' else key,source=row['path'],sha256=hashlib.sha256(blob).hexdigest(),
                                 bytes=out.stat().st_size)

for i,k in enumerate([53,61,69,77]):note('piano',k,'Player_dyn3_rr1_%03d'%(16+4*i),.48)
for pitch,k in zip(['G3','A#3','D4','F4'],[67,70,74,77]):note('trumpet',k,f'Sum_SHTrumpet_stac_{pitch}_v3_rr1',.42)
for pitch,k in zip(['F2','A#2','D3'],[53,58,62]):note('trombone',k,f'tenortbn_stac_{pitch}_v4_rr1',.42)
for pitch,k in zip(['G0','C1','E1'],[31,36,40]):note('bass',k,f'BKCtbss_Pizz_{pitch}_v3_rr1',.90)
for pitch,k in zip(['A#3','D4','F4'],[70,74,77]):note('lead',k,f'Sum_SHTrumpet_sus_{pitch}_v3_rr1',.76)
note('low',60,'tenortbn_sus_C3_v3_1',.76)
for i in [2,4]:note('bell',i,f'Cowbell1_Hit_v{i}_rr1_Sum',.30)
crowd=raw/'audience/859009.mp3'
assert hashlib.sha256(crowd.read_bytes()).hexdigest()=='d12f7a36bd887a2f6adbbff49cb29528e5aec4bcae8fd3537673656e83945dd9'
subprocess.run(['ffmpeg','-loglevel','error','-y','-ss','0.14','-i',str(crowd),'-t','3.8','-ac','1','-ar','24000','-af',
                'afade=t=in:d=0.06,afade=t=out:st=3.16:d=0.64','-c:a','libmp3lame','-b:a','80k',str(here/'crowd.mp3')],check=True)
(here/'instruments.json').write_text(json.dumps(kit,indent=2)+'\n')
print(sum(r['bytes'] for r in kit['samples'].values()),'kit bytes')
