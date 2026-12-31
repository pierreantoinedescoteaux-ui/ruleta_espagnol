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

    def run(commands):
        script = '\n'.join(['i Ruleta.pgf', *commands, ''])
        output = subprocess.run(['gf', '--run'], cwd=tmp, text=True, input=script,
                                capture_output=True, check=True)
        lines = [s.strip() for s in output.stdout.splitlines() if s.strip()]
        if len(lines) != len(commands):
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
        assert len(set(rendered)) == len(trees)
        for tree, pair in examples.items():
            assert rendered[trees.index(tree)] == pair[i], (tree, rendered[trees.index(tree)])
        # The GF command shell takes tokenized input. Undo French binding.
        tokenized = [s.replace("j'", "j' ") for s in rendered]
        parsed = run([f'p -lang={lang} "{s}"' for s in tokenized])
        assert parsed == trees
        print(lang, len(rendered), 'distinct strings parsed back to the source trees')
    # Report current coverage. A parse failure is not a grade.
    for text in ['yo compro las botas rojas', 'compro las botas rojas', 'yo compro las botas rojos']:
        print(text, run([f'p -lang=RuletaSpa "{text}"'])[0])
