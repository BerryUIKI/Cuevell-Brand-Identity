import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel=os.getenv("BROWSER","msedge"))
    p=browser.new_page(viewport={"width":1440,"height":1000},color_scheme="light")
    p.set_default_timeout(3500)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto(Path("index.html").resolve().as_uri())
    def shot(name):
        p.mouse.move(1,1)
        p.evaluate("document.fonts.ready")
        p.wait_for_timeout(170)
        if os.getenv("CAPTURE"): p.screenshot(path=name+".png")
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
    go("packs")
    click("pack:0")
    click("enqueue")
    click("pause:0")
    assert p.get_by_text("Resume").is_visible()
    click("pause:0")
    go("engines")
    click("setup")
    click("managed")
    go("addons")
    click("addon")
    click("stage")
    go("versions")
    p.select_option("#version","2.0")
    click("pin")
    assert "Blocked" in p.inner_text("main")
    go("monitor")
    go("explore")
    click("model:3")
    click("select:3")
    assert "unsupported" in p.inner_text("dialog")
    click("close")
    assert not errors,errors
    go("providers")
    click("link")
    click("toggleLink")
    assert p.evaluate("s.payer")=="Cuevell Credits"
    click("payer:1")
    click("choose:1")
    click("link")
    click("toggleLink")
    assert p.evaluate("blocked() && s.payer==='CowBot'")
    go("credits")
    click("limit")
    p.select_option("#cap","520")
    click("cap")
    assert p.evaluate("s.limit") == 520
    assert not errors,errors
    go("appearance")
    p.select_option("main #theme","Dark")
    click("quick")
    assert p.input_value("dialog #quick-theme")=="Dark"
    p.select_option("dialog #quick-theme","Light")
    assert p.input_value("main #theme")=="Light"
    p.select_option("dialog #quick-theme","Dark")
    p.select_option("dialog #quick-privacy","Local Only")
    click("accept")
    assert p.evaluate("s.privacy")=="Local Only"
    p.fill("#find","zoom")
    assert p.locator('nav a:visible').count()==1
    assert not errors,errors
    go("backup")
    click("backup")
    go("appearance")
    p.select_option("main #theme","Light")
    go("backup")
    click("restorePrefs")
    click("restoreNow")
    assert p.evaluate("s.theme")=="Dark"
    for width,theme in [(960,"Dark"),(1440,"Light")]:
        p.set_viewport_size({"width":width,"height":900})
        go("appearance")
        p.select_option("main #theme",theme)
        for route in p.evaluate("Object.keys(pages)"):
            go(route)
            assert p.eval_on_selector("main","el=>el.scrollWidth<=el.clientWidth+1"),route
            assert p.evaluate("document.querySelector('nav').getBoundingClientRect().right <= document.querySelector('.wrap').getBoundingClientRect().left")
            if route in ("packs","credits","appearance","privacy","about"):
                if os.getenv("CAPTURE"): shot(f"{route}{width}")
    assert not errors,errors
