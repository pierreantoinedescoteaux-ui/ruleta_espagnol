"""Independent judge: embeds candidate sentences and held-out messages with a transformer the engine never uses.
Usage: judge_embed.py WORK -> WORK/judge.npz"""
import sys,os,pickle,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/..')
import numpy as np,torch
from sentence_transformers import SentenceTransformer
from bench import World
W=sys.argv[1]; w=World(W); from engine import plan
torch.set_num_threads(int(os.environ.get('T','4')))
fr=plan(w.sp,w.none,w.w,1e9,'freq',percost=False)[:6000]; k=w.none.copy(); k[fr]=True
C=[m for m in w.S['data']['pool']+w.train[:w.n0] if k[m['it']].all()]; seen=set(); C=[m for m in C if not (m['es'].lower() in seen or seen.add(m['es'].lower()))]
rng=np.random.default_rng(5); Q={}
for part in('dev','test'):
    for s,ms in w.sets[part].items():
        by={}; [by.setdefault(m['key'],m) for m in ms]; v=list(by.values()); Q[part,s]=[v[i] for i in rng.permutation(len(v))[:2500]]
C=[C[i] for i in rng.permutation(len(C))[:110000]]; print(len(C),{k:len(v) for k,v in Q.items()},flush=True); t0=time.time()
M=SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2',device='cpu'); M.max_seq_length=32
enc=lambda t:M.encode(t,batch_size=256,normalize_embeddings=True,show_progress_bar=False).astype(np.float16)
q={k:(enc([m['es'] for m in v]),enc([m['fr'] for m in v])) for k,v in Q.items()}; print(round(time.time()-t0),flush=True)
E=[]
for i in range(0,len(C),10000): E.append(enc([m['es'] for m in C[i:i+10000]])); print(i,round(time.time()-t0),flush=True)
pickle.dump(dict(C=C,E=np.concatenate(E),Q=Q,q=q),open(W+'/judge.pkl','wb'),protocol=5)
