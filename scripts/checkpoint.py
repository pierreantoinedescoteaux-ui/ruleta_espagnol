"""Read-only handoff summary. Optionally run integration checks. Never commit or push."""
import argparse
from pathlib import Path
import re
import subprocess
import sys
import tomllib

ROOT = Path(__file__).resolve().parents[1]


def run(*command):
    result = subprocess.run(command, cwd=ROOT, text=True, stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT)
    if result.returncode:
        print(result.stdout, file=sys.stderr)
        raise SystemExit(result.returncode)
    return result.stdout.strip()


def learning_direction(root):
    """Surface the decision even if the handoff grows. Check links, not pedagogy."""
    guide = 'LEARNING-DESIGN.md#north-star'
    evidence = 'ENGINE-RESEARCH.md#evidence-for-the-north-star'
    for name in ['README.md', 'AGENTS.md', 'docs/RESUME.md', 'docs/ENGINE-RESEARCH.md', 'docs/TESTING.md']:
        prefix = 'docs/' if '/' not in name else ''
        text = (root / name).read_text().partition('## Earlier handoffs')[0]
        targets = [guide] if name == 'docs/ENGINE-RESEARCH.md' else [guide, evidence]
        for target in targets:
            if f']({prefix}{target})' not in text:
                raise SystemExit(f'Restore the learning handoff in {name} → {target}')

    def section_for(target, heading):
        text = (root / 'docs' / target.split('#')[0]).read_text()
        section = text.partition(f'\n## {heading}\n')[2].partition('\n## ')[0].strip()
        if not section:
            raise SystemExit(f'Missing learning handoff section → {target}')
        return section

    section_for(evidence, 'Evidence for the north star')
    section_for(guide, 'Learning something new')
    section_for(guide, 'Choosing the question')
    section_for(evidence, 'Research index')
    direction = section_for(guide, 'North star').split('\n\n', 1)[0]
    headline = direction.removeprefix('**').partition('**')[0].strip()
    opening = (root / 'README.md').read_text().split('\n\n', 3)[:3]
    if not headline or not any(headline in block for block in opening):
        raise SystemExit('Keep the README opening aligned with the learning north star')
    return direction


def verify(check_tests=True):
    # Both tools should send specialists the same brief.
    codex = {p.stem: p for p in (ROOT/'.codex/agents').glob('*.toml')}
    claude = {p.stem: p for p in (ROOT/'.claude/agents').glob('*.md')}
    if not codex or codex.keys() != claude.keys():
        raise SystemExit(f'Check paired roles: {codex.keys() ^ claude.keys()}')
    for name, path in codex.items():
        spec = tomllib.loads(path.read_text())
        text = claude[name].read_text()
        instructions = text.split('---',2)[-1].strip()
        if (spec['name'] != name or f'name: {name}\n' not in text or
                spec['developer_instructions'] != instructions):
            raise SystemExit(f'Agent instructions disagree for {name}')
    print(f'{len(codex)} paired roles OK')
    worker = (ROOT/'sw.js').read_text()
    run(sys.executable,"scripts/offline_integrity.py","--check")
    paths = set(re.findall(r"'((?:js|css|assets|vendor|checker)/[^']+)'",worker))
    files = {p.relative_to(ROOT).as_posix() for folder in ['js','css','assets','vendor']
             for p in (ROOT/folder).rglob('*') if p.is_file() and not p.name.startswith('.')}
    files.update('checker/'+p.name for p in (ROOT/'checker').glob('*.js'))
    if files != paths:
        raise SystemExit(f'Offline file mismatch: {sorted(files ^ paths)}')
    version = re.search(r"VERSION = 'ruleta-v([^']+)'",worker)
    if not version or version[1] not in (ROOT/'index.html').read_text():
        raise SystemExit('Check release version in sw.js and Réglages')
    print(f'{len(files)} offline files and version {version[1]} OK')
    run('git','diff','--check','HEAD')
    run(sys.executable,'scripts/import-cafe.py','--check')
    print('Diff and café source OK')
    print(run('node','scripts/audit-gloss.mjs'))
    print(run('node','scripts/audit-senses.mjs'))
    print(run('node','scripts/content-batch.mjs','--check'))
    print(run('node','scripts/foundations.mjs','--check'))
    print(run('node','scripts/unit-path.mjs','--check'))
    print(run('node','scripts/metadata.mjs','--check'))
    print(run('node','scripts/audit-replay.mjs'))
    print(run('node','scripts/check-pilots.mjs'))
    print(run('node','scripts/study-composition.mjs'))
    run(sys.executable,'-B','tests/areas_test.py')
    run(sys.executable,'-B','tests/word_import_test.py')
    run(sys.executable,'-B','tests/acceptance_test.py')
    run(sys.executable,'-B','tests/visual_gallery_test.py')
    run(sys.executable,'-B','tests/ui_review_test.py')
    run(sys.executable,'-B','tests/integration_map_test.py')
    print(run(sys.executable,'-B','scripts/integration_map.py','--check'), flush=True)
    run(sys.executable,'-B','tests/production_trial_test.py')
    run(sys.executable,'-B','tests/concept_candidates_test.py')
    run(sys.executable,'-B','tests/lexical_candidates_test.py')
    run(sys.executable,'-B','tests/lexical_reuse_test.py')
    run(sys.executable,'-B','tests/wave_test.py')
    run(sys.executable,'-B','scripts/word_map.py','--check')
    print('Requirement tracking checks OK')
    if not check_tests:
        return
    tests = sorted(str(p.relative_to(ROOT)) for p in (ROOT/'tests').glob('*.test.mjs'))
    if not tests:
        raise SystemExit('No test files found')
    run('node','--test',*tests)
    print(f'{len(tests)} Node test files passed')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true',help='verify agents, offline files, data and tests')
    parser.add_argument('--mobile',action='store_true',help='also run the local Playwright flows')
    parser.add_argument('--history',action='store_true',help='also print earlier release notes')
    args = parser.parse_args()
    print('Learning north star ·', learning_direction(ROOT), flush=True)
    print(run(sys.executable,'-B','scripts/areas.py','--check'), flush=True)
    print(run('git','status','--short','--branch'))
    print(run('git','log','-2','--oneline'))
    resume=(ROOT/'docs/RESUME.md').read_text()
    print((resume if args.history else resume.partition('## Earlier handoffs')[0]).strip(), flush=True)
    check = args.check or args.mobile
    if not check:
        print(run(sys.executable,'-B','scripts/integration_map.py','--check'), flush=True)
    print(run('node', 'scripts/content-review.mjs', *(['--check'] if check else [])), flush=True)
    validation = subprocess.run([sys.executable,'-B','scripts/acceptance.py','check'],cwd=ROOT)
    if check:
        validation.check_returncode()
        verify()
    if args.mobile:
        # Stream completed flows so a long run can be resumed at the failing one.
        subprocess.run([sys.executable,'-u','scripts/smoke.py'],cwd=ROOT,check=True)


if __name__ == '__main__':
    main()
