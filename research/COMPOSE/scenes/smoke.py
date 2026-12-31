"""Local file only. Playwright + system Chromium."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    ctx=b.new_context(offline=True,viewport={'width':380,'height':820})
    t=ctx.new_page()
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.set_content(Path(sys.argv[1]).read_text())
    if errors:raise RuntimeError(errors)
    t.set_default_timeout(2500)
    t.click('#reveal')
    assert 'ponerme las botas rojas' in t.inner_text('#spanish')
    t.click('#swap')
    assert 'llevar el paraguas rojo' in t.inner_text('#spanish')
    t.fill('#input',t.inner_text('#spanish'))
    t.click('#check')
    assert 'aide' in t.inner_text('#note')
    if len(sys.argv)>2:t.screenshot(path=sys.argv[2])
    for w in [320,390,900]:
        t.set_viewport_size({'width':w,'height':780})
        for i in range(t.locator('#recipe option').count()):
            t.select_option('#recipe',index=i)
            for j in range(3):
                t.locator('nav button').nth(j).click()
                t.click('#next')
                t.click('#reveal')
                assert t.is_visible('#spanish')
                assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
                assert not errors,errors
    b.close()
    print('offline browser OK')
