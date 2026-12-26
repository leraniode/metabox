"""Imnetia kit: tokens, mark geometry and helpers. One source of truth for every asset."""
import math, pathlib, subprocess

ROOT = pathlib.Path(__file__).resolve().parents[1]
NOCTURNE = ("#4d85fd", "#a861f2")                      # indigo + violet, one identity
ARC = ("#1ba09a", "#0c9ac3", "#4d85fd", "#a861f2", "#e33bb3")
PAGE = "#020202"
# Cut solid: a hook on the left, a long run, a full curl on the right. Its two sides never match.
MARK_D = (ROOT / "build" / "mark.path").read_text()
MARK_LINE = (ROOT / "build" / "mark.line").read_text()  # the middle of the stroke, for drawing it on
MARK_GRAD = (14, 14, 82, 82)

def _lin(c):
    c /= 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def _delin(x):
    x = max(0.0, min(1.0, x))
    return round((12.92 * x if x <= 0.0031308 else 1.055 * x ** (1 / 2.4) - 0.055) * 255)

def _to_oklab(h):
    r, g, b = (_lin(int(h[i:i + 2], 16)) for i in (1, 3, 5))
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    return (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s)

def _from_oklab(L, a, b):
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bb = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    return "#%02x%02x%02x" % (_delin(r), _delin(g), _delin(bb))

def mix(a, b, t):
    A, B = _to_oklab(a), _to_oklab(b)
    return _from_oklab(*[x + (y - x) * t for x, y in zip(A, B)])

def deep(hex_):
    """A tone's deep: mixed 65% toward the page in OKLab (matches the original corner flow)."""
    return mix(hex_, PAGE, 0.65)

def nocturne_gradient(id_, x1, y1, x2, y2):
    return (f'<linearGradient id="{id_}" gradientUnits="userSpaceOnUse" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">'
            f'<stop offset="0" stop-color="{NOCTURNE[0]}"/><stop offset="1" stop-color="{NOCTURNE[1]}"/></linearGradient>')

import functools

@functools.lru_cache(maxsize=None)
def _font(font_path, wght):
    from fontTools.ttLib import TTFont
    f = TTFont(font_path)
    if wght is not None and "fvar" in f:
        from fontTools.varLib import instancer
        f = instancer.instantiateVariableFont(f, {"wght": wght})
    return f

def outline(text, font_path, size, x, baseline, wght=None, track=0.0):
    """Outlined text as an SVG path d, and the end x. track is in em."""
    from fontTools.ttLib import TTFont
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    f = _font(str(font_path), wght)
    gs, cmap, upm = f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm
    k, cx = size / upm, 0.0
    pen = SVGPathPen(gs, ntos=lambda v: "%.2f" % v)
    for ch in text:
        g = cmap[ord(ch)]
        gs[g].draw(TransformPen(pen, (k, 0, 0, -k, x + cx * k, baseline)))
        cx += f["hmtx"][g][0] + track * upm
    return pen.getCommands(), x + (cx - track * upm) * k

def render_png(svg_path, png_path, width, height=None, background=None):
    cmd = ["rsvg-convert", "-w", str(width)] + (["-h", str(height)] if height else [])
    if background: cmd += ["-b", background]
    subprocess.run(cmd + [str(svg_path), "-o", str(png_path)], check=True)
