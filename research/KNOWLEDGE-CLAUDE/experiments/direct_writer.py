"""Baseline: the same 4B model simply writes the sentences (and, separately, writes the facts as JSON).
usage: direct_writer.py OUT.json WORDS.json   where WORDS is a list of {es, fr}"""
import sys, os, json, re, time
from llama_cpp import Llama
out, words = sys.argv[1], json.load(open(sys.argv[2]))
m = Llama(os.path.expanduser('~/k/models/gemma-4-E4B-it-Q4_0.gguf'), n_ctx=2048, n_threads=4, verbose=False)
res = []; t = time.time(); tok = 0
for w in words:
    a = m.create_chat_completion([{'role': 'user', 'content': f"Écris 2 phrases espagnoles naturelles (niveau A2-B1, 8 à 16 mots, avec deux propositions) qui utilisent « {w['es']} » au sens de « {w['fr']} », avec leur traduction française. Réponds seulement en JSON : [{{\"es\": \"…\", \"fr\": \"…\"}}, …]"}], max_tokens=220, temperature=.7, seed=1)
    tok += a['usage']['completion_tokens']; x = a['choices'][0]['message']['content']
    try: s = json.loads(re.search(r'\[.*\]', x, re.S)[0])
    except Exception: s = []
    b = m.create_chat_completion([{'role': 'user', 'content': f"Mot espagnol : « {w['es']} » ({w['fr']}). Donne en JSON : \"verbos\" (5 verbes espagnols à l'infinitif dont ce mot est le complément d'objet direct), \"estados\" (3 adjectifs espagnols accordés, avec estar). Réponds seulement en JSON."}], max_tokens=160, temperature=0)
    tok += b['usage']['completion_tokens']; y = b['choices'][0]['message']['content']
    try: f = json.loads(re.search(r'\{.*\}', y, re.S)[0])
    except Exception: f = None
    res.append(dict(w=w, sentences=s, facts=f)); json.dump(dict(res=res, secs=round(time.time() - t), tokens=tok), open(out, 'w'), ensure_ascii=False)
print(len(res), round(time.time() - t), 's', tok, 'tokens')
