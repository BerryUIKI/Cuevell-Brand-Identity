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
    assert p.locator("main .photo").count()==13
    click("fold:0")
    assert p.locator("main .photo").count()==4
    click("fold:0")
    for view in ("Grid","Masonry","List","Justified"):
        p.select_option("#view",view)
        assert p.locator("main .photo").count()==13
    assert not errors,errors
    click("pick:0")
    click("pick:1")
    click("pick:5")
    shot("selection")
    click("collect")
    click("collection")
    assert p.locator("main .photo").count()==3
    click("review")
    p.keyboard.press("ArrowRight")
    p.keyboard.press("5")
    p.keyboard.press("p")
    shot("review")
    click("close")
    click("rated")
    assert p.locator("main .photo").count()==1
    click("history")
    shot("history")
    click("inspectRun:0")
    click("batchReview:0")
    click("close")
    assert not errors,errors
    click("assets")
    shot("assets")
    click("detail:0")
    shot("brand")
    click("tab:Versions")
    click("assets")
    click("inspect:1")
    click("detail:1")
    shot("character")
    click("tab:Variants")
    click("ref:5")
    click("close")
    click("media")
    click("pick:8")
    click("promote")
    p.fill("#assetName","Olive vase")
    click("create")
    assert "Olive vase" in p.inner_text("#inspector")
    assert not errors,errors
    click("assets")
    p.dblclick('[data-a="inspect:1"]')
    click("use:1")
    p.select_option("#variant","Coastal linen")
    click("bind")
    assert "@Mia / Coastal linen" in p.inner_text("#result")
    p.select_option("#light","golden hour")
    click("snippet")
    click("insert0")
    click("saveText")
    shot("prompt")
    click("templates")
    shot("templates")
    p.keyboard.press("Control+k")
    p.fill("#query","coast")
    shot("search")
    p.keyboard.press("Escape")
    assert not errors,errors
