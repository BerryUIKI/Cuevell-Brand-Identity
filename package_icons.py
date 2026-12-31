"""Package PNG artwork for Windows and macOS without resampling."""
from pathlib import Path
from struct import pack, unpack

root = Path("assets")


def png(size: int) -> bytes:
    data = (root / f"icon-{size}.png").read_bytes()
    assert unpack(">II", data[16:24]) == (size, size)
    return data


def windows() -> bytes:
    sizes = (16, 20, 24, 32, 40, 48, 64, 128, 256)
    directory = pack("<HHH", 0, 1, len(sizes))
    payload = b""
    for size in sizes:
        raw = png(size)
        offset = 6 + len(sizes) * 16 + len(payload)
        directory += pack("<BBBBHHII", size % 256, size % 256, 0, 0, 1, 32,
                          len(raw), offset)
        payload += raw
    return directory + payload


def mac() -> bytes:
    chunks = b""
    for name, size in zip(
        "icp4 icp5 icp6 ic07 ic08 ic09 ic10 ic11 ic12 ic13 ic14".split(),
        (16, 32, 64, 128, 256, 512, 1024, 32, 64, 256, 512),
    ):
        raw = png(size)
        chunks += pack(">4sI", name.encode(), 8 + len(raw)) + raw
    return pack(">4sI", b"icns", 8 + len(chunks)) + chunks


if __name__ == "__main__":
    (root / "cuevell.ico").write_bytes(windows())
    (root / "cuevell.icns").write_bytes(mac())
