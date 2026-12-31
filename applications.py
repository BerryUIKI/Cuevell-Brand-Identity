"""Generate editable, font-independent Cuevell application artwork."""
from functools import lru_cache
from pathlib import Path
from xml.etree import ElementTree as ET

import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from resvg_py import svg_to_bytes

OUT = Path("applications")
OUT.mkdir(exist_ok=True)
BLUE, INK, PAPER = "#0038ff", "#111111", "#f8f8f6"


@lru_cache
def face(name: str, weight: int) -> tuple:
    path = Path(f"studies/type-01/fonts/{name}.ttf")
    font = hb.Font(hb.Face(path.read_bytes()))
    font.set_variations({"wght": weight})
    return font, TTFont(path).getGlyphSet(location={"wght": weight})


def text(x: float, y: float, value: str, size: float, color: str = INK,
         name: str = "geistmono", weight: int = 500, tracking: float = 0) -> str:
    font, glyphs = face(name, weight)
    buf = hb.Buffer()
    buf.add_str(value)
    buf.guess_segment_properties()
    hb.shape(font, buf)
    scale = size / font.face.upem
    pen = SVGPathPen(glyphs, ntos=lambda n: str(round(n, 2)))
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        glyphs[font.glyph_to_string(info.codepoint)].draw(
            TransformPen(pen, (scale, 0, 0, -scale, x, y)))
        x += scale * pos.x_advance + tracking
    return f'<path aria-label="{value}" fill="{color}" d="{pen.getCommands()}"/>'


def logo(name: str, x: float, y: float, scale: float) -> str:
    raw = Path(f"assets/{name}.svg").read_text()
    paths = raw.split("</title>")[1].split("</svg>")[0]
    return f'<g transform="translate({x} {y}) scale({scale})">{paths}</g>'


def render(name: str, w: int, h: int, bg: str, body: str) -> None:
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
           f'viewBox="0 0 {w} {h}"><title>Cuevell / {name}</title>'
           f'<rect width="100%" height="100%" fill="{bg}"/>{body}</svg>')
    ET.fromstring(svg)
    (OUT / f"{name}.svg").write_text(svg, encoding="utf-8")
    (OUT / f"{name}.png").write_bytes(svg_to_bytes(svg_string=svg))


def construction() -> None:
    grid = "".join(f"M{x} 100v700 M100 {x}h750" for x in range(100, 801, 25)) + "M825 100v700 M850 100v700"
    axes = "M225 100V800M725 100V800M100 225H850M100 675H850M225 540L370 460M225 515L470 380"
    render("construction", 1440, 900, PAPER,
           text(100, 65, "CUEVELL   /   01     MARK CONSTRUCTION", 19)
           + f'<path fill="none" stroke="#dddddd" d="{grid}"/>'
           + '<rect x="112.5" y="112.5" width="725" height="675" stroke="#0038ff" stroke-dasharray="6 6" fill="none"/>'
           + f'<path fill="none" stroke="#8ca4ff" d="{axes}"/>'
           + logo("mark-primary", 225, 225, 5)
           + text(450, 203, "100", 20, BLUE) + text(176, 460, "90", 20, BLUE)
           + text(925, 185, "The open C", 64, INK, "manrope", 760, -3)
           + text(930, 260, "01   GRID", 20, BLUE)
           + text(930, 305, "100 × 90 units", 27, INK, "geist")
           + text(930, 349, "Each square is 5 units.", 24, INK, "geist")
           + text(930, 437, "02   CLEAR SPACE", 20, BLUE)
           + text(930, 482, "H / 4 = 22.5 units", 27, INK, "geist")
           + text(930, 570, "03   SEAM AT LEFT", 20, BLUE)
           + text(930, 615, "5 units at full size", 27, INK, "geist")
           + text(930, 658, "11 units at 16–24 px", 27, INK, "geist")
           + text(930, 704, "App icon only", 20, BLUE)
           + logo("logo-ink", 930, 775, .58))


def fan(x: int, y: int, scale: float, color: str) -> str:
    # Rotate nested outlines around the left shoulder of the C.
    mark = logo("mark-ink", 0, 0, 1).replace('fill="#111111"', 'fill="none"')
    steps = []
    for i in range(64):
        angle = i * .85 - 30
        steps.append(f'<g transform="rotate({angle} 0 60) translate({i * 1.1} 0)"'
                     f' stroke-width="{.24 + .003 * i:.3f}">{mark}</g>')
    return (f'<g stroke="{color}" transform="translate({x} {y}) scale({scale})">'
            + "".join(steps) + "</g>")


def campaign() -> None:
    render("github", 1600, 480, PAPER,
           logo("logo-primary", 90, 114, 1.34)
           + text(94, 316, "AI-native creative workspace", 39, INK, "geist", 450, -1)
           + fan(910, -120, 7, BLUE))
    render("social", 1280, 640, BLUE,
           fan(779, -70, 6, "#ffffff")
           + logo("logo-reverse", 72, 66, .66)
           + text(68, 325, "Direct the work.", 86, "white", "manrope", 760, -4)
           + text(68, 419, "Edit any detail.", 86, "white", "manrope", 760, -4)
           + text(74, 567, "CUEVELL    /    AI-NATIVE CREATIVE WORKSPACE", 18, "white"))
    render("poster", 1080, 1350, INK,
           '<svg x="0" y="190" width="1080" height="789" overflow="hidden">' + fan(86, 0, 8, "#7b98ff") + "</svg>"
           + logo("logo-reverse", 66, 64, .76)
           + text(798, 108, "STUDY   /   01", 22, "white")
           + text(62, 1140, "Direct the work.", 116, "white", "manrope", 750, -6)
           + text(62, 1262, "Edit any detail.", 116, "#86a3ff", "manrope", 750, -6))


def wallpapers() -> None:
    for theme, background, foreground, mark in (
        ("light", PAPER, BLUE, "primary"),
        ("dark", "#0c0e16", "#5274ff", "reverse"),
    ):
        render(f"desktop-{theme}", 3840, 2160, background,
               fan(1830, -295, 24, foreground)
               + logo("logo-" + mark, 535, 1008, 1.6))


if __name__ == "__main__":
    construction()
    campaign()
    wallpapers()
