"""Cropped studies from the two master contours, independent of earlier exports."""
from pathlib import Path
from xml.etree import ElementTree as ET

from resvg_py import svg_to_bytes
from applications import BLUE, INK, PAPER, logo, text

OUT = Path("studies/crops-04")
OUT.mkdir(exist_ok=True)


def save(name: str, w: int, h: int, bg: str, body: str) -> None:
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
           f'width="{w}" height="{h}"><title>Cuevell / {name}</title>'
           f'<rect width="100%" height="100%" fill="{bg}"/>{body}</svg>')
    ET.fromstring(svg)
    data = svg_to_bytes(svg_string=svg)
    assert int.from_bytes(data[16:20], "big") == w
    assert int.from_bytes(data[20:24], "big") == h
    (OUT / f"{name}.svg").write_text(svg, encoding="utf-8")
    (OUT / f"{name}.png").write_bytes(data)


def sweep(x: int, y: int, scale: float, color: str, flow: bool, outer: bool = False) -> str:
    mark = logo("mark-ink", 0, 0, 1).replace('fill="#111111"', 'fill="none"')
    if not flow or outer:
        mark = '<path fill="none" d="M0 58V40Q0 31 7 24L23 8Q31 0 42 0H100"/>'
    layers = []
    for i in range(34):
        t = i / 33
        a = -24 + 42 * t if flow else -7 + 15 * t
        dx = 47 * t if flow else 34 * t
        layers.append(f'<g transform="rotate({a:.3f} 0 60) translate({dx:.3f} 0)" '
                      f'stroke-width="{.19 + t * .18:.3f}">{mark}</g>')
    return (f'<g transform="translate({x} {y}) scale({scale})" stroke="{color}">'
            + "".join(layers) + "</g>")


def studies() -> None:
    copy = (logo("logo-primary", 68, 63, .64)
            + text(63, 318, "Direct the work.", 80, INK, "manrope", 760, -4)
            + text(63, 408, "Edit any detail.", 80, BLUE, "manrope", 760, -4)
            + text(68, 570, "AI-NATIVE CREATIVE WORKSPACE", 17))
    for name, art in [
        ("01-macro", sweep(817, -65, 14.6, BLUE, False)),
        ("02-flow", sweep(835, -315, 10.8, BLUE, True)),
        ("03-solid", logo("mark-primary", 806, -430, 13)),
    ]:
        save(name, 1280, 640, PAPER, copy + art)


def placements() -> None:
    save("banner", 1600, 480, PAPER,
         logo("logo-primary", 90, 114, 1.34)
         + text(94, 316, "AI-native creative workspace", 39, INK, "geist", 450, -1)
         + sweep(1050, -152, 13, BLUE, True, True))
    save("poster", 1080, 1350, BLUE,
         logo("logo-reverse", 70, 70, .78)
         + text(64, 340, "Direct the work.", 116, "white", "manrope", 750, -6)
         + text(64, 466, "Edit any detail.", 116, "white", "manrope", 750, -6)
         + text(70, 562, "AI-NATIVE CREATIVE WORKSPACE", 21, "white")
         + '<g transform="translate(1080 0) rotate(90)">'
         + sweep(888, -170, 23, "white", True, True) + "</g>")


if __name__ == "__main__":
    studies()
    placements()
