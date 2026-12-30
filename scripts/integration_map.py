"""Identify shared owners, callers and possible parallel implementations before UI work."""
import argparse
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
# A signal outside a known family is a question for review. It may be unrelated.
FAMILIES = {
    'calendar': ('plan-calendar plan-days goal-calendar trip-plan trip-ui',
                 r'plan-item|calendar-detail|practiceDays|learningGoal', 'R227 R228 R229'),
    'units': ('unit-path topic-art topic-view',
              r'path-unit|path-token|assets/topics/|data-path=|dataset\.path\b', 'R161'),
    'filters': ('filter-menu verb-filters',
                r'createElement\([\x27"]select|<select\b|aria-pressed|multiSelect\(', 'R158 R184'),
    'exercises': ('flow-controls word-lesson quiz recall part-practice repair-practice',
                  r'openQuiz|openRecall|quiz-next|data-drill|practiceMode|quiz-panel', 'R160 R179 R251'),
    'corrections': ('correction answer-parts accepted-answers',
                    r'checkWord\(|compareAnswer\(|renderCorrection\(|\.normalize\([\x27"]NFD', 'R244 R245 R249'),
    'preferences': ('learning-settings learning-policy quick-settings',
                    r'data-k=|prefs-|settings\.paceBand|resetSettings', 'R194 R205'),
    'navigation': ('search search-index advance',
                   r'pushState|replaceState|popstate|history\.back|location\.hash', 'R226 R233 R236'),
    'progress': ('review verb-progress scenario-progress',
                 r'wordReview|countPractice|recordPractice|recordWord|observeSentence', 'R158 R195 R249'),
    'recovery': ('backup-data cloud-backup offline',
                 r'localStorage|serviceWorker|syncBackup|exportBackup|restoreBackup', 'R220 R221 R230'),
    'audio': ('voice-input device-speech speech-packs',
              r'SpeechRecognition|speechSynthesis|autoMic|voiceInput', 'R223 R224'),
    'entry': ('welcome quick-settings goal-ui',
              r'first-visit|welcome-open|cloud-google|prefs-learning|next-step', 'R247 R252'),
}
IMPORT = re.compile(r"""(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)['"]\./([\w-]+)\.js['"]""")


def inventory(sources):
    imports={key:set(IMPORT.findall(text)) for key,text in sources.items()}
    groups={}
    for group,(roots,signal,checks) in FAMILIES.items():
        owners=set(roots.split())
        edges={owner:sorted(k for k,deps in imports.items() if owner in deps) for owner in sorted(owners)}
        known=owners.union(*edges.values())
        candidates=sorted(k for k,text in sources.items() if k not in known and re.search(signal,text))
        groups[group]=dict(callers=edges,inspect=candidates,tests=checks.split())
    return groups


def sources():
    files={p.stem:p.read_text() for p in (ROOT/'js').glob('*.js')}
    files['index.html']=(ROOT/'index.html').read_text()
    return files


def render(groups):
    lines=[]
    for key,row in groups.items():
        lines.append('## '+key)
        for owner,users in row['callers'].items():
            lines.append(f"- {owner} ← {', '.join(users) or '(no direct JS import found)'}")
        lines.append('- Also inspect · '+(', '.join(row['inspect']) or 'no extra signal'))
        lines.append('- Suggested checks · '+' '.join(row['tests']))
    return '\n'.join(lines)


def verify(groups,files,bindings):
    missing={owner for g in groups.values() for owner in g['callers'] if owner not in files}
    unbound={test for g in groups.values() for test in g['tests'] if test not in bindings}
    if missing or unbound:
        raise ValueError(f'Update integration owners {sorted(missing)} or checks {sorted(unbound)}')


def preferences(text,intents):
    keys=re.findall(r"""\bdata-k=["']([^"']+)["']""",text)
    named=[key for group in intents.values() for key in group]
    warnings=[]
    for key in sorted(set(keys+named)):
        if key not in named: warnings.append(f'{key} · new setting needs a learner goal and a reason to expose it')
        elif key not in keys: warnings.append(f'{key} · removed or moved, check old profiles and reset behavior')
        if keys.count(key)>1 or named.count(key)>1: warnings.append(f'{key} · duplicate control or owner, verify synchronization')
    return warnings


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('family',nargs='*',help='calendar units filters exercises corrections entry')
    parser.add_argument('--json',action='store_true')
    parser.add_argument('--check',action='store_true',help='Verify owners and surface consumer drift')
    parser.add_argument('--since',metavar='REF',help='Review the worktree against a commit')
    args=parser.parse_args()
    if set(args.family)-set(FAMILIES): parser.error('Unknown family. Choose '+' '.join(FAMILIES))
    files=sources()
    groups=inventory(files)
    ids={line.split()[0] for line in (ROOT/'data/acceptance.txt').read_text().splitlines() if line.strip()}
    verify(groups,files,ids)
    if args.check:
        intents=json.loads((ROOT/'tests/setting-intents.json').read_text())
        for flag in preferences(files['index.html'],intents):
            print('Preference review · '+flag)
        old=(ROOT/'tests/integration-reference.txt').read_text().strip()
        changed=set(old.splitlines()) ^ set(render(groups).splitlines())
        if changed:
            print('Review changed consumer coverage. Inspect the diff before refreshing the inventory.')
            for row in sorted(changed): print(('- ' if row in old.splitlines() else '+ ')+row)
        else: print('Integration inventory current · '+str(len(groups))+' families')
        return
    if args.since:
        def git(*args):
            return subprocess.check_output(['git',*args],cwd=ROOT,text=True).splitlines()
        paths=git('diff','--name-only',args.since,'--')+git('ls-files','--others','--exclude-standard')
        keys={Path(p).stem if p.startswith('js/') else p for p in paths}
        affected=set(args.family)
        for group,row in groups.items():
            family=set(row['callers']).union(*row['callers'].values(),row['inspect'])
            if family & keys: affected.add(group)
        if not args.json:
            print('Changed files · '+str(len(keys))+'. Inspect CSS, graphics and unrecognized routes manually.')
        # A new feature can bypass all known routes. Never interpret no hits as no work.
        args.family=sorted(affected)
    result={k:groups[k] for k in args.family} if args.family else groups
    print(json.dumps(result,indent=2) if args.json else render(result))


if __name__=='__main__':
    main()
