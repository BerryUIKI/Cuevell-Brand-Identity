from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width": 1440, "height": 1000})
    page.set_default_timeout(15000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(Path("index.html").resolve().as_uri())

    def view(name):
        selector = f'iframe[title="{name}"]:visible'
        page.wait_for_selector(selector + '[data-ready=yes]')
        return page.frame_locator(selector)

    def switch(name):
        page.click("#places")
        page.locator("section").get_by_role("button", name=name, exact=True).click()
        return view(name)

    page.click("#welcome button")
    page.reload()
    assert not page.is_visible("#welcome")
    home = view("Home")
    assert home.locator("#modes button").count() == 2
    page.click("#agent")
    view("Agent").locator("#goal").fill("Docked draft")
    page.click("#expand")
    assert view("Agent").locator("#goal").input_value() == "Docked draft"
    page.click("#expand")
    view("Home")
    page.click("#expand")
    view("Agent").locator("#goal").fill("Test draft")
    for name in ["Canvas", "Chat", "Native", "Library", "Models", "Settings"]:
        switch(name)
    chat = switch("Chat")
    assert not chat.locator("#ask").is_visible()
    chat.locator("textarea").fill("Sunset")
    chat.locator("textarea").press("Enter")
    assert chat.locator(".batch button").count() == 1
    chat.locator("[data-a=session]").click()
    chat.locator("#ask").click()
    chat.locator("textarea").fill("What light?")
    chat.locator("textarea").press("Enter")
    assert "Sample advice" in chat.locator("#thread").inner_text()
    assert not chat.locator(".batch button").count()
    chat.locator("#history [data-a=new]").click()
    assert not chat.locator("#ask").is_visible()
    assert not chat.locator("#thread .user").count()
    switch("Settings").locator('a[href="#appearance"]').click()
    view("Settings").locator("#theme").select_option("Dark")
    page.wait_for_selector("html[data-theme=dark]")
    for name, selector in [("Settings", "#find"), ("Models", "#query")]:
        frame = switch(name)
        if name == "Models":
            frame.locator('nav a[href="#explore"]').click()
        frame.locator(selector).fill("zzzzzz")
        frame.get_by_text("Clear search").click()
        assert frame.locator(selector).input_value() == ""
    agent = switch("Agent")
    assert agent.locator("#goal").input_value() == "Test draft"
    assert agent.locator("html").get_attribute("data-theme") == "dark"
    switch("Home").locator("nav [data-do=Assets]").click()
    view("Library").locator("main h1").first.wait_for()
    page.set_viewport_size({"width": 960, "height": 780})
    switch("Home")
    assert page.evaluate("document.body.scrollWidth <= innerWidth")
    page.get_by_label("Close Agent").click()
    assert not page.locator('iframe[title="Agent"]').count()
    page.route("**/work/index.html*", lambda route: route.abort())
    page.click("#places")
    page.locator("section").get_by_text("Agent").click()
    page.wait_for_selector("#recover:visible", timeout=8000)
    page.unroute("**/work/index.html*")
    page.click("#recover")
    view("Agent")
    assert not errors, errors
    browser.close()
