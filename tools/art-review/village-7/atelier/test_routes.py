"""Fast orientation regression suite. No Blender, paid API or downloads."""
from start import DATA, CITIES, HERE, locate, route, GENERATORS
from contextlib import redirect_stdout
from io import StringIO
from start import main


def run():
    for row in DATA['routes']:
        for file in row['files']:
            locate(file)
        if row.get('lead'):
            assert DATA['leads'][row['lead']].startswith('https://')
    for prompt in ['isolate a soup bowl','split Medellín','extract a restaurant','modular city']:
        assert any('EXTRACT.md' in hit['files'] for hit in route(prompt))
    for city in CITIES:
        hits=route(city)
        assert hits[0]['job']==city
        assert 'motion/extracted/places.json' in hits[0]['files'] and 'scout.py '+city in hits[0]['brief']
        for path in hits[0]['files']:
            locate(path)
    for text,expected in [
        ('Sprint dancers','hold'),('lottery reels','three'),('sailing trip','cartagena'),
        ('meeting a date at a cafe','dinner'),('flirting','dinner'),('living room lamp','lamp'),
        ('a sprouting cactus','cactus'),('new reward','rosette'),('Bogotá','bogota'),
        ('Medellín skyline','medellin')]:
        assert expected in [r.get('job') for r in route(text)],text
    for text,match in [
        ('going for a run','topics/run'),('hiking','topics/hike'),('train for a marathon','topics/run'),
        ('going to the pharmacy','build pharmacy'),('doctor appointment','medical'),
        ('station platform','modulartrain'),('calendar date','topics/time'),
        ('restoring a violin','GAP'),('coffee','topics/coffee')]:
        buf=StringIO()
        with redirect_stdout(buf):
            main(text)
        assert match in buf.getvalue(),text
    for text in ['expiry date','date of birth','flight date','asking someone what date it is']:
        assert not any(r.get('job')=='dinner' for r in route(text))
        assert any('@assets/topics/time.webp' in r['files'] for r in route(text))
    assert 'AMBIGUOUS' in route('date')[0]['brief']
    assert route('asking someone out')[0]['job']=='dinner'
    assert any('GAP' in r['brief'] for r in route('airport lesson in Bogotá'))
    assert route('going to the doctor')[0]['job']=='visit'
    assert not any(r.get('lead')=='train' for r in route('train for a marathon'))
    from gaps import SITUATIONS, brief
    for reason,(issue,fix) in SITUATIONS.items():
        assert issue in brief('violin',reason) and fix in brief('violin',reason)
    assert 'amber' in brief('pharmacy') and 'official sources' in brief('unknown item')
    sound=StringIO()
    with redirect_stdout(sound):
        main('find new sounds')
    assert 'ruleta-sound/SKILL.md' in sound.getvalue() and 'ruleta-art' not in sound.getvalue()
    for brief in ['a cloud','stage platforms','sailboat','Cartagena palm']:
        assert any('motion/cutouts/catalog.json' in hit['files'] for hit in route(brief))
    for term in ['stems','Orquesta','piano','trumpet','music layers']:
        assert any('SPRINT-AUDIO.md' in row['files'] for row in route(term))
    for query in ['sound design','salsa music','audience cheering','instrument samples']:
        assert any('SOUND-STUDY.md' in row['files'] for row in route(query)),query
    for cue in ['ambient loop', 'activation', 'performance', 'reel speed', 'handle']:
        assert any('motion/presets.json' in r['files'] for r in route(cue)),cue
    assert any('duet.py' in row['files'] for row in route('retime choreography'))
    assert any('SOURCES.md' in row['files'] for row in route('unfamiliar architecture'))
    assert 'ROLES.md' in route('GitHub auditor')[0]['files']
    assert 'restaurant.py' in route('isolate the soup bowl')[0]['files']
    assert any('menu is absent' in r['brief'] for r in route('restaurant menu'))
    assert route('going to a restaurant')[0]['job']=='terrace'
    assert 'dinner'==route('a table for a date')[0]['job']
    print('Passed all curated reference paths, six cities, example briefs, missing subjects and near misses.')


if __name__=='__main__':
    run()
