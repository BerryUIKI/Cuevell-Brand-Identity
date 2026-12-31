from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    p = browser.new_page(viewport={"width":1440,"height":1000}, color_scheme="light")
    p.set_default_timeout(3000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto(Path("index.html").resolve().as_uri())
    def shot(name):
        p.mouse.move(1,1)
        p.evaluate("document.fonts.ready")
        p.wait_for_timeout(180)
        p.screenshot(path=name+".png")
    def click(key):
        p.locator('[data-a="'+key+'"]:visible').last.click()
    shot("board")
    click("plus")
    assert p.inner_text("[data-a=fit]")=="120%"
    click("fit")
    assert not errors,errors
    p.click('[data-id="0"]')
    click("inspect")
    shot("inspector")
    click("hide")
    p.keyboard.down("Shift")
    p.click('[data-id="1"]')
    p.keyboard.up("Shift")
    click("frameAll")
    click("layers")
    shot("frame")
    p.reload()
    assert p.locator(".frame").count()==1
    click("snap")
    click("reset")
    assert not errors,errors
