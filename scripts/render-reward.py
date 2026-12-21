"""Bake an existing plaza animation to a new local review folder, without a server."""
import argparse
import base64
from io import BytesIO
from pathlib import Path
from shutil import which

from PIL import Image
from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
# Entry point -> file format, cell size in pixels, columns, frames per column.
SHEETS = {
    'lift': ('webp', 176, 144, 1, 16),
    'pair': ('webp', 240, 160, 3, 16),
    'band': ('png', 96, 96, 4, 8),
}


def validate(blob, spec):
    fmt, width, height, columns, frames = spec
    with Image.open(BytesIO(blob)) as image:
        if image.format.lower() != fmt or image.size != (width*columns, height*frames):
            raise ValueError('Unexpected sprite dimensions or format')
        if 'A' not in image.getbands():
            raise ValueError('No transparent background')
        for col in range(columns):
            poses = set()
            for row in range(frames):
                cell = image.crop((col*width, row*height, (col+1)*width, (row+1)*height))
                if cell.getchannel('A').getextrema()[0] != 0 or not cell.getbbox():
                    raise ValueError(f'Empty or opaque frame at column {col}, row {row}')
                poses.add(cell.tobytes())
            if len(poses) < 2:
                raise ValueError(f'No movement in column {col}')


def render(name, folder):
    spec = SHEETS[name]
    out = folder / (name + '.' + spec[0])
    base = 'https://renderer.invalid/'
    modules = {base+p: ROOT/p for p in [f'scripts/{name}.js', 'js/plaza.js', 'vendor/three.module.min.js']}

    def serve(route):
        url = route.request.url
        if url == base:
            route.fulfill(content_type='text/html', body='<!doctype html><title>Local render</title>')
        elif url in modules:
            route.fulfill(content_type='text/javascript', path=modules[url])
        else:
            route.abort()

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader'])
        page = browser.new_page(service_workers='block')
        page.route('**/*', serve)
        page.goto(base)
        url = page.evaluate('async path => (await import(path)).render()', './scripts/'+name+'.js')
        browser.close()
    blob = base64.b64decode(url.split(',',1)[1], validate=True)
    validate(blob, spec)
    folder.mkdir(parents=True, exist_ok=True)
    with out.open('xb') as f:
        f.write(blob)
    print(out, len(blob), 'bytes', spec[3]*spec[4], 'frames verified')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('name', choices=SHEETS)
    parser.add_argument('folder', type=Path, help='Review folder outside the checkout')
    args = parser.parse_args()
    if args.folder.resolve().is_relative_to(ROOT):
        parser.error('Keep review files outside the checkout')
    render(args.name, args.folder)
