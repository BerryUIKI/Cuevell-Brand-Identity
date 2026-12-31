"""Build and verify the standalone approved asset kit from the repository root."""
import hashlib
import re
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

base = "Cuevell-Brand-Identity-1.0"
paths = {Path(s) for s in (
    "index.html", "tokens.css", "LICENSE", "DEVELOPERS.md", base + ".pdf",
    "studies/type-01/index.html", "studies/type-01/light.png", "studies/type-01/dark.png",
)}
for folder in ("assets", "applications", "studies/type-01/fonts"):
    paths.update(p for p in Path(folder).iterdir() if p.is_file())
for name in ("01-macro", "03-solid", "poster", "banner"):
    paths.update(Path("studies/crops-04").glob(name + ".*"))

files = {p.as_posix(): p.read_bytes() for p in sorted(paths)}
for name, data in files.items():
    if name.endswith((".html", ".css")):
        refs = re.findall(r"""(?:(?:src|href)=['"]|url\()([^'"\)]+)""", data.decode())
        for ref in refs:
            if ref.startswith("#"):
                assert f'id="{ref[1:]}"' in data.decode()
                continue
            assert (Path(name).parent / ref).as_posix() in files, ref

files["SHA256SUMS"] = "".join(
    f"{hashlib.sha256(data).hexdigest()}  {name}\n" for name, data in files.items()
).encode()
with ZipFile(base + ".zip", "w") as archive:
    for name, data in files.items():
        info = ZipInfo(name, (2026, 12, 31, 0, 0, 0))
        info.create_system = 3
        info.external_attr = 0o100644 << 16
        archive.writestr(info, data, compress_type=ZIP_DEFLATED)
with ZipFile(base + ".zip") as archive:
    assert archive.testzip() is None
    for row in archive.read("SHA256SUMS").decode().splitlines():
        digest, name = row.split("  ", 1)
        assert hashlib.sha256(archive.read(name)).hexdigest() == digest
    print(len(archive.namelist()), "entries verified")
