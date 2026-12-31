"""Reextract first-round sibling data from fetched objects. Never execute them."""
import json
import pathlib
import subprocess

pins = dict(COMPOSE='230fc70b51b831e005789a0ed1913bbdbdd20f4c',
            REUSE='f1958f2eb1f87f2d309d238659fad35697a41e13')

def get(owner, path):
    rev = pins[owner]
    return json.loads(subprocess.check_output(['git','show',f'{rev}:research/{owner}/{path}']))

cases = [x for x in get('COMPOSE','replay.json')['trajectory'] if 'observed' in x]
data = dict(pins=pins, observations=cases, choices=get('REUSE','examples.json'))
print(json.dumps(data, ensure_ascii=False, separators=(',',':')))
