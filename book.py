"""Build the 16:9 handbook from local artwork and embedded type."""
from io import BytesIO
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont as Face
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader, simpleSplit
from resvg_py import svg_to_bytes
from pypdf import PdfReader

FILE = "Cuevell-Brand-Identity-1.0.pdf"
B, K, W, N = "#0038ff", "#111111", "#ffffff", "#08086b"
for key, name, weight in [("H", "manrope", 740), ("G", "geist", 450),
                          ("S", "geist", 570), ("M", "geistmono", 400)]:
    stream = BytesIO()
    source = TTFont(f"studies/type-01/fonts/{name}.ttf")
    instantiateVariableFont(source, {"wght": weight}).save(stream)
    stream.seek(0)
    fm.registerFont(Face(key, stream))

c = Canvas(FILE, pagesize=(960, 540), invariant=1)
c.setTitle("Cuevell Brand Identity 1.0")
c.setAuthor("Cuevell")


def box(x, y, w, h, color):
    c.setFillColor(HexColor(color))
    c.rect(x, 540-y-h, w, h, fill=1, stroke=0)


def label(x, y, value, size=14, face="G", color=K):
    assert x + fm.stringWidth(value, face, size) <= 960, value
    c.setFont(face, size)
    c.setFillColor(HexColor(color))
    c.drawString(x, 540-y, value)


def copy(x, y, value, width, color=K):
    for line in simpleSplit(value, "G", 15, width):
        label(x, y, line, 15, "G", color)
        y += 21


def art(path, x, y, width):
    data = (BytesIO(svg_to_bytes(svg_string=Path(path).read_text(), width=int(width*3)))
            if path.endswith(".svg") else path)
    im = ImageReader(data)
    w, h = im.getSize()
    height = width*h/w
    assert height+y <= 541, path
    c.drawImage(im, x, 540-y-height, width, height, mask="auto")


def page(title, bg=W, fg=K):
    if c.getPageNumber() > 1 or title != "BRAND IDENTITY":
        c.showPage()
    box(0, 0, 960, 540, bg)
    n = c.getPageNumber()
    c.bookmarkPage(str(n))
    c.addOutlineEntry(title.title(), str(n))
    label(42, 36, "CUEVELL    /    " + title, 11, "M", fg)
    label(808, 36, f"1.0     /     {n:02}", 11, "M", fg)


page("BRAND IDENTITY", B, W)
art("assets/logo-reverse.svg", 46, 182, 635)
label(46, 480, "Direct the work. Edit any detail.", 29, "H", W)
page("IDEA")
label(42, 130, "The open C", 54, "H")
copy(44, 193, "A creator can direct a campaign, pause to refine one detail by hand and return that revision to the work.", 338)
copy(44, 305, "Two pieces share a diagonal. One stands for the creator’s hand, the other for delegated work. The open side leaves space for the next decision.", 338)
art("assets/mark-primary.svg", 510, 103, 380)
page("CONSTRUCTION")
art("applications/construction.png", 100, 53, 760)
page("SIGNATURES")
for i, (name, bg, fg, note) in enumerate([
    ("primary", "#f7f7f7", K, "Light backgrounds"),
    ("ink", "#e6e6e6", K, "Single ink"),
    ("reverse", K, W, "Dark backgrounds")]):
    y = 66+i*126
    box(42, y, 876, 114, bg)
    art(f"assets/logo-{name}.svg", 70, y+30, 244)
    art(f"assets/mark-{name}.svg", 470, y+30, 60)
    label(660, y+64, note, 16, "S", fg)
copy(43, 480, "Keep the full logo at least 120 px wide and the mark at least 24 px wide. Leave one quarter of the mark height clear on all sides. Keep the original proportions, gap and colors.", 850)
page("COLOR")
for i, (name, hue, fg) in enumerate([("Electric blue", B, W), ("Deep blue", N, W),
                                     ("Ink", K, W), ("White", W, K)]):
    x = 42+i*219
    box(x, 77, 219, 155, hue)
    label(x+16, 115, name, 18, "S", fg)
    label(x+16, 206, hue.upper(), 14, "M", fg)
for i, (role, light, dark) in enumerate([
    ("Surface", "FAFAFA", "111111"), ("Panel", "FFFFFF", "191919"),
    ("Text", "141414", "FAFAFA"), ("Secondary", "666666", "AAAAAA"),
    ("Focus", "0038FF", "86A3FF"), ("Divider", "DEDEDE", "333333")]):
    y = 299+i*33
    label(44, y, role, 15, "S")
    for x, code in [(206, light), (361, dark)]:
        box(x, y-12, 14, 14, "#"+code)
        label(x+22, y, "#"+code, 13, "M")
