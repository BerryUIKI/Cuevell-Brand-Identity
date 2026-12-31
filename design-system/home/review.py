from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    p = browser.new_page(viewport={"width":1440,"height":1000},color_scheme="light")
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.goto(Path("index.html").resolve().as_uri())
    p.evaluate("document.fonts.ready")
    p.screenshot(path="light.png")
    assert p.locator(".card").count()==8
    p.click('[data-do=list]')
    p.click('[data-do=all]')
    assert p.locator(".card").count()==9
    p.click('[data-do="item:0"]')
    p.click('[data-do=home]')
    p.keyboard.press("Control+k")
    p.fill("#body input","Amber")
    p.click("#matches button")
    assert p.inner_text("#detail h1")=="Amber No. 7"
    p.click("[data-do=home]")
    p.fill("textarea","@")
    p.click("[data-do='pick:Assets']")
    p.click("[data-do='choose:0']")
    p.fill("textarea","Refine the highlights")
    p.keyboard.press("Enter")
    assert p.locator("#shared .art").count()==1
    p.click("[data-do=home]")
    p.click("[data-do='idea:0']")
    p.click("[data-do=useIdea]")
    assert "amber" in p.input_value("textarea")
    p.reload()
    p.evaluate("document.fonts.ready")
    p.emulate_media(color_scheme="dark")
    p.screenshot(path="dark.png")
    for width,height in [(1280,720),(1024,768),(820,640)]:
        p.set_viewport_size({"width":width,"height":height})
        p.locator("#ideas button").last.scroll_into_view_if_needed()
        assert p.evaluate("document.querySelector('main').scrollWidth<=document.querySelector('main').clientWidth")
        assert p.locator("#ideas button").last.bounding_box()["y"] < p.locator("form").bounding_box()["y"]
    assert not errors, errors
    browser.close()
