"""Execute real checks. No learner data or browser traces enter the public log."""
import ast
from datetime import datetime, timezone
import hashlib
from pathlib import Path
import re
import subprocess
import sys
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]


def utc():
    return datetime.now(timezone.utc).strftime('%Y-%m-%dT%H%M%SZ')


def fingerprint(*values):
    h = hashlib.sha256()
    for value in values:
        h.update(value if isinstance(value, bytes) else value.encode())
        h.update(b'\0')
    return h.hexdigest()[:20]


def app_id():
    paths = [ROOT / f for f in ('index.html', 'sw.js', 'manifest.webmanifest', 'update.html')]
    for folder in ('js', 'css', 'assets', 'vendor'):
        paths.extend(p for p in (ROOT / folder).rglob('*') if p.is_file())
    paths.extend((ROOT/'checker').glob('*.js'))
    return fingerprint(*(value for path in sorted(paths)
                         for value in (path.relative_to(ROOT).as_posix(), path.read_bytes())))


def mobile_versions(source):
    """Track the runner and each flow's helper dependencies, excluding registration order."""
    tree = ast.parse(source)
    registry = [n for n in tree.body if isinstance(n, ast.Assign)
                and getattr(n.targets[0], 'id', '') == 'CHECKS']
    if len(registry)!=1 or not isinstance(registry[0].value,(ast.List,ast.Tuple)):
        raise ValueError('Expected one mobile CHECKS list')
    names = [getattr(n,'id',None) for n in registry[0].value.elts]
    functions = [n for n in tree.body if isinstance(n,ast.FunctionDef)]
    funcs = {n.name:n for n in functions}
    if (not names or len(set(names))!=len(names) or not set(names)<=funcs.keys()
            or len(funcs)!=len(functions) or 'main' not in funcs):
        raise ValueError('Duplicate or missing mobile flow')
    # Module imports, constants, server and runner affect every browser. An
    # additional scenario or a helper used only by it leaves other dates valid.
    shared = fingerprint(*(ast.dump(n) for n in tree.body
                           if n is not registry[0] and not isinstance(n,ast.FunctionDef)))
    bodies = {key:ast.dump(fn) for key,fn in funcs.items()}
    refs = {key:{n.id for n in ast.walk(fn) if isinstance(n,ast.Name) and n.id in funcs}
            for key,fn in funcs.items()}

    def version(name):
        seen, pending = set(), {name,'main'}
        while pending:
            key=pending.pop()
            seen.add(key)
            pending.update(refs[key]-seen)
        return fingerprint(shared,*(bodies[key] for key in sorted(seen)))
    return {'@'+name:version(name) for name in names}


def inventory():
    versions = mobile_versions((ROOT / 'scripts/smoke.py').read_text())
    versions['@visual_gallery'] = fingerprint(versions['@visual_gallery'],versions['@plan_calendar'],
        *((ROOT/'scripts'/name).read_bytes() for name in
          ('visual_gallery.py','visual_metrics.js','visual_report.py','action_audit.py','action_trace.js')))
    for path in sorted((ROOT/'tests').glob('*.test.mjs')):
        versions[path.name.removesuffix('.test.mjs')] = fingerprint(path.read_bytes())
    return versions


def junit(xml, selected):
    """Treat skips, empty files, errors and missing results as non-passes."""
    cases = {name:[] for name in selected}
    for case in ET.fromstring(xml).iter('testcase'):
        suite = Path(case.get('file','')).name.removesuffix('.test.mjs')
        if suite not in cases:
            raise ValueError('Unmapped test case in Node report: '+suite)
        state = ('fail' if case.find('failure') is not None or case.find('error') is not None
                 else 'incomplete' if case.find('skipped') is not None else 'pass')
        cases[suite].append(state)
    return {name:'fail' if 'fail' in states else
            'pass' if states and set(states)=={'pass'} else 'incomplete'
            for name,states in cases.items()}


def collect(selected):
    versions = inventory()
    if not selected or set(selected)-versions.keys():
        raise ValueError('Empty selection or invalid test reference')
    start, app = utc(), app_id()
    revision = subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip()
    results = dict.fromkeys(selected,'incomplete')
    node = sorted(n for n in selected if not n.startswith('@'))
    mobile = sorted(n[1:] for n in selected if n.startswith('@'))
    if node:
        proc = subprocess.run(['node','--test','--test-reporter=junit',
            *['tests/'+name+'.test.mjs' for name in node]],cwd=ROOT,stdout=subprocess.PIPE)
        states = junit(proc.stdout,node)
        if proc.returncode and 'fail' not in states.values():
            raise RuntimeError('Node exited without attributable failures')
        results.update(states)
        print('Node suites',len(states),{k:v for k,v in states.items() if v!='pass'},flush=True)
    if mobile:
        command = [sys.executable,'-Bu','scripts/smoke.py','--only',*mobile]
        with subprocess.Popen(command,cwd=ROOT,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,
                              text=True,encoding='utf-8') as proc:
            for line in proc.stdout:
                print(line,end='',flush=True)
                match = re.match(r'^(\w+) (OK$|FAILED\b)',line)
                if match and match[1] in mobile:
                    results['@'+match[1]] = 'pass' if match[2]=='OK' else 'fail'
        if proc.returncode and all(results['@'+n]=='pass' for n in mobile):
            raise RuntimeError('Browser runner failed after reporting results')
    if app_id()!=app or inventory()!=versions:
        raise RuntimeError('Sources changed during checks. Run again before recording.')
    return dict(start=start,end=utc(),app=app,revision=revision,results=results,
                versions={name:versions[name] for name in selected})
