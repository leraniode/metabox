"""Imnetia mark kit: colour (Nocturne), white, black, PNG sizes and usage notes."""
import kit

def _svg(stroke, defs=""):
    tx, ty = kit.MARK_TRANSLATE
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96"><title>Imnetia mark</title>'
            f'<defs>{defs}</defs><g transform="translate({tx:.2f},{ty:.2f})">'
            f'<path d="{kit.MARK_D}" fill="none" stroke="{stroke}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g></svg>')

def colour_svg():
    tx, ty = kit.MARK_TRANSLATE
    # the gradient runs top-left to bottom-right of the 96 grid, in the path's own (translated) space
    return _svg("url(#nocturne)", kit.nocturne_gradient("nocturne", 8 - tx, 8 - ty, 88 - tx, 88 - ty))

USAGE = """# Imnetia mark: usage

- **Colour (Nocturne)**: `svg/imnetia-mark.svg`. Indigo and violet together, top-left to bottom-right. Use it on dark grounds.
- **White**: `svg/imnetia-mark-white.svg`, for dark or photographic grounds where colour can't be used.
- **Black**: `svg/imnetia-mark-black.svg`, for light grounds (GitHub light mode, print).
- **Clear space**: 16 units of the 96 grid on every side; nothing else enters it.
- **Minimum size**: 16 px. Below that, use nothing.
- Don't recolour it, add effects (glow, shadow), rotate it, or put it on a plate.
"""

def build():
    svg, png = kit.ROOT / "svg", kit.ROOT / "png"
    files = {"imnetia-mark.svg": colour_svg(), "imnetia-mark-white.svg": _svg("#ffffff"), "imnetia-mark-black.svg": _svg(kit.PAGE)}
    for n, s in files.items(): (svg / n).write_text(s)
    for px in (16, 32, 64, 512): kit.render_png(svg / "imnetia-mark.svg", png / f"imnetia-mark-{px}.png", px)
    for v in ("white", "black"): kit.render_png(svg / f"imnetia-mark-{v}.svg", png / f"imnetia-mark-{v}-512.png", 512)
    (kit.ROOT / "notes" / "mark-usage.md").write_text(USAGE)

if __name__ == "__main__":
    build()
