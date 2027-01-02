from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    page = browser.new_page(viewport={"width":1440,"height":1000},color_scheme="light")
    page.set_default_timeout(3000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(Path("index.html").resolve().as_uri())
    page.click("#history [data-a='chat:1']")
    page.evaluate("document.fonts.ready")
    assert not page.is_visible("#results")
    page.screenshot(path="light.png")
    page.click(".top [data-a=right]")
    page.reload()
    page.click("#history [data-a='chat:1']")
    assert page.is_visible("#results")
    page.click(".top [data-a=right]")
    assert not page.is_visible("#results")
    page.click(".top [data-a=right]")
    page.click("#history [data-a='chat:2']")
    assert page.locator(".batch button").count()==1
    assert not errors, errors
    page.click("#history [data-a='chat:1']")
    page.fill("textarea","Edit the second image")
    page.click("#send")
    assert "V2" in page.inner_text("#refs")
    page.select_option("#count",index=1)
    page.click("#send")
    assert page.is_visible("#popup")
    page.click("[data-a=confirm]")
    assert page.locator(".batch").count()==2
    page.click("#results [data-a='pick:2']")
    page.click("#results [data-a='branch:2']")
    assert page.locator(".batch").count()==1
    page.click("#history [data-a='chat:1']")
    assert page.locator(".batch").count()==2
    assert not errors, errors
    page.reload()
    page.click("#history [data-a='chat:1']")
    page.emulate_media(color_scheme="dark")
    page.mouse.move(1,1)
    page.evaluate("document.fonts.ready")
    page.screenshot(path="dark.png")
    page.click("#results [data-a='compare:2']")
    page.screenshot(path="compare.png")
    page.click("[data-a=toggle]")
    page.click("[data-a=mask]")
    page.mouse.move(650,400)
    page.mouse.down()
    page.mouse.move(780,510,steps=10)
    page.mouse.up()
    assert page.evaluate("document.querySelector('canvas').toDataURL().length > 14000")
    page.click("[data-a=plus]")
    page.keyboard.press("ArrowRight")
    assert "V3" in page.inner_text("#viewer strong")
    page.keyboard.press("Escape")
    assert not errors, errors
    page.click("#thread [data-a='view:2']")
    page.click("#viewer [data-a='edit:2']")
    assert "Mask" in page.inner_text("#refs")
    page.fill("textarea","Warm the masked area")
    page.click("#send")
    assert "Mask attached" in page.inner_text("#thread")
    for width in [1280,1024,820]:
        page.set_viewport_size({"width":width,"height":720})
        page.reload()
        page.evaluate("switchChat(1)")
        assert page.is_visible("#results")== (width>1150)
        if width<=1150:
            page.click(".top [data-a=right]")
            page.click("#results [data-a='edit:2']")
            assert not page.is_visible("#results")
        assert page.evaluate("document.querySelector('#center').scrollWidth<=document.querySelector('#center').clientWidth")
    assert not errors, errors
    browser.close()
