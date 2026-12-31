from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    p = browser.new_page(viewport={"width":1440,"height":1000},color_scheme="light")
    p.set_default_timeout(3500)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto(Path("index.html").resolve().as_uri())
    def shot(name):
        p.mouse.move(1,1)
        p.evaluate("document.fonts.ready")
        p.wait_for_timeout(200)
        p.screenshot(path=name+".png")
    def click(a):
        p.locator('[data-do="'+a+'"]:visible').last.click()
    shot("home")
    click("context")
    shot("context")
    p.select_option("#policy","Read only")
    click("apply")
    assert not errors,errors
    click("plan")
    shot("plan")
    p.fill("#cap","1")
    assert p.is_disabled("[data-do=approve]")
    p.fill("#cap","10")
    click("approve")
    click("close")
    click("approve")
    click("start")
    shot("run")
    click("pause")
    assert not p.is_visible("[data-do=finish]")
    click("pause")
    click("take")
    p.click("#annotate")
    p.fill("#note","Keep the arch clear and soften the reflections near the horizon.")
    shot("take")
    click("submit")
    p.reload()
    click("resume")
    assert not p.is_visible("[data-do=finish]")
    click("pause")
    click("finish")
    click("complete")
    shot("delivery")
    with p.expect_download() as download:
        click("report")
    assert download.value.suggested_filename.endswith(".txt")
    assert not errors,errors
