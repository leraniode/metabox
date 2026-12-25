"""Imnetia lockup: the mark and the name, alone, on the swash in Nocturne. leraniode signs at the bottom."""
import kit, background

FONTS = kit.ROOT / "build" / "fonts"
MAPLE = FONTS / "MapleMono-SemiBold.woff2"
NUNITO = FONTS / "Nunito[wght].ttf"
PARAGON = ("#a861f2", "#e33bb3")     # Leraniode's own duet, for its signature
MARK_PX = 320                        # mark height at scale 1
TEXT_X = 384                         # text starts 64 px after the mark box
NAME_SIZE, NAME_BASE = 202, 233      # "Imnetia", Maple Mono SemiBold, Nocturne, centred on the mark

def _sign(w, h):
    size = max(30, h * 0.05)         # small, but readable in a README
    base = h - h * 0.087
    width = kit.outline("leraniode", NUNITO, size, 0, 0, wght=600, track=2 / 108)[1]
    return size, base, (w - width) / 2, width

def sign_box(w, h):
    size, base, x, width = _sign(w, h)
    return x, base - size * 0.75, width, size * 0.77

def signature(w, h, right=None, base=None):
    """(defs, body): leraniode, small, in Paragon: centred at the bottom, or ending at `right` on `base`."""
    size, b, x, width = _sign(w, h)
    if right is not None: x = right - width
    base = b if base is None else base
    d, x1 = kit.outline("leraniode", NUNITO, size, x, base, wght=600, track=2 / 108)
    defs = (f'<linearGradient id="signgrad" gradientUnits="userSpaceOnUse" x1="{x:.1f}" y1="0" x2="{x1:.1f}" y2="0">'
            f'<stop offset="0" stop-color="{PARAGON[0]}"/><stop offset="1" stop-color="{PARAGON[1]}"/></linearGradient>')
    return defs, f'<path id="signature" d="{d}" fill="url(#signgrad)"/>'

def group(scale):
    """(defs, body, width, height) of the lockup at the given scale, origin at its top-left."""
    tx, ty = kit.MARK_TRANSLATE
    nd, nx1 = kit.outline("Imnetia", MAPLE, NAME_SIZE, TEXT_X, NAME_BASE)
    defs = (kit.nocturne_gradient("markgrad", round(8 - tx, 2), round(8 - ty, 2), round(88 - tx, 2), round(88 - ty, 2))
            + kit.nocturne_gradient("namegrad", TEXT_X, 0, round(nx1, 1), 0))
    s = MARK_PX / 96
    body = (f'<g transform="scale({scale:.4f})">'
            f'<g transform="scale({s:.4f})"><g transform="translate({tx:.2f},{ty:.2f})"><path d="{kit.MARK_D}" fill="none" stroke="url(#markgrad)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g></g>'
            f'<path d="{nd}" fill="url(#namegrad)"/></g>')
    return defs, body, nx1 * scale, MARK_PX * scale

def compose(w, h, scale, title, ground):
    gdefs, gbody, gw, gh = group(scale)
    x, y = (w - gw) / 2, (h - gh) / 2
    sdefs, sbody = signature(w, h)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><title>{title}</title>'
           f'<defs>{gdefs}{sdefs}</defs>{background.swash(ground, w, h)}<g id="lockup" transform="translate({x:.2f} {y:.2f})">{gbody}</g>{sbody}</svg>')
    return svg, (x, y, gw, gh)

def build():
    svg, _ = compose(2048, 1152, 1.0, "Imnetia, by Leraniode", "lockup")
    p = kit.ROOT / "svg" / "imnetia-lockup.svg"
    p.write_text(svg)
    kit.render_png(p, kit.ROOT / "png" / "imnetia-lockup-2048.png", 2048, 1152)

if __name__ == "__main__":
    build()
