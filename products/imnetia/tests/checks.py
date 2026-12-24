import re
from PIL import Image

def hexes_in(svg):
    return {h.lower() for h in re.findall(r'#[0-9a-fA-F]{6}\b', svg)}

def assert_no_text(svg):
    assert "<text" not in svg, "live text found: outline it"

def assert_only_colours(svg, allowed):
    extra = hexes_in(svg) - {a.lower() for a in allowed}
    assert not extra, f"uncomputed colours: {sorted(extra)}"

def coverage(png_path):
    im = Image.open(png_path).convert("RGBA")
    a = im.getchannel("A")
    import numpy as np
    return float(np.asarray(a, dtype=np.float64).sum()) / (255 * im.width * im.height)

def _lum(h):
    def c(v):
        v /= 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = (int(h[i:i + 2], 16) for i in (1, 3, 5))
    return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b)

def contrast(a, b):
    la, lb = sorted((_lum(a), _lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)
