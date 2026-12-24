"""Corner flow in a duet (recipe: claude/backgrounds.md)."""
import kit

def corner_flow(w, h, tones, fog):
    """tones = (left, right) in the arc's direction; fog = (cx, cy, rx, ry). Returns (defs, body)."""
    lo, hi = tones
    dl, dh = kit.deep(lo), kit.deep(hi)
    cx, cy, rx, ry = fog
    defs = (
        f'<linearGradient id="bgL" x1="0" y1="0" x2=".5" y2=".8"><stop offset="0" stop-color="{lo}"/><stop offset=".35" stop-color="{dl}"/><stop offset="1" stop-color="{dl}" stop-opacity="0"/></linearGradient>'
        f'<linearGradient id="bgR" x1="1" y1="0" x2=".5" y2=".8"><stop offset="0" stop-color="{hi}"/><stop offset=".35" stop-color="{dh}"/><stop offset="1" stop-color="{dh}" stop-opacity="0"/></linearGradient>'
        '<linearGradient id="fadeL" x1="0" y1="0" x2=".5" y2=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#ffffff" stop-opacity=".5"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>'
        '<linearGradient id="fadeR" x1="1" y1="0" x2=".5" y2=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#ffffff" stop-opacity=".5"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>'
        f'<mask id="mL"><rect width="{w}" height="{h}" fill="url(#fadeL)"/></mask><mask id="mR"><rect width="{w}" height="{h}" fill="url(#fadeR)"/></mask>'
        f'<pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="1.5" fill="{kit.PAGE}"/></pattern>'
        f'<radialGradient id="fog" gradientUnits="userSpaceOnUse" cx="{cx:.1f}" cy="{cy:.1f}" r="{rx:.1f}" gradientTransform="translate({cx:.1f} {cy:.1f}) scale(1 {ry / rx:.4f}) translate({-cx:.1f} {-cy:.1f})">'
        f'<stop offset="0" stop-color="{kit.PAGE}" stop-opacity=".92"/><stop offset=".6" stop-color="{kit.PAGE}" stop-opacity=".6"/><stop offset="1" stop-color="{kit.PAGE}" stop-opacity="0"/></radialGradient>')
    body = (f'<rect width="{w}" height="{h}" fill="{kit.PAGE}"/><rect width="{w}" height="{h}" fill="url(#bgL)"/><rect width="{w}" height="{h}" fill="url(#bgR)"/>'
            f'<rect width="{w}" height="{h}" fill="url(#dots)" mask="url(#mL)" opacity=".75"/><rect width="{w}" height="{h}" fill="url(#dots)" mask="url(#mR)" opacity=".75"/>'
            f'<rect width="{w}" height="{h}" fill="url(#fog)"/>')
    return defs, body
