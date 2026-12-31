"""Check pairings from tokens.css using relative luminance."""
import re
from pathlib import Path


def luminance(value: str) -> float:
    channels = [x / 255 for x in bytes.fromhex(value)]
    return sum(w * (x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4)
               for w, x in zip((0.2126, 0.7152, 0.0722), channels))


css = Path("tokens.css").read_text()
pairs = {key: (a, b) for key, a, b in re.findall(
    r"--(\w+):light-dark\(#(\w{6}),#(\w{6})\)", css)}
for i, theme in enumerate(("light", "dark")):
    for fg in ("text", "secondary", "focus"):
        for bg in ("bg", "panel"):
            lo, hi = sorted(luminance(pairs[k][i]) for k in (fg, bg))
            ratio = (hi + 0.05) / (lo + 0.05)
            print(theme, fg, bg, round(ratio, 2))
            assert ratio >= 4.5
