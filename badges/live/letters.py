"""Draws words as shapes, so a badge looks the same where the font isn't installed."""
import functools


@functools.lru_cache(maxsize=None)
def _font(font_path, wght):
    from fontTools.ttLib import TTFont
    from fontTools.varLib import instancer
    return instancer.instantiateVariableFont(TTFont(font_path), {"wght": wght})


def outline(text, font_path, size, x, baseline, wght):
    """The words as one SVG path, and where they end."""
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    f = _font(font_path, wght)
    glyphs, names, k, cx = f.getGlyphSet(), f.getBestCmap(), size / f["head"].unitsPerEm, 0
    pen = SVGPathPen(glyphs, ntos=lambda v: "%.2f" % v)
    for ch in text:
        glyphs[names[ord(ch)]].draw(TransformPen(pen, (k, 0, 0, -k, x + cx * k, baseline)))
        cx += f["hmtx"][names[ord(ch)]][0]
    return pen.getCommands(), x + cx * k
