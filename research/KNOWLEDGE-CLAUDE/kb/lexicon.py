"""Turn raw `es, fr` rows into typed words. Spelling decides what it can; the model only settles what spelling cannot
(adjective or not, gender hidden by el agua / l'école)."""
import csv, glob, re
INF = re.compile(r'^\S*(ar|er|ir|ír)(se)?$')
ART = re.compile(r'^(el|la|los|las|un|una|unos|unas) (.+)$')
NOTINF = {'familiar', 'ayer', 'bachiller', 'mujer', 'taller', 'alquiler'}

def load(*names, folder='/mnt/user-data/uploads'):
    out, seen = [], set()
    for n in names:
        for r in csv.DictReader(open(glob.glob(f'{folder}/*{n}.csv')[0])):
            es, fr = r['es'].strip(), r['fr'].strip()
            if (es, fr) in seen or 'comment dire' in fr: continue
            seen.add((es, fr)); out.append(dict(es=es, fr=fr, topic=r['topic'], split=n, id=r['id']))
    return out

def clean_fr(fr): return re.sub(r'\s*\([^)]*\)', '', fr).split(',')[0].strip()

def typed(rows, w=None):
    for r in rows:
        es = r['es']; m = ART.match(es); first = es.split()[0]
        r['kind'] = 'other'
        if m and es not in ('un poco', 'el mismo', 'la misma'):
            a, n = m.groups(); r['kind'] = 'noun'
            r['fem'] = a in ('la', 'las', 'una', 'unas'); r['pl'] = a in ('los', 'las', 'unos', 'unas')
            r['bare'] = n; r['def'] = {(0, 0): 'el', (1, 0): 'la', (0, 1): 'los', (1, 1): 'las'}[r['fem'], r['pl']] + ' ' + n
        elif INF.match(first) and first not in NOTINF:
            r['kind'] = 'verb' if ' ' not in es else 'action'
        elif ' ' not in es and w:
            r['kind'] = 'word?'
    if w:
        q = [r for r in rows if r['kind'] == 'word?']
        h = ("¿Es un adjetivo que describe cómo es o cómo está una cosa o una persona?\nrojo (rouge) → sí\nmuy (très) → no\n"
             "siete (sept) → no\ncansado (fatigué) → sí\nFrancia (la France) → no\nhoy (aujourd’hui) → no\nfrancés (français) → sí\n"
             "bien (bien) → no\nimportante (important) → sí\nnosotros (nous) → no\nfácil (facile) → sí\notro (autre) → no\nlentamente (lentement) → no\n")
        for r, p in zip(q, w.ask(h, [f"{r['es']} ({r['fr']}) →" for r in q])): r['kind'] = 'adj' if p[0] > .5 else 'other'; r['p_adj'] = float(p[0])
        q = [r for r in rows if r['kind'] == 'noun' and r['def'].startswith('el ') and re.match('h?[aá]', r['bare'])]
        h = "el pan → bueno\nel agua → buena\nel avión → bueno\nel águila → buena\nel árbol → bueno\nel hambre → mucha\nel aceite → bueno\nel hacha → buena\n"
        for r, p in zip(q, w.ask(h, [r['def'] + ' →' for r in q], (' buena', ' bueno'))): r['fem'] = bool(p[0] > .5); r['p_fem'] = float(p[0])
    return rows

def adj_form(a, fem, pl):
    if fem:
        if a.endswith('o'): a = a[:-1] + 'a'
        elif re.search('(és|án|ón|dor)$', a) and a not in ('marrón',): a = a.translate(str.maketrans('éáó', 'eao')) + 'a'
        elif a == 'español': a += 'a'
    if pl: a = a[:-1] + 'ces' if a.endswith('z') else a + 's' if a[-1] in 'aeiouáéó' else a.translate(str.maketrans('éáó', 'eao')) + 'es' if re.search('(és|án|ón)$', a) else a + 'es'
    return a