label(206, 267, "LIGHT", 11, "M")
label(361, 267, "DARK", 11, "M")
copy(574, 300, "Let artwork carry the color. Follow the system theme by default. Reserve blue for focus and selected details.", 320)
copy(574, 408, "Use labels alongside state colors. Dividers are decorative. Tested text and focus pairs reach at least 5.50:1.", 320)
page("TYPE")
for y, spec, sample, size, face in [
    (100, "MANROPE   /   740   /   DISPLAY", "Direct the work.", 60, "H"),
    (244, "GEIST   /   570   /   INTERFACE", "Send 3 images to Canvas", 35, "S"),
    (362, "GEIST MONO   /   400   /   DATA", "1536 × 832 px    004827    0O  1Il", 24, "M")]:
    label(44, y, spec, 12, "M", B)
    label(42, y+68, sample, size, face)
copy(44, 480, "Use 15 px Geist for controls and 16 px for body copy. Set parameters in 13 px Geist Mono. Use system fallback and normal tracking for CJK. Keep the supplied logo outlines intact.", 860)
page("APP ICON", K, W)
art("assets/icon.svg", 66, 115, 308)
label(470, 147, "Small by design", 38, "H", W)
copy(472, 205, "At 16, 20 and 24 pixels the diagonal gap opens to preserve the two planes. Use the exact PNG at each size. Keep the built-in padding.", 385, W)
for x, s in zip([475, 536, 604, 680, 766], [16, 20, 24, 32, 48]):
    art(f"assets/icon-{s}.png", x, 340-s/2, s)
    label(x, 398, str(s), 12, "M", W)
label(472, 462, "Windows ICO   /   macOS ICNS   /   SVG", 14, "M", W)
for name, file, headline, body in [
    ("SOLID CROP", "03-solid", "Keep the seam.", "For a quick impression, scale the two planes together. Leave a clear diagonal between them. Crop only the support graphic."),
    ("MACRO CROP", "01-macro", "Follow the curve.", "Use the outer shoulder for an editorial layout. Let the open ends leave the frame and reserve the quiet side for the headline.")]:
    page(name)
    art(f"studies/crops-04/{file}.png", 42, 67, 642)
    label(42, 463, headline, 34, "H")
    copy(710, 133, body, 204)
page("FLOWING SHOULDER")
art("studies/crops-04/poster.png", 567, 65, 354)
art("studies/crops-04/banner.png", 42, 92, 480)
label(42, 321, "Change the frame.", 37, "H")
copy(44, 375, "Move the arc from the edge of a banner to the foot of a poster. Rotate the supporting graphic only. Keep lines outside the reading area.", 410)
page("ORIGINAL FAN")
art("applications/social.png", 42, 80, 534)
art("applications/poster.png", 606, 80, 310)
copy(44, 398, "Reserve denser contours for large campaign artwork. Check the final size for interference patterns. Choose one treatment per surface.", 485)
page("DESKTOP")
for x, theme in [(42, "light"), (491, "dark")]:
    art(f"applications/desktop-{theme}.png", x, 78, 427)
    label(x, 349, theme.upper()+"   /   3840 × 2160", 12, "M")
label(42, 429, "Make room for the work.", 37, "H")
copy(44, 477, "Keep desktop shortcuts clear of the pattern. Inside the application, use neutral surfaces so creators can judge their own colors.", 840)
page("VOICE AND DELIVERY", K, W)
label(42, 133, "Say what happens next.", 47, "H", W)
copy(44, 195, "Name the action and its scope. Before paid work, identify the payer, limit and remaining steps. Mark uncertain results clearly.", 400, W)
copy(44, 324, "Send 3 images to Canvas", 400, W)
copy(44, 365, "Waiting for approval to spend up to $2.00.", 400, W)
copy(44, 406, "Connection lost. Checking the charge.", 400, W)
for i, (name, use) in enumerate([("assets/", "Logos, marks and app icons"),
                                  ("applications/", "Campaigns and wallpapers"),
                                  ("studies/crops-04/", "Cropped treatments"),
                                  ("DEVELOPERS.md", "Integration checklist")]):
    label(540, 192+i*70, name, 14, "M", "#86a3ff")
    label(540, 216+i*70, use, 15, "G", W)
c.save()
reader = PdfReader(FILE)
assert len(reader.pages) == 13
for sheet in reader.pages:
    assert sheet.mediabox.width * 9 == sheet.mediabox.height * 16
    assert "CUEVELL" in sheet.extract_text()
