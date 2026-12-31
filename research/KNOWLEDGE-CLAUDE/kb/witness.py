"""The only place a language model is used. It never writes: it answers closed questions.

ask(header, items, options) -> array [len(items), len(options)] of probabilities.
The header (question + examples) is decoded once and shared by up to 128 items at a time, so one answer costs
only the few tokens that name the item. That is what makes millions of answers affordable on a CPU.
"""
import ctypes, hashlib, json, os, sqlite3, time
import numpy as np
import llama_cpp as L

_quiet = L.llama_log_callback(lambda *a: None)
L.llama_log_set(_quiet, ctypes.c_void_p(0))

class Witness:
    def __init__(self, path, par=48, ctx=8192, threads=4, cache=None):
        L.llama_backend_init()
        self.name = os.path.basename(path).replace('.gguf', '')
        mp = L.llama_model_default_params(); mp.use_extra_bufts = os.environ.get("AMX", "1") == "1"
        self.model = L.llama_model_load_from_file(path.encode(), mp)
        p = L.llama_context_default_params()
        p.n_ctx, p.n_batch, p.n_ubatch, p.n_seq_max = ctx, 2048, 512, par + 1
        p.n_threads = p.n_threads_batch = threads
        p.kv_unified = True
        self.ctx = L.llama_init_from_model(self.model, p)
        self.vocab = L.llama_model_get_vocab(self.model)
        self.nv = L.llama_vocab_n_tokens(self.vocab)
        self.par, self.mem = par, L.llama_get_memory(self.ctx)
        self.batch = L.llama_batch_init(2048, 0, 1)
        self.head = []; self.tokens = self.cells = 0; self.secs = 0.0
        self.db = sqlite3.connect(cache) if cache else None
        if self.db: self.db.execute('create table if not exists c(k text primary key, v text)')

    def tok(self, s, bos=False):
        b = s.encode(); buf = (L.llama_token * (len(b) + 8))()
        n = L.llama_tokenize(self.vocab, b, len(b), buf, len(buf), bos, False)
        return list(buf[:n])

    def _decode(self, rows):                       # rows: (token, pos, seq, want_logits)
        b = self.batch; out = []
        b.n_tokens = len(rows)
        for i, (t, p, s, w) in enumerate(rows):
            b.token[i], b.pos[i], b.n_seq_id[i], b.logits[i] = t, p, 1, w
            b.seq_id[i][0] = s
            if w: out.append(i)
        assert L.llama_decode(self.ctx, b) == 0, 'decode failed'
        self.tokens += len(rows)
        return {rows[i][2]: np.ctypeslib.as_array(L.llama_get_logits_ith(self.ctx, i), (self.nv,)) for i in out}

    def _head(self, header):                       # reuse whatever the previous header already decoded
        H = self.tok(header, True); c = 0
        while c < min(len(H), len(self.head)) and H[c] == self.head[c]: c += 1
        if not c or not L.llama_memory_seq_rm(self.mem, 0, c, -1):
            L.llama_memory_clear(self.mem, True); c = 0
        for i in range(c, len(H), 512):
            self._decode([(t, i + j, 0, False) for j, t in enumerate(H[i:i+512])])
        self.head = H
        return len(H)

    def _last(self, header, seqs, use):            # run token lists after a shared header; use(i, logits of last token)
        t0 = time.time(); h = self._head(header); todo = sorted(range(len(seqs)), key=lambda i: len(seqs[i]))
        while todo:
            rows, group = [], []
            while todo and len(group) < self.par and len(rows) + len(seqs[todo[0]]) <= 2048:
                T = seqs[todo[0]]; group.append(todo.pop(0)); s = len(group)
                rows += [(t, h + j, s, j == len(T) - 1) for j, t in enumerate(T)]
            for s in range(1, len(group) + 1): L.llama_memory_seq_cp(self.mem, 0, s, -1, -1)
            for s, lg in self._decode(rows).items(): use(group[s-1], lg.astype(float))
            for s in range(1, len(group) + 1): L.llama_memory_seq_rm(self.mem, s, -1, -1)
        self.secs += time.time() - t0

    def _cached(self, tag, items, fill):
        keys = [hashlib.md5('\0'.join([self.name, tag, x]).encode()).hexdigest() for x in items]; have = {}
        for i in range(0, len(keys), 900):
            q = keys[i:i+900]
            if self.db: have.update(self.db.execute(f"select k,v from c where k in ({','.join('?'*len(q))})", q))
        todo = list({k: i for i, k in enumerate(keys) if k not in have}.values())
        for c in range(0, len(todo), 1500):            # save as we go, so an interrupted build resumes
            part = todo[c:c+1500]; got = fill([items[i] for i in part]); new = [(keys[i], json.dumps(np.round(g, 4).tolist())) for i, g in zip(part, got)]
            have.update(new)
            if self.db: self.db.executemany('insert or replace into c values(?,?)', new); self.db.commit()
        return np.array([json.loads(have[k]) for k in keys])

    def ask(self, header, items, options=(' sí', ' no')):
        """Closed question. Probability of each option, renormalised over the options."""
        opt = [self.tok(o)[0] for o in options]; assert len(set(opt)) == len(opt), options
        def fill(xs):
            out = [None] * len(xs)
            def use(i, lg): v = lg[opt]; out[i] = np.exp(v - np.logaddexp.reduce(v))
            self._last(header, [self.tok(x) for x in xs], use); self.cells += len(xs)
            return out
        return self._cached('ask' + header + '|'.join(options), items, fill)

    def read(self, header, items, words, floor=-7.0):
        """Whole-row reading. One short pass per item returns log P(word) for EVERY candidate word at once.
        Candidates that share leading tokens are separated by extra passes, only where that beginning is likely.
        A beginning that belongs to a single candidate already identifies it, so nothing more is spent on it."""
        W = [self.tok(w) for w in words]; first = {}; share = {}
        for t in W:
            for n in range(1, len(t) + 1): share[tuple(t[:n])] = share.get(tuple(t[:n]), 0) + 1
        for j, t in enumerate(W): first.setdefault(t[0], []).append(j)
        def fill(xs):
            base = [self.tok(x) for x in xs]; out = np.full((len(xs), len(W)), -20.0); nxt = {}
            def logp(lg): return lg - np.logaddexp.reduce(lg)
            def use(i, lg):
                lp = logp(lg)
                for t, js in first.items():
                    out[i, js] = max(lp[t], -20)
                    if lp[t] > floor and len(js) > 1:
                        for j in js:
                            for n in range(1, len(W[j])):
                                if share[tuple(W[j][:n])] > 1: nxt.setdefault((i, tuple(W[j][:n])), []).append(j)
            self._last(header, base, use)
            depth = 1
            while True:
                q = [k for k in nxt if len(k[1]) == depth and any(out[k[0], j] > floor for j in nxt[k])]
                if not q: break
                def use2(a, lg):
                    lp = logp(lg); i, pre = q[a]
                    for j in range(len(W)):
                        if tuple(W[j][:depth]) == pre and len(W[j]) > depth: out[i, j] = max(out[i, j] + lp[W[j][depth]], -20)
                self._last(header, [base[i] + list(p) for i, p in q], use2); depth += 1
            self.cells += out.size
            return out
        return self._cached('read2' + header + '|'.join(words), items, fill)
