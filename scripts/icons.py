"""Build the offline SVG sprite from npm pack @phosphor-icons/core@2.1.1 --ignore-scripts."""
from pathlib import Path
import sys
import tarfile
from xml.etree import ElementTree as ET

names = '''chats clock-countdown lightbulb users map-trifold mountains heart footprints
person-simple-run magnifying-glass coffee barbell bus music-notes books translate
shuffle notebook path pencil compass house book-open arrow-counter-clockwise gear-six speaker-high'''.split()
root = Path(__file__).resolve().parents[1]
ET.register_namespace('', 'http://www.w3.org/2000/svg')
sprite = ET.Element('svg', xmlns='http://www.w3.org/2000/svg')
with tarfile.open(sys.argv[1]) as package:
    license_text = package.extractfile('package/LICENSE').read().decode()
    (root / 'vendor/phosphor.LICENSE').write_text('\n'.join(line.rstrip() for line in license_text.splitlines())+'\n')
    for name in names:
        data = package.extractfile(f'package/assets/duotone/{name}-duotone.svg').read()
        icon = ET.fromstring(data)
        symbol = ET.SubElement(sprite, 'symbol', id=name, viewBox=icon.get('viewBox'), fill='currentColor')
        for path in icon:
            if path.get('opacity') == '0.2':
                del path.attrib['opacity']
                path.set('fill', 'var(--symbol-fill, #ffcc45)')
            path.tag = path.tag.split('}')[-1]
            symbol.append(path)
ET.indent(sprite)
ET.ElementTree(sprite).write(root / 'assets/symbols.svg', encoding='utf-8')
