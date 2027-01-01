"""Second pass after the initial audit. Keep the first 100 out of the retest."""
import random
import sys
from collections import Counter
from audit import BASE, read_data, choose, tokens, unqualified, re

def refined(link, candidates):
    _, es, fr, w, pos = link
    _, pick, reason = choose(link,candidates)
    if not pick:
        return None
    # A book page does not establish a web page. An adjective used as a
    # noun or part of a discourse marker also needs context.
    if pos=='a' and (tokens(es)[0] in ('por','a','de','en') or
                     (pick[0]=='card' and len(tokens(pick[1]))>1)):
        return None
    # Compound French labels may have several competing Spanish readings.
    # A short fragment must not win over a longer competing gloss.
    # Also withhold generic dictionary fragments when a course card with
    # a different sense was rejected, e.g. centre vs centre-ville.
    cue = tokens(unqualified(fr))
    if pos=='n':
        if 'web' in tokens(es) or 'web' in cue:
            return None
        if pick[0]=='dict' and any(c[0]=='card' and c[3]==pos for c in candidates):
            return None
        for c in candidates:
            if c==pick or c[3]!=pos:
                continue
            for alt in re.split('[,;/]',unqualified(c[2])):
                terms = tokens(alt)
                if len(terms)>1 and ' '.join(terms) in ' '.join(cue):
                    return None
    return pick

def run(path):
    links,pool = read_data(path)
    original = set(random.Random(int(BASE,16)).sample(links,100))
    remaining = [x for x in links if x not in original]
    random.Random(int(BASE,16)+1).shuffle(remaining)
    print('Frozen v1, proposed v2 and overlap counts on the full pool:')
    for name,group in [('initial',sorted(original)),('held out',remaining)]:
        print(name,len(group),Counter((bool(loose),bool(first),bool(refined(x,pool[x[3]])))
              for x in group for loose,first,_ in [choose(x,pool[x[3]])]))
    # First 100 random links permit a comparison of coverage at equal size.
    # Continue only for accepted links to obtain 100 fresh automatic decisions.
    rows = []
    count = 0
    for link in remaining:
        c = pool[link[3]]
        pick = refined(link,c)
        if len(rows)<100 or pick:
            rows.append((link,*choose(link,c)[:2],pick))
            count += int(bool(pick))
        if count==100:
            break
    assert count==100
    return rows

if __name__ == '__main__':
    for i,(link,loose,first,pick) in enumerate(run(sys.argv[1]),1):
        if '--blind' in sys.argv:
            print(i,link[1],link[2],link[3],sep=' | ')
        else:
            print(i,link[3],*(c[2] if c else '-' for c in (loose,first,pick)),sep=' | ')
