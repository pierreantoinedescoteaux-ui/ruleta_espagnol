"""Research sign-in and board. Only claim publishes, and only an empty reservation commit."""
from pathlib import Path, PurePosixPath
import argparse
import json
import re
import secrets
import subprocess
import sys

WAVE = 3
OWNERS = ('INTEGRATE', 'REUSE', 'COMPOSE', 'TUTOR')
PREFIX = f'research/w{WAVE}-'
# Independent challengers are opt-in and never required inputs to INTEGRATE.
EXTRAS = ('KNOWLEDGE', 'VALIDATE')
ROLES = OWNERS + EXTRAS


def branch(role):
    return f'research/CLAUDE-{role}-A' if role in EXTRAS else PREFIX+role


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
               'refs/heads/research/waves', *('refs/heads/'+branch(x) for x in EXTRAS)).splitlines()
    refs = {ref.removeprefix('refs/heads/'): sha for sha, ref in map(str.split, rows)}
    heads = {o: refs.get(branch(o)) for o in ('base', *ROLES)}
    if not heads['base']:
        raise ValueError('Missing wave base. Do not substitute main.')
    if refs.get('research/waves') != heads['base']:
        raise ValueError('Coordinator pointer changed or missing. Check research/waves before continuing.')
    missing = [sha for sha in set(heads.values()) if sha and not ancestor(sha, sha)]
    if missing:
        git('fetch', '--no-tags', 'origin', *missing)
    return heads


def folder(role):
    return 'research/'+role+('-CLAUDE' if role in EXTRAS else '')+'/'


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
        # An empty reservation does not change the engine being tested.
        if heads[name]!=sha and (not heads[name] or paths(sha,heads[name])):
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
    if git('branch','--show-current') != branch(role):
        raise ValueError('use a dedicated checkout on '+branch(role))
    head = git('rev-parse','HEAD')
    remote = heads[role]
    if not remote or not ancestor(heads['base'],head) or not ancestor(remote,head):
        raise ValueError('missing, behind, shallow or divergent branch. Inspect before updating.')
    changed = paths(heads['base'],head) | paths('HEAD','--') | set(
        git('ls-files','--others','--exclude-standard','-z').split('\0')) - {''}
    if any(not p.startswith(folder(role)) for p in changed):
        raise ValueError('unrelated files in worktree. Preserve them and isolate your run.')
    return head


def reservation(role, heads):
    """The first empty commit is a public run ID, independent of later status edits."""
    base, tip = heads['base'], heads[role]
    if not tip or tip == base:
        return None
    if not ancestor(base, tip):
        raise ValueError('unrelated or shallow branch')
    first = git('rev-list', '--first-parent', '--reverse', base+'..'+tip).splitlines()[0]
    message = git('show', '-s', '--format=%B', first)
    match = re.fullmatch(f'Claim wave {WAVE} {role} run ([0-9a-f]{{12}})', message)
    if not match or git('show','-s','--format=%P',first) != base or paths(base,first):
        raise ValueError('existing work without a verified reservation. Preserve it and coordinate.')
    return match[1]


def claim(role, heads):
    """Race with a normal fast-forward push. Never include local changes in a claim."""
    base, remote = heads['base'], heads[role]
    if remote and remote != base:
        raise ValueError(f'{role} already reserved by run {reservation(role,heads)}. Stop this duplicate.')
    if not remote and role not in EXTRAS:
        raise ValueError('missing wave branch')
    if git('branch','--show-current') != branch(role) or git('rev-parse','HEAD') != base:
        raise ValueError('expected a fresh checkout of '+branch(role)+' at the wave base')
    if git('status','--porcelain'):
        raise ValueError('preserve existing changes and use a fresh checkout')
    run = secrets.token_hex(6)
    commit = git('commit-tree', base+'^{tree}', '-p', base, '-m', f'Claim wave {WAVE} {role} run {run}')
    print('Attempting', role, 'run', run, 'commit', commit, flush=True)
    try:
        git('push','--no-follow-tags','origin',commit+':refs/heads/'+branch(role))
    except ValueError:
        # The server may have accepted the push just before a connection loss.
        pass
    current = snapshot()
    if current['base'] != base or current[role] != commit:
        winner = reservation(role,current)
        if winner:
            raise ValueError(f'{role} already reserved by run {winner}. Stop this duplicate.')
        raise ValueError('reservation not verified. Check push access and board before starting.')
    if git('branch','--show-current') != branch(role) or git('rev-parse','HEAD') != base:
        raise ValueError('reserved remotely but local checkout changed. Preserve work and inspect.')
    git('merge','--ff-only','--no-autostash',commit)
    print('Confirmed', role, 'run', run, 'on', branch(role), 'scope', folder(role))
    return run


def verify_run(role,heads,run):
    active = reservation(role,heads)
    if not active:
        raise ValueError('no reservation. Use claim before starting.')
    if run != active:
        raise ValueError('run mismatch. Stop this duplicate. Resume only with the original assignment.')
    return local(role,heads)


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('action', choices=['board','claim','start','check'])
    ap.add_argument('owner', nargs='?', choices=ROLES)
    ap.add_argument('--run', help='original reservation ID for resume and check')
    a=ap.parse_args()
    if (a.action=='board') != (a.owner is None):
        ap.error('use board alone, or claim/start/check OWNER')
    if a.run and a.action in ('board','claim'):
        ap.error('--run applies to start and check only')
    heads=snapshot()
    print('Base',heads['base'],'· remote commits only · never certifies learning or deployment')
    if a.owner:
        if a.action=='claim':
            claim(a.owner,heads)
            return
        head=verify_run(a.owner,heads,a.run)
        if a.action=='start':
            print('Local',head,'remote',heads[a.owner], 'scope',folder(a.owner))
            print('Read the role brief and resume from',record(a.owner))
            if git('status','--porcelain'):
                print('Uncommitted work exists. Inspect it before resuming.')
            return
        if git('status','--porcelain'):
            raise ValueError('commit your checkpoint first')
    failed=False
    for name in ([a.owner] if a.owner else ROLES):
        tip=head if a.owner else heads[name]
        try:
            run=reservation(name,heads)
            if not run:
                print(name,tip or '-', 'unclaimed' if tip or name in EXTRAS else 'missing branch')
                failed |= name in OWNERS
                continue
            state,newer,nxt=inspect(name,heads,tip)
            if state=='unreported' and not paths(heads['base'],tip):
                state='claimed only'
            print(name,'run',run,tip or '-',state, ('· recheck '+','.join(newer)) if newer else '',nxt)
            if (state not in STATES or newer) and (name in OWNERS or a.owner):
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
