"""Offline functional checks. A local file, ephemeral Chromium, synthetic text only."""
import json
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright

page='https://demo.invalid/atelier'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    for width in (320,412):
        p=browser.new_page(viewport={'width':width,'height':915},accept_downloads=True,offline=True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('request',lambda req:errors.append(req.url) if req.url!=page else None)
        p.set_default_timeout(2500)
        def check():
            assert not errors,errors
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert p.evaluate('[...document.querySelectorAll("button:not([hidden])")].every(b=>!b.offsetWidth||b.offsetHeight>=44)')
        def tap(s):
            p.locator('button:visible').filter(has_text=s).first.click()
            check()
        def say(s):
            p.fill('textarea',s)
            tap('Vérifier')
        def state():return p.evaluate("JSON.parse(localStorage.getItem('compose.practice.v2'))")
        p.route(page,lambda route:route.fulfill(body=Path(sys.argv[1]).read_text(),content_type='text/html'))
        p.goto(page)
        check()
        tap('Essayer')
        say('te')
        tap('Continuer')
        p.fill('textarea','brouillon fictif')
        tap('Signaler')
        tap('Comer')
        tap('Retour au parcours')
        assert p.input_value('textarea')=='brouillon fictif'
        with p.expect_download() as download:
            p.locator('summary').click()
            tap('Exporter')
        flags=json.loads(download.value.path().read_text())
        assert len(flags)==1 and 'fictif' not in str(flags) and flags[0]['cue'] and flags[0]['version']
        assert 'fictif' not in p.evaluate('JSON.stringify(localStorage)')
        p.reload()
        tap('Annuler le signalement')
        say('Voy a ponerme los calcetines blancos.')
        assert state()['history'][-1]['evidence']['color']=='independent'
        p.reload()
        tap('Continuer')
        tap('Essayer')
        for word in ['gusta','gustó','gustan','gustaron']:
            say(word)
            tap('Continuer')
        assert p.locator('blockquote').inner_text().startswith('¿Qué vas')
        say('Si mañana llueve, voy a ponerme las botas rojas que compré ayer porque me gusta más que las negras.')
        tap('Continuer')
        assert state()['repair']=='number'
        say('gustan')
        tap('Continuer')
        tap('Voir un exemple')
        say(p.locator('#model').inner_text())
        assert set(state()['history'][-1]['evidence'].values())=={'shown'}
        tap('Continuer')
        tap('Voir un exemple')
        say(p.locator('#model').inner_text())
        tap('Continuer')
        tap('Essayer')
        for answer in ['de','Tengo ganas de caminar esta noche.','Tengo ganas de trotar.']:
            say(answer)
            tap('Continuer')
        for day,answer in [(4,'Me voy a peinar temprano.'),(8,'Tengo ganas de un café solo.')]:
            tap('Passer au jour')
            assert not p.locator('#model').inner_text()
            say(answer)
            ev=state()['history'][-1]
            assert ev['message']=='met' and ev['day']==day and not ev['help'],ev
            tap('Continuer')
        tap('Essayer')
        tap('Comprar')
        p.reload()
        assert state()['focus']=='comprar|pret|3'
        tap('Retour au parcours')
        assert 'trouver' in p.locator('h1').inner_text()
        say('Voy a llevar el mapa para encontrar el camino.')
        tap('Continuer')
        tap('Essayer')
        for day,first,second in [(12,'Voy a hablar del tucán.','Porque me interesa el tema.'),
                                 (15,'Tengo ganas de hacer una caminata.','Esta noche.')]:
            tap('Passer au jour')
            say(first)
            assert state()['history'][-1]['message']=='met',state()['history'][-1]
            tap('Continuer')
            p.reload()
            assert state()['follow']['referent']==state()['history'][-1]['keys']
            say(second)
            assert state()['history'][-1]['message']=='met'
            tap('Continuer')
        assert 'terminé' in p.locator('h1').inner_text()
        tap('Recommencer')
        p.select_option('#choices',label='Vêtements et boutiques')
        tap('Créer une leçon')
        assert state()['unit']=='Vêtements et boutiques'
        tap('Essayer')
        say('Voy a llevar el regalo.')
        assert state()['history'][-1]['message']=='met'
        tap('Continuer')
        tap('Essayer')
        say('que')
        tap('Continuer')
        say('Si salimos de viaje, voy a llevar el regalo que mencionaste ayer porque me puede servir.')
        assert state()['history'][-1]['evidence']['past']=='independent'
        tap('Continuer')
        p.reload()
        tap('Passer au jour')
        say('Una idea que todavía no sé explicar.')
        assert state()['history'][-1]['message']=='unknown'
        assert 'Voy a hablar' not in p.locator('#feedback').inner_text()
        tap('Reformuler')
        p.reload()
        assert state()['rephrase']
        say('Voy a hablar del tucán del que me hablaste ayer.')
        ev=state()['history'][-1]
        assert not ev['transferred'] and ev['rephrased'] and ev['evidence']['past']=='independent'
        tap('Continuer')
        say('Porque me interesa el tema.')
        tap('Continuer')
        tap('Retour à l’atelier')
        assert state()['at']==0 and len(state()['visited'])==1
        print(width,'offline, mobile, flag safety, repair, support, transfer and reload passed')
        p.close()
    if len(sys.argv)>2:
        p=browser.new_page(viewport={'width':360,'height':800},offline=True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('request',lambda req:errors.append(req.url) if req.url!=page else None)
        p.set_default_timeout(2500)
        p.route(page,lambda route:route.fulfill(body=Path(sys.argv[2]).read_text(),content_type='text/html'))
        p.goto(page)
        p.select_option('#choices',label='Imprimerie typographique')
        tap('Créer une leçon')
        assert p.locator('#flag').is_hidden()
        assert 'composteur' in p.locator('h1').inner_text()
        tap('Essayer')
        say('Voy a llevar el componedor.')
        tap('Continuer')
        tap('Essayer')
        say('que')
        tap('Continuer')
        say('Si salimos de viaje, voy a llevar el componedor que mencionaste ayer porque me puede servir.')
        assert 'Le sens est là' in p.locator('#feedback').inner_text()
        tap('Continuer')
        p.reload()
        tap('Passer au jour')
        say('Voy a hablar de las abejas obreras que ayer mencionaste.')
        assert 'dans un autre thème' in p.locator('#feedback').inner_text()
        tap('Continuer')
        assert 'ouvrières' in p.locator('#card').inner_text()
        say('Porque quiero saber más.')
        tap('Continuer')
        assert 'terminé' in p.locator('h1').inner_text()
        print('360 offline, new printing lesson to unscripted beekeeping exchange passed')
        p.close()
    browser.close()
