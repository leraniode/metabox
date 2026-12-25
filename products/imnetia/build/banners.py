"""README header and repo social preview: the lockup alone on the swash in Nocturne."""
import kit, lockup

BOXES = {}  # svg name -> (x, y, w, h) of the lockup group, for checks

def _one(name, w, h, scale, pngs, ground):
    svg, box = lockup.compose(w, h, scale, "Imnetia, by Leraniode", ground)
    BOXES[name] = box
    p = kit.ROOT / "svg" / name
    p.write_text(svg)
    for png, pw, ph in pngs:
        kit.render_png(p, kit.ROOT / "png" / png, pw, ph)

def build():
    _one("imnetia-readme-header.svg", 1600, 400, 0.5,
         [("imnetia-readme-header-1600x400.png", 1600, 400), ("imnetia-readme-header-3200x800.png", 3200, 800)], "header")
    _one("imnetia-social-1280x640.svg", 1280, 640, 0.55, [("imnetia-social-1280x640.png", 1280, 640)], "social")

if __name__ == "__main__":
    build()
