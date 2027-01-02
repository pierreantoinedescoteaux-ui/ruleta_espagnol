"""Offline analysis of the original Orquesta audition. Use only the pinned checkpoint."""
from pathlib import Path
import random, hashlib, subprocess
import torch
import numpy as np
from demucs.apply import apply_model
from demucs.states import load_model

work=Path(__file__).resolve().parents[2]/'.work/atelier'
dest=work/'separation'
modelpath=dest/'torch/hub/checkpoints/5c90dfd2-34c22ccb.th'
source=work/'Orquesta.wav'
assert hashlib.sha256(source.read_bytes()).hexdigest()=='677782bd3dc824dfea94021fe64847f9b10caa8481c7f00d9719f1921f29ff93'
if hashlib.sha256(modelpath.read_bytes()).hexdigest()!='34c22ccb381c6f9fdbf324f04e1e2fe21aaaf293f5ded163a162697ff9a02ddd':
    raise ValueError('Unexpected model revision')
random.seed(42)
torch.manual_seed(42)
torch.set_num_threads(4)
model=load_model(torch.load(modelpath,map_location='cpu',weights_only=False)).eval()
samples=subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(source),'-ar',str(model.samplerate),'-f','f32le','-'])
x=torch.from_numpy(np.frombuffer(samples,'<f4').reshape(-1,2).T.copy())
mono=x.mean(0)
with torch.inference_mode():
    out=apply_model(model,((x-mono.mean())/mono.std())[None],shifts=1,split=True,overlap=.35,progress=True)[0]*mono.std()
assert out.shape[1:]==x.shape
for name,y in zip(model.sources,out):
    print(name,float(y.std()))
    np.save(dest/(name+'.npy'),y.T.contiguous().numpy())
