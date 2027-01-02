"""Pinned optional CC0 trial. Network is explicit and build never calls fetch."""
from hashlib import sha256
from pathlib import Path

HERE=Path(__file__).resolve().parent
WORK=HERE.parent/'.work/atelier'
CACHE=WORK/'sources'
REV='96d5930a8dbdb363409bbc2d3341718b00e17c9c'
BASE=f'https://raw.githubusercontent.com/KayKit-Game-Assets/KayKit-Furniture-Bits-1.0/{REV}/addons/kaykit_furniture_bits/Assets/'
ATLAS='furniturebits_texture.png'
PINS={
    'chair_A.obj':'94ad15767ebe7b4cbdd72aef415ae8716d2512a333b861caedc4ac75d72e924b',
    'table_small.obj':'3eb72a409d3bef96d4371926f1ae573ec5f12049137a1fdf06dd3d6040996ffd',
    'LICENSE.txt':'cd675f2adc31eb5fedaedc1072d8ddc27b917f523682f0561837c03dc56393cb',
    ATLAS:'de62db37a80d1801c3d9eb674890ae04b04469e0c149481a51fa250562c628dc',
    'armchair_pillows.obj':'887d0e73c468377b683c6196f4b3c64191e6f8019cacdd1d15312cd6aa7f9feb',
    'cactus_small_A.obj':'c80c9711e43d2f364992bb671f075bbfee5f0248f35ea9e09d64a3fc6c79d779',
    'lamp_table.obj':'818e0a04a1090ba08fb83992b66baae9b4e014f2c1cc1a37d280fa6d74ac61af',
}


def source(filename,fetch=False):
    pin=PINS[filename]
    path=CACHE/filename
    if not path.resolve().is_relative_to(HERE.parent) or path.is_symlink():
        raise ValueError(path)
    if fetch and not path.exists():
        from urllib.request import urlopen
        with urlopen(BASE+('' if filename=='LICENSE.txt' else 'obj/')+filename,timeout=30) as res:
            data=res.read(100001)
        if sha256(data).hexdigest()!=pin:
            raise ValueError('Unexpected source '+filename)
        CACHE.mkdir(parents=True,exist_ok=True)
        path.write_bytes(data)
    if not path.exists():
        raise FileNotFoundError('Optional CC0 study requires python3 -B '+str(HERE/'sourcekit.py')+' fetch')
    if sha256(path.read_bytes()).hexdigest()!=pin:
        raise ValueError('Changed source '+filename)
    return path


if __name__=='__main__':
    import sys
    if sys.argv[1:] not in (['fetch'],['verify']):
        raise SystemExit('Use fetch or verify')
    for key in PINS:
        print(source(key,sys.argv[1]=='fetch'))
