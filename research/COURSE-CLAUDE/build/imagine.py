"""Ask a small free local model (gemma3:4b through Ollama) what a learner would want to say about each interest.
Used once, offline, to estimate demand. Learners never see these sentences. Usage: imagine.py WORK topics.json prefix [one]  (`one` asks once per topic instead of twice)"""
import sys,json,re,os,urllib.request,time
from concurrent.futures import ThreadPoolExecutor
W,tf,pre=sys.argv[1:4]; Q={k:v[0] for k,v in json.load(open(tf)).items() if k.startswith(tuple(pre.split(',')))}; out=W+'/imagined.json'
D=json.load(open(out)) if os.path.exists(out) else {}
ANG=["des questions qu'il poserait et des demandes ou ordres qu'il donnerait","ce qu'il raconterait, expliquerait, prévoirait, préférerait ou dirait en cas de problème","autant de questions et de demandes que de choses qu'il raconterait, prévoirait ou préférerait"]
def ask(a):
    t,j=a
    b=dict(model='gemma3:4b',stream=False,options=dict(temperature=1.0,num_predict=560,seed=j),prompt=f"Un francophone apprend l'espagnol pour parler de : {Q[t]}.\nÉcris 40 phrases courtes et très différentes (3 à 10 mots), en espagnol d'Amérique latine : {ANG[j]}. Varie les verbes, les personnes, les temps et le vocabulaire. Une phrase par ligne, sans numéro ni traduction.")
    for n in range(5):
        try: r=json.load(urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:11434/api/generate',json.dumps(b).encode()),timeout=900)); break
        except OSError:
            if n==4: raise
            time.sleep(20)
    L=[re.sub(r'^[\d\W]*?(?=[¿¡\w])','',re.sub(r'^\s*\d+[.)]\s*','',l)).strip() for l in r['response'].split('\n')[:-1]]
    return t,[l for l in L if 2<=len(l.split())<=14]
t0=time.time(); J=(0,1) if len(sys.argv)<5 else (2,); jobs=[(t,j) for t in Q if t not in D for j in J]; got={}
with ThreadPoolExecutor(4) as p:
    for t,l in p.map(ask,jobs):
        got.setdefault(t,[]).append(l)
        if len(got[t])==len(J): D[t]=sum(got[t],[]); json.dump(D,open(out,'w'),ensure_ascii=False,indent=0); print(t,len(D[t]),round(time.time()-t0),flush=True)
