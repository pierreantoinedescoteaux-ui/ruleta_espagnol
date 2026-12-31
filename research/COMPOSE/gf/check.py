"""Validate pinned GF/RGL as an offline authoring option, never grade failed parses."""
from itertools import product
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

rgl = Path(sys.argv[1]).resolve()
actors = {'Me': (['', 'yo'], 'voy', 'me'), 'You': (['', 'tú'], 'vas', 'te'),
          'Us': (['', 'nosotros', 'nosotras'], 'vamos', 'nos')}
actions = {'Put': 'poner', 'Remove': 'quitar', 'Try': 'probar'}
items = {'Boots': 'las botas', 'Dress': 'el vestido blanco',
         'Gloves': 'los guantes negros', 'Coat': 'el abrigo rojo'}


def run(commands):
    batch = '\n'.join(['i Plan.pgf', *commands, ''])
    out = subprocess.run(['gf', '--run'], cwd=work, input=batch, text=True,
                         capture_output=True, check=True)
    return [line.strip() for line in out.stdout.splitlines() if line.strip()]


with tempfile.TemporaryDirectory() as work:
    for src in Path(__file__).parent.glob('*.gf'):
        shutil.copy(src, work)
    subprocess.run(['gf', '-make', f'--path=.:{rgl}/alltenses:{rgl}/prelude',
                    'PlanSpa.gf'], cwd=work, check=True)
    valid, excluded, changed = {}, set(), {}
    for actor, act, item in product(actors, actions, items):
        subjects, go, clitic = actors[actor]
        verb, obj = actions[act], items[item]
        tree = f'Say {actor} {act} {item}'
        other = 'te' if clitic == 'me' else 'me'
        for subject in subjects:
            for body in [f'{go} a {verb} &+ {clitic}', f'{clitic} {go} a {verb}']:
                valid[f'{subject} {body} {obj}'.strip()] = tree
        for body in [f'{go} a {verb}', f'{other} {go} a {verb}',
                     f'{go} a {verb} &+ {other}', f'{clitic} {go} a {verb} &+ {clitic}']:
            excluded.add(f'{body} {obj}')
        changed[f'{other} {"vas" if other == "te" else "voy"} a {verb} {obj}', tree] = other
    forms = run(['l -all '+t for t in sorted(set(valid.values()))])
    assert set(forms) == set(valid) and len(forms) == 168
    assert len({s.replace(' &+ ', '') for s in forms}) == len(forms)
    # Only reverse the binding of known infinitive+clitic words for the GF shell.
    assert run([f'p "{s}"' for s in valid]) == list(valid.values())
    failures = run([f'p "{s}"' for s in sorted(excluded)])
    assert len(failures) == len(excluded) and all(s.startswith('The parser failed') for s in failures)
    parsed = run([f'p "{s}"' for s, _ in changed])
    assert parsed == [valid[s] for s, _ in changed]
    assert all(valid[s] != original for s, original in changed)
    print(len(forms), 'valid forms,', len(excluded), 'out of grammar,', len(changed), 'speaker changes')
    print([s.replace(' &+ ', '') for s in forms if valid[s] == 'Say Me Put Boots'])
