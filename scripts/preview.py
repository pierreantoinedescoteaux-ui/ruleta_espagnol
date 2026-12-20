"""Stage a new private preview under an existing local server root without overwriting a build."""
from argparse import ArgumentParser
from pathlib import Path
import re
from shutil import copy2, copytree
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]


def slug(value):
    if not re.fullmatch('[a-z][a-z0-9-]*', value):
        raise ValueError('Use a lowercase preview name')
    return value


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path, help='Existing server root outside the checkout')
    parser.add_argument('name', type=slug)
    parser.add_argument('--seed', type=slug, action='append', default=[],
                        help='Earlier preview to copy on first load, most recent first')
    args = parser.parse_args()
    root = args.directory.resolve()
    target = root / args.name
    if not root.is_dir() or root.is_relative_to(ROOT) or target.exists():
        parser.error('Choose an existing external directory and an unused preview name')
    with TemporaryDirectory(dir=root) as tmp:
        stage = Path(tmp) / args.name
        stage.mkdir()
        for folder in ['assets', 'css', 'js', 'vendor']:
            copytree(ROOT / folder, stage / folder)
        for file in ['index.html', 'manifest.webmanifest', 'sw.js']:
            copy2(ROOT / file, stage / file)
        store = stage / 'js/store.js'
        text = store.read_text()
        worker = stage / 'sw.js'
        cache = worker.read_text()
        key = "const KEY = 'ruleta.v1';"
        if text.count(key) != 1 or text.count('localStorage.getItem(KEY)') != 1 or cache.count('ruleta-v') != 2:
            raise SystemExit('Storage or cache conventions changed. Review preview isolation.')
        fallback = ['localStorage.getItem(KEY)']
        if args.seed:
            fallback.extend(f"localStorage.getItem('{s}.ruleta.v1')" for s in args.seed)
            fallback.append("localStorage.getItem('ruleta.v1')")
        text = text.replace(key, f"const KEY = '{args.name}.ruleta.v1';")
        store.write_text(text.replace('localStorage.getItem(KEY)', ' ?? '.join(fallback)))
        worker.write_text(cache.replace('ruleta-v', args.name + '-ruleta-v'))
        stage.rename(target)
    print(f'Staged {target}')


if __name__ == '__main__':
    main()
