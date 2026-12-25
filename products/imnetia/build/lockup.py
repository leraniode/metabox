"""Imnetia lockup: mark + "leraniode" + "Imnetia", all in their colours, on the swash in Nocturne."""
import kit, background

FONTS = kit.ROOT / "build" / "fonts"
MAPLE = FONTS / "MapleMono-SemiBold.woff2"
NUNITO = FONTS / "Nunito[wght].ttf"
WORD = "#d8d6dc"                     # the Leraniode wordmark colour
MARK_PX = 320                        # mark height at scale 1 (v4 layout)
TEXT_X = 368                         # text starts 48 px after the mark box
WORD_SIZE, WORD_BASE = 75, 100       # "leraniode", Nunito 600, quiet grey
NAME_SIZE, NAME_BASE = 168, 262      # "Imnetia", Maple Mono SemiBold, Nocturne

def group(scale):
    """(defs, body, width, height) of the lockup at the given scale, origin at its top-left."""
    tx, ty = kit.MARK_TRANSLATE
    wd, wx1 = kit.outline("leraniode", NUNITO, WORD_SIZE, TEXT_X, WORD_BASE, wght=600, track=2 / 108)
    nd, nx1 = kit.outline("Imnetia", MAPLE, NAME_SIZE, TEXT_X, NAME_BASE)
    defs = (kit.nocturne_gradient("markgrad", round(8 - tx, 2), round(8 - ty, 2), round(88 - tx, 2), round(88 - ty, 2))
            + kit.nocturne_gradient("namegrad", TEXT_X, 0, round(nx1, 1), 0))
    s = MARK_PX / 96
    body = (f'<g transform="scale({scale:.4f})">'
            f'<g transform="scale({s:.4f})"><g transform="translate({tx:.2f},{ty:.2f})"><path d="{kit.MARK_D}" fill="none" stroke="url(#markgrad)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g></g>'
            f'<path d="{wd}" fill="{WORD}"/><path d="{nd}" fill="url(#namegrad)"/></g>')
    return defs, body, max(nx1, wx1) * scale, MARK_PX * scale

def compose(w, h, scale, title, ground):
    gdefs, gbody, gw, gh = group(scale)
    x, y = (w - gw) / 2, (h - gh) / 2
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><title>{title}</title>'
           f'<defs>{gdefs}</defs>{background.swash(ground, w, h)}<g id="lockup" transform="translate({x:.2f} {y:.2f})">{gbody}</g></svg>')
    return svg, (x, y, gw, gh)

def build():
    svg, _ = compose(2048, 1152, 1.0, "Leraniode Imnetia", "lockup")
    p = kit.ROOT / "svg" / "imnetia-lockup.svg"
    p.write_text(svg)
    kit.render_png(p, kit.ROOT / "png" / "imnetia-lockup-2048.png", 2048, 1152)

if __name__ == "__main__":
    build()
