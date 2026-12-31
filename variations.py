"""Campaign studies. Keep the 0.2 master artwork intact."""
from pathlib import Path
from xml.etree import ElementTree as ET

from resvg_py import svg_to_bytes
from applications import BLUE, INK, PAPER, logo, text

OUT = Path("studies/graphics-03")
OUT.mkdir(exist_ok=True)
NAVY = "#08086b"
SKY = "#86a3ff"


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


def motif(mode: str, x: int, y: int, scale: float, dark: bool = False) -> str:
    parts = [
        ("M0 280L280 0V140Z", BLUE),
        ("M292 0H560L292 134Z", SKY),
        ("M292 148L560 14L426 148Z", NAVY),
        ("M0 294L140 224L280 294L140 364Z", NAVY),
        ("M152 218L280 154V282Z", SKY),
        ("M152 371L292 301L502 511Z", BLUE),
        ("M139 379L278 435L83 491Z", INK),
    ]
    pieces = []
    for i, (path, color) in enumerate(parts):
        if dark and color in (NAVY, INK):
            color = "white" if color == INK else "#b5c6ff"
        if mode == "lines" or (mode == "hybrid" and i in (1, 5)):
            for j in range(5):
                factor = 1 - j * .16
                cx, cy = [(187, 140), (381, 45), (426, 103), (140, 294),
                          (237, 218), (315, 394), (167, 435)][i]
                pieces.append(f'<path transform="translate({cx} {cy}) scale({factor}) '
                              f'translate({-cx} {-cy})" d="{path}" fill="none" '
                              f'stroke="{SKY if dark else BLUE}" stroke-width="{2.6 / factor}"/>')
        else:
            pieces.append(f'<path fill="{color}" d="{path}"/>')
    return f'<g transform="translate({x} {y}) scale({scale})">' + "".join(pieces) + "</g>"


def compare() -> None:
    for i, mode in enumerate(("lines", "blocks", "hybrid"), 1):
        save(f"0{i}-{mode}", 1280, 640, PAPER,
             logo("logo-primary", 70, 66, .64)
             + text(65, 318, "Direct the work.", 80, INK, "manrope", 760, -4)
             + text(65, 408, "Edit any detail.", 80, BLUE, "manrope", 760, -4)
             + text(70, 568, "AI-NATIVE CREATIVE WORKSPACE", 17)
             + motif(mode, 718, 90, .89))


def placements() -> None:
    save("banner", 1600, 480, PAPER,
         logo("logo-primary", 92, 119, 1.32)
         + text(96, 321, "AI-native creative workspace", 39, INK, "geist", 450, -1)
         + motif("hybrid", 1040, 51, .75))
    save("poster", 1080, 1350, "#101017",
         logo("logo-reverse", 68, 66, .76)
         + text(754, 108, "CUEVELL    /    03", 22, "white")
         + motif("hybrid", 181, 205, 1.3, True)
         + text(65, 1087, "Direct the work.", 116, "white", "manrope", 750, -6)
         + text(65, 1210, "Edit any detail.", 116, SKY, "manrope", 750, -6)
         + text(70, 1290, "AI-NATIVE CREATIVE WORKSPACE", 20, "white"))


if __name__ == "__main__":
    compare()
    placements()
