"""Reproduce the 20 targeted contrast checks using the supplied generator-v2 directory."""
import gzip
import json
from pathlib import Path
import sys

source = Path(sys.argv[1]).resolve()
sys.path.insert(0,str(source))
from gen2 import Gen2

with gzip.open(source/'bundle.json.gz') as f:
    forms = json.load(f)['forms']
registry = {row[0]:row[1:3] for row in
            (json.loads(line.rstrip(',')) for line in Path('js/word-sense-data.js').read_text().splitlines()
             if line.startswith('['))}
# Gen2's spelling index cannot distinguish homographs. Select by ID before
# rendering and retain the original ID throughout the draw. The generator
# chooses the subject, time expression, inflection and construction.
contexts = [
    ('w0116','retirar dinero en el banco'), ('s0490','descansar en el banco del parque'),
    ('w0603','pedir la carta en el restaurante'), ('s0042','enviar la carta por correo'),
    ('w2057','estudiar la regla de gramática'), ('s0367','medir la mesa con la regla'),
    ('w1843','llevar la receta a la farmacia'), ('s0442','seguir la receta de la sopa'),
    ('w1441','subir al último piso'), ('s0162','comprar el piso en Madrid'),
    ('w0746','escuchar salsa en Cali'), ('s0432','preparar la salsa de tomate'),
    ('w2356','comprar la entrada para el concierto'), ('s0292','esperar en la entrada del hotel'),
    ('w1806','escribir en la hoja de papel'), ('s0044','mirar la hoja del árbol'),
    ('w0471','ver el partido de fútbol'), ('s0425','dirigir el partido de la oposición'),
    ('w0170','pedir la cuenta después de cenar'), ('s0392','abrir una cuenta en el banco'),
]
examples=[]
for i,(sense,action) in enumerate(contexts):
    es,fr=registry[sense]
    entry=dict(es=es,fr=fr,kind='accion',topic=sense,pos='N',acts=[dict(a=action,ok=1,vol=True,past=True)],sub=[],sents=[])
    result=Gen2([entry],forms,seed=170+i).draw(es,level=2)
    assert result and result['w']==es,sense
    examples.append(dict(text=result['text'],senseId=sense,fr=fr))
print(json.dumps(examples,indent=2,ensure_ascii=False))
