"""Local Stage 1A journey in a clean, disposable Chromium profile."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Static(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError):
            pass  # The browser can abort a media request during a reload.


def check(url):
    with sync_playwright() as driver:
        browser = driver.chromium.launch(executable_path=which("chromium"))
        page = browser.new_page(viewport={"width": 382, "height": 760})
        page.set_default_timeout(45000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script("""if (!localStorage.getItem('ruleta.v1')) {
            localStorage.setItem('ruleta.v1', JSON.stringify({
                settings: {advanceSeconds: 0, autoMic: false}
            }));
        }""")
        page.goto(url + "/#regles", wait_until="domcontentloaded")
        page.locator(".transfer-start").wait_for()
        # Local HTTP opts in explicitly. Install Ruleta's actual offline files.
        page.evaluate("navigator.serviceWorker.register('sw.js')")
        page.wait_for_function("!!navigator.serviceWorker.controller", timeout=90000)
        page.context.set_offline(True)
        page.reload(wait_until="domcontentloaded")
        page.locator(".transfer-start").click()
        dialog = page.locator(".rule-room[open]")
        field = dialog.locator(".rule-form input")
        assert "rápida" in dialog.inner_text()
        field.fill("rapidamente")
        field.press("Enter")
        assert "accent" in dialog.locator(".transfer-result").inner_text()
        dialog.locator(".quiz-next").click()
        assert "Cómo quieres empezar" in dialog.locator(".partner").inner_text()
        field.fill("Quiero empezar lentomente")
        field.press("Enter")
        assert "lentomente → lentamente" in dialog.locator(".transfer-result").inner_text()
        assert dialog.locator(".quiz-next").get_attribute("data-advance") == "off"
        dialog.locator(".quiz-next").click()
        before = dialog.locator(".partner").inner_text()
        assert dialog.locator(".quiz-choices button").count() == 3
        dialog.locator('[aria-label="Fermer"]').click()
        page.wait_for_function("location.hash === '#accueil'")
        page.reload(wait_until="domcontentloaded")
        page.locator("#next-step").click()
        assert dialog.locator(".partner").inner_text() == before
        assert dialog.locator(".quiz-choices button").count() == 3
        dialog.locator(".quiz-choices button", has_text="tranquilamente").click()
        dialog.locator(".quiz-next").click()
        assert "Descansa los lunes" in dialog.inner_text()
        assert "Cómo quieres empezar" in dialog.locator(".chat-history").inner_text()
        assert not dialog.locator(".transfer-translation").count()
        dialog.get_by_role("button", name="Son frère", exact=True).click()
        assert "Bien compris" in dialog.locator(".transfer-result").inner_text()
        assert "avec aide" not in dialog.locator(".transfer-result").inner_text()
        dialog.locator(".quiz-next").click()
        field.fill("Entreno los martes y los jueves")
        field.press("Enter")
        assert "Bien joué" in dialog.locator(".transfer-result").inner_text()
        dialog.locator(".quiz-next").click()
        field.fill("Desde enero")
        field.press("Enter")
        dialog.get_by_text("Il manque une partie.", exact=False).wait_for()
        assert field.is_visible()
        assert "régulièrement" in dialog.locator(".rule-boundary").last.inner_text()
        assert dialog.get_by_role("button", name="Voir ce qui manque").is_visible()
        field.fill("Corro regularmente desde enero")
        field.press("Enter")
        assert "Bien joué" in dialog.locator(".transfer-result").inner_text()
        dialog.locator(".quiz-next").click()
        page.set_viewport_size({"width": 320, "height": 600})
        assert dialog.evaluate("el => el.scrollWidth <= el.clientWidth+1")
        assert not page.evaluate("navigator.onLine")
        assert any(w.url.endswith("/transfer-worker.js") for w in page.workers)
        assert not errors, errors
        browser.close()
        print("Offline transfer, accent, repair, home resume and narrow layout passed.")


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Static, directory=str(ROOT))) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            check("http://127.0.0.1:" + str(server.server_port))
        finally:
            server.shutdown()
