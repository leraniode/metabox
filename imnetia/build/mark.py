"""Imnetia mark kit: colour (Nocturne), white, black, PNG sizes and usage notes."""
import kit

def _svg(fill, defs=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96"><title>Imnetia mark</title>'
            f'<defs>{defs}</defs><path d="{kit.MARK_D}" fill="{fill}"/></svg>')

def colour_svg():
    return _svg("url(#nocturne)", kit.nocturne_gradient("nocturne", *kit.MARK_GRAD))

def animated_svg():
    """A line runs in and curls to its source, uncovering the mark. Plays once."""
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96"><title>Imnetia mark</title>
<style>
.line {{ stroke-dasharray: 212 212; stroke-dashoffset: 0; animation: imnetia-draw 1.6s cubic-bezier(0.2, 0.8, 0.2, 1) 1 backwards; }}
@keyframes imnetia-draw {{ 0% {{ stroke-dashoffset: 213; }} 100% {{ stroke-dashoffset: 0; }} }}
@media (prefers-reduced-motion: reduce) {{ .line {{ animation: none; }} }}
</style>
<defs>{kit.nocturne_gradient("nocturne", *kit.MARK_GRAD)}<mask id="draw" maskUnits="userSpaceOnUse" x="0" y="0" width="96" height="96"><path class="line" d="{kit.MARK_LINE}" fill="none" stroke="#ffffff" stroke-width="17.6" stroke-linecap="round" stroke-linejoin="round"/></mask></defs>
<path class="mark" d="{kit.MARK_D}" fill="url(#nocturne)" mask="url(#draw)"/></svg>"""

USAGE = """# Imnetia mark: usage

- **Colour (Nocturne)**: `svg/imnetia-mark.svg`. Indigo and violet together, top-left to bottom-right. Use it on dark grounds.
- **White**: `svg/imnetia-mark-white.svg`, for dark or photographic grounds where colour can't be used.
- **Black**: `svg/imnetia-mark-black.svg`, for light grounds (GitHub light mode, print).
- **Clear space**: 16 units of the 96 grid on every side; nothing else enters it.
- **Minimum size**: 16 px. Below that, use nothing.
- **Shape**: a hook on one side, a full curl on the other. It must never read as an infinity sign, so don't mirror, close or even out its sides.
- Don't recolour it, add effects (glow, shadow), rotate it, or put it on a plate.
"""

def build():
    svg, png = kit.ROOT / "svg", kit.ROOT / "png"
    files = {"imnetia-mark.svg": colour_svg(), "imnetia-mark-white.svg": _svg("#ffffff"), "imnetia-mark-black.svg": _svg(kit.PAGE), "imnetia-mark-animated.svg": animated_svg()}
    for n, s in files.items(): (svg / n).write_text(s)
    for px in (16, 32, 64, 512): kit.render_png(svg / "imnetia-mark.svg", png / f"imnetia-mark-{px}.png", px)
    for v in ("white", "black"): kit.render_png(svg / f"imnetia-mark-{v}.svg", png / f"imnetia-mark-{v}-512.png", 512)
    (kit.ROOT / "notes" / "mark-usage.md").write_text(USAGE)

if __name__ == "__main__":
    build()
