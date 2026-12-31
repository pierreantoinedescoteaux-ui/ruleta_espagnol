"""Read the real research branch heads. Never merge, push or run a sibling's code."""
from pathlib import Path, PurePosixPath
import argparse
import json
import subprocess
import sys

WAVE = 3
OWNERS = ('INTEGRATE', 'REUSE', 'COMPOSE', 'TUTOR')
PREFIX = f'research/w{WAVE}-'
ROOT = Path(__file__).resolve().parents[2]
STATES = ('partial', 'blocked', 'negative', 'candidate')


def git(*args):
    p = subprocess.run(['git', *args], cwd=ROOT, capture_output=True, text=True)
    if p.returncode:
        raise ValueError(f'git {args[0]} failed. Check remote access and history. No verified status.')
    return p.stdout.rstrip('\n')


def ancestor(older, newer):
    return subprocess.run(['git', 'merge-base', '--is-ancestor', older, newer],
                          cwd=ROOT, capture_output=True).returncode == 0


def snapshot():
    # Resolve names once, fetch specific objects without moving any local branch.
    rows = git('ls-remote', '--heads', 'origin', 'refs/heads/'+PREFIX+'*',
               'refs/heads/research/waves').splitlines()
    refs = {ref.removeprefix('refs/heads/'): sha for sha, ref in map(str.split, rows)}
    heads = {o: refs.get(PREFIX+o) for o in ('base', *OWNERS)}
    if not heads['base']:
        raise ValueError('Missing wave base. Do not substitute main.')
    if refs.get('research/waves') != heads['base']:
        raise ValueError('Coordinator pointer changed or missing. Check research/waves before continuing.')
    missing = [sha for sha in set(heads.values()) if sha and not ancestor(sha, sha)]
    if missing:
        git('fetch', '--no-tags', 'origin', *missing)
    return heads


def folder(role):
    return 'research/'+role+'/'


def record(role):
    return folder(role)+f'wave-{WAVE}.json'


def paths(base, tip):
    return set(git('diff', '--no-renames', '--name-only', '-z', base, tip).split('\0')) - {''}


def validate(role, note, heads, touched, tip):
    base = heads['base']
    if not isinstance(note, dict) or (note.get('owner'), note.get('wave'), note.get('base')) != (role, WAVE, base):
        raise ValueError('wrong owner, wave or base')
    if note.get('state') not in STATES:
        raise ValueError('unknown state')
    for k in ('finding', 'next', 'limit'):
        if not isinstance(note.get(k), str) or not note[k].strip():
            raise ValueError('missing '+k)
    inputs = note.get('inputs', {})
    if not isinstance(inputs, dict) or set(inputs) - (set(OWNERS)-{role}):
        raise ValueError('invalid dependency')
    if role == 'INTEGRATE' and note['state']=='candidate' and set(inputs) != set(OWNERS)-{role}:
        raise ValueError('pin all three engines, including those used at base')
    newer = []
    for name, sha in inputs.items():
        if not isinstance(sha,str) or len(sha)!=40 or any(c not in '0123456789abcdef' for c in sha):
            raise ValueError('expected full commit ID')
        if sha != base and (not heads[name] or not ancestor(base, sha) or not ancestor(sha, heads[name])):
            raise ValueError('unverified dependency '+name)
        if heads[name]!=sha:
            newer.append(name)
    if note['state'] in ('candidate','negative'):
        if not isinstance(note.get('replay'),str) or not note['replay'].strip():
            raise ValueError('missing replay instructions')
        proof = note.get('proof')
        if (not isinstance(proof,str) or not proof.startswith(folder(role)) or proof not in touched
            or '..' in PurePosixPath(proof).parts or proof==record(role)
            or not git('ls-tree',tip,'--',proof).startswith('100644 blob ')
            or not git('show',tip+':'+proof).strip()):
            raise ValueError('need new or changed nonempty text evidence in own folder')
    return note['state'], newer


def inspect(role, heads, tip):
    base = heads['base']
    if not tip:
        return 'absent', [], ''
    if tip == base:
        return 'no checkpoint', [], ''
    if not ancestor(base, tip):
        raise ValueError('wrong base or shallow history')
    touched = paths(base, tip)
    if any(not p.startswith(folder(role)) for p in touched):
        raise ValueError('changes outside '+folder(role))
    path = record(role)
    if path not in touched:
        return 'unreported', [], ''
    if path not in paths(tip+'^1',tip):
        return 'checkpoint outdated', [], ''
    note = json.loads(git('show',tip+':'+path))
    state, newer = validate(role,note,heads,touched,tip)
    return state, newer, note['next']


def local(role,heads):
    if git('branch','--show-current') != PREFIX+role:
        raise ValueError('use a dedicated checkout on '+PREFIX+role)
    head = git('rev-parse','HEAD')
    remote = heads[role]
    if not remote or not ancestor(heads['base'],head) or not ancestor(remote,head):
        raise ValueError('missing, behind, shallow or divergent branch. Inspect before updating.')
    changed = paths(heads['base'],head) | paths('HEAD','--') | set(
        git('ls-files','--others','--exclude-standard','-z').split('\0')) - {''}
    if any(not p.startswith(folder(role)) for p in changed):
        raise ValueError('unrelated files in worktree. Preserve them and isolate your run.')
    return head


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('action', choices=['board','start','check'])
    ap.add_argument('owner', nargs='?', choices=OWNERS)
    a=ap.parse_args()
    if (a.action=='board') != (a.owner is None):
        ap.error('use board alone, or start/check OWNER')
    heads=snapshot()
    print('Base',heads['base'],'· remote commits only · never certifies learning or deployment')
    if a.owner:
        head=local(a.owner,heads)
        if a.action=='start':
            print('Local',head,'remote',heads[a.owner], 'scope',folder(a.owner))
            print('Read research/waves/'+a.owner+'.md and resume from',record(a.owner))
            if git('status','--porcelain'):
                print('Uncommitted work exists. Inspect it before resuming.')
            return
        if git('status','--porcelain'):
            raise ValueError('commit your checkpoint first')
    failed=False
    for name in ([a.owner] if a.owner else OWNERS):
        tip=head if a.owner else heads[name]
        try:
            state,newer,nxt=inspect(name,heads,tip)
            print(name,tip or '-',state, ('· recheck '+','.join(newer)) if newer else '',nxt)
            if state not in STATES or newer:
                failed=True
        except ValueError as e:
            print(name,tip,'needs review:',e)
            failed=True
    if failed and a.owner:
        raise ValueError('checkpoint incomplete or newer inputs available. Preserve progress and reconcile.')
    if failed:
        print('Some results missing or out of date. Use the last verified baseline for those inputs.')


if __name__=='__main__':
    try:
        main()
    except ValueError as e:
        sys.exit(str(e))
