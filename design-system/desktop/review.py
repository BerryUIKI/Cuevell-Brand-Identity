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
        p.mouse.move(1,1)
        p.evaluate("document.fonts.ready")
        p.wait_for_timeout(170)
        p.screenshot(path=name+".png")
    def click(a):
        p.locator(('dialog ' if p.is_visible('dialog') else '')+'[data-a="'+a+'"]:visible').first.click()
    def go(id):
        p.evaluate("(id)=>go(id)",id)
        p.wait_for_function("id=>page===id",arg=id)
    shot("overview")
    click("picker")
    shot("picker")
    click("go:explore")
    shot("explore")
    click("fav:1")
    click("model:1")
    shot("detail")
    click("select:1")
    shot("mine")
    assert p.locator("main .card").first.get_by_text("Form XL").count()==1
    assert not errors,errors
