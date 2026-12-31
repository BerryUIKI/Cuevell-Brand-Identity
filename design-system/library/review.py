from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="msedge")
    p=browser.new_page(viewport={"width":1440,"height":1000},color_scheme="light")
    p.set_default_timeout(3500)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto(Path("index.html").resolve().as_uri())
    def shot(name):
        p.mouse.move(2,2)
        p.evaluate("document.fonts.ready")
        p.wait_for_timeout(200)
        p.screenshot(path=name+".png")
    def click(a):
        p.locator('[data-a="'+a+'"]:visible').last.click()
    shot("media")
    assert p.locator(".photo").count()==13
    click("fold:0")
    assert p.locator(".photo").count()==4
    click("fold:0")
    for view in ("Grid","Masonry","List","Justified"):
        p.select_option("#view",view)
        assert p.locator(".photo").count()==13
    assert not errors,errors
