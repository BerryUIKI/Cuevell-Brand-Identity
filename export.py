"""Export the approved C and shaped Manrope wordmark from the repository root."""
from pathlib import Path
from xml.etree import ElementTree as ET

import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from resvg_py import svg_to_bytes

out = Path("assets")
out.mkdir(exist_ok=True)
source = Path("studies/type-01/fonts/manrope.ttf")
font = hb.Font(hb.Face(source.read_bytes()))
font.set_variations({"wght": 800})
glyphs = TTFont(source).getGlyphSet(location={"wght": 800})
buf = hb.Buffer()
buf.add_str("Cuevell")
buf.guess_segment_properties()
hb.shape(font, buf)
scale = 90 / font.face.upem
pen = SVGPathPen(glyphs, ntos=lambda v: str(round(v, 3)))
x = 119.0
for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
    glyphs[font.glyph_to_string(info.codepoint)].draw(
        TransformPen(pen, (scale, 0, 0, -scale, x, 78))
    )
    x += pos.x_advance * scale - 5.7

def export(name: str, width: int, height: int, body: str) -> str:
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
           f'width="{width}" height="{height}" role="img"><title>Cuevell</title>'
           f'{body}</svg>\n')
    ET.fromstring(svg)
    assert svg_to_bytes(svg_string=svg)
    (out / f"{name}.svg").write_text(svg, encoding="utf-8")
    return svg

for variant, top, base, ink in [
    ("primary", "#0038FF", "#08086B", "#111111"),
    ("ink", "#111111", "#111111", "#111111"),
    ("reverse", "#FFFFFF", "#FFFFFF", "#FFFFFF"),
]:
    mark = (f'<path fill="{top}" d="M0 58V40Q0 31 7 24L23 8Q31 0 42 0H100L74 26Q71 29 67 29H56Q53 29 49 31Z"/>'
            f'<path fill="{base}" d="M0 63L29 47L50 60Q53 62 57 62H68Q72 62 75 65L100 90H36Q28 90 21 83L4 67Q1 64 0 63"/>')
    export("mark-" + variant, 100, 90, mark)
    export("logo-" + variant, round(x + 5), 90, mark + f'<path fill="{ink}" d="{pen.getCommands()}"/>')
    if variant == "reverse":
        icon = export("icon", 144, 144, '<rect width="144" height="144" rx="34" fill="#0038FF"/>'
                      + '<g transform="translate(22 27)">' + mark + '</g>')
        for size in (16, 20, 24, 32, 40, 48, 64, 128, 256, 512, 1024):
            raster = icon
            if size <= 24:
                raster = icon.replace("0 58V40", "0 55V40").replace(
                    "M0 63L29 47", "M0 66L29 50"
                )
            (out / f"icon-{size}.png").write_bytes(
                svg_to_bytes(svg_string=raster, width=size, height=size)
            )
