"""Use a locally installed GF compiler and a precompiled RGL. No downloads."""
import itertools
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

rgl = Path(sys.argv[1]).resolve()
with tempfile.TemporaryDirectory() as tmp:
    for source in Path(__file__).parent.glob('Ruleta*.gf'):
        shutil.copy(source, tmp)
    subprocess.run(['gf', '-make', f'--path=.:{rgl}/alltenses:{rgl}/prelude',
                    'RuletaFre.gf', 'RuletaSpa.gf'], cwd=tmp, check=True)

    def run(commands, expected=None):
        script = '\n'.join(['i Ruleta.pgf', *commands, ''])
        output = subprocess.run(['gf', '--run'], cwd=tmp, text=True, input=script,
                                capture_output=True, check=True)
        lines = [s.strip() for s in output.stdout.splitlines() if s.strip()]
        if len(lines) != (len(commands) if expected is None else expected):
            raise ValueError(f'Unexpected GF output: {output.stderr} / {lines[:5]}')
        return lines

    trees = [f'Say {actor} {verb} ({num} {color} {noun})'
             for actor, verb, num, color, noun in itertools.product(
                 ['Me', 'Us'], ['Buy', 'See'], ['Single', 'Several'],
                 ['Red', 'Green', 'White'], ['Boot', 'Book', 'Dress', 'Apple'])]
    examples = {
        'Say Me Buy (Several Red Boot)': ("j'achète les bottes rouges", 'yo compro las botas rojas'),
        'Say Us See (Single White Dress)': ('nous voyons la robe blanche', 'nosotros vemos el vestido blanco'),
        'Say Me See (Several Green Book)': ('je vois les livres verts', 'yo veo los libros verdes'),
        'Say Me Buy (Single Red Apple)': ("j'achète la pomme rouge", 'yo compro la manzana roja')
    }
    for i, lang in enumerate(['RuletaFre', 'RuletaSpa']):
        rendered = run([f'l -bind -lang={lang} {tree}' for tree in trees])
        if lang == 'RuletaSpa':
            spanish = rendered
        assert len(set(rendered)) == len(trees)
        for tree, pair in examples.items():
            assert rendered[trees.index(tree)] == pair[i], (tree, rendered[trees.index(tree)])
        # The GF command shell takes tokenized input. Undo French binding.
        tokenized = [s.replace("j'", "j' ") for s in rendered]
        parsed = run([f'p -lang={lang} "{s}"' for s in tokenized])
        assert parsed == trees
        print(lang, len(rendered), 'distinct strings parsed back to the source trees')
    # Independent expectations for verbs. Do not turn arbitrary parse failures
    # into negative grades. This grammar covers just one type of statement.
    verb_forms = {
        'compro': ('compramos', 'compre'), 'compramos': ('compro', 'compremos'),
        'veo': ('vemos', 'vea'), 'vemos': ('veo', 'veamos'),
    }
    variants, invalid, alternate = {}, set(), {}
    for tree, sentence in zip(trees, spanish, strict=True):
        subject, verb, obj = sentence.split(' ', 2)
        assert subject == ('yo' if tree.startswith('Say Me ') else 'nosotros')
        other, subjunctive = verb_forms[verb]
        variants[sentence] = tree
        variants[f'{verb} {obj}'] = tree
        if subject == 'nosotros':
            variants[f'nosotras {verb} {obj}'] = tree
        # A change in speaker is grammatical but changes the intended reply.
        alternate[f'{other} {obj}'] = tree
        invalid.add(f'{subject} {other} {obj}')
        invalid.add(f'{subject} {subjunctive} {obj}')
        # Change number on the adjective alone.
        wrong = obj[:-1] if obj.endswith('s') else obj + 's'
        invalid.add(f'{verb} {wrong}')
    invalid.update(['yo compro las botas rojos', 'compro las botas rojos'])
    assert len(variants) == 240 and len(invalid) == 290
    assert not set(variants).intersection(invalid)

    # Ask GF for every rendering as well. An embedded sentence (S) can
    # expose mood variants that do not fit a standalone statement (Utt).
    all_forms = run([f'l -all -lang=RuletaSpa {tree}' for tree in trees],
                    expected=len(variants))
    assert set(all_forms) == set(variants)

    def parse(texts):
        return run([f'p -lang=RuletaSpa "{s}"' for s in texts])

    for text, actual in zip(variants, parse(variants), strict=True):
        assert actual == variants[text], (text, actual)
    for text, actual in zip(alternate, parse(alternate), strict=True):
        assert actual == variants[text] and actual != alternate[text], (text, actual)
    for text, actual in zip(sorted(invalid), parse(sorted(invalid)), strict=True):
        assert actual.startswith('The parser failed at token'), (text, actual)
    print(len(variants), 'Spanish statements including 96 omissions and 48 nosotras forms')
    print(len(alternate), 'speaker changes distinguished,', len(invalid), 'non-targets excluded')
