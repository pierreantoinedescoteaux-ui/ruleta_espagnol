"""Does the 'judge a concrete sentence' witness agree with real people? Two public human-rated sets (English), no tuning on them.
usage: human_check.py FOLDER_WITH_DATA MODEL.gguf  (pos-all.txt, neg-all.txt from PEP-3K; dobj_annotation.txt from SP-10K)"""
import sys, os, random
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'kb'))
from witness import Witness
from sklearn.metrics import roc_auc_score
d, m = sys.argv[1:3]; w = Witness(m, cache=os.path.expanduser('~/k/cache.db')); rnd = random.Random(4)
def rank(a): return np.argsort(np.argsort(a))
H = ("Is this a correct sentence that makes sense? Answer yes or no.\nYou can eat the bread. → yes\nYou can eat the restaurant. → no\nYou can call the doctor. → yes\nYou can drink the table. → no\n"
     "You can visit the mountain. → yes\nYou can win the player. → no\nYou can look for the key. → yes\nYou can cook the song. → no\nYou can break the silence. → yes\nYou can read the soup. → no\n")
S = [l.split('\t') for l in open(f'{d}/dobj_annotation.txt').read().splitlines()]; S = rnd.sample(S, 400)
p = w.ask(H, [f"You can {v} the {n}. →" for v, n, _ in S], (' yes', ' no'))[:, 0]; y = np.array([float(x[2]) for x in S])
hi, lo = y >= 7, y <= 3
print(w.name, 'SP-10K verb+object, 400 pairs: Spearman %.3f | AUC human>=7 vs <=3 %.3f (n=%d)' % (np.corrcoef(rank(p), rank(y))[0, 1], roc_auc_score(hi[hi | lo], p[hi | lo]), (hi | lo).sum()))
H = ("Could this physically happen, even if it is unusual? Answer yes or no.\nman swallow paintball → yes\nman swallow desk → no\nchild lift chair → yes\nant lift truck → no\nwind move leaf → yes\ndoor eat bread → no\n"
     "dog bite wheel → yes\npencil cut steel → no\nwoman throw cake → yes\nbaby throw bus → no\n")
P = [(l, 1) for l in rnd.sample(open(f'{d}/pos-all.txt').read().splitlines(), 200)] + [(l, 0) for l in rnd.sample(open(f'{d}/neg-all.txt').read().splitlines(), 200)]
p = w.ask(H, [x + ' →' for x, _ in P], (' yes', ' no'))[:, 0]; y = np.array([k for _, k in P])
o = np.argsort(-p); print(w.name, 'PEP-3K subject-verb-object, 400 events: AUC %.3f | precision of most confident 25%% %.3f' % (roc_auc_score(y, p), y[o[:100]].mean()), round(w.secs), 's')
