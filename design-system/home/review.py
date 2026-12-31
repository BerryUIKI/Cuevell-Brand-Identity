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
    assert not errors, errors
    browser.close()
