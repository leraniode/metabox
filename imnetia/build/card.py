"""Announcement card: lockup, DominionDev's headline and the first sentence of each fact."""
import json
import kit, lockup, background

W, H, M = 1600, 900, 96
FONTS = kit.ROOT / "build" / "fonts"
SORA, PLEX = FONTS / "Sora[wght].ttf", FONTS / "IBMPlexSans[wdth,wght].ttf"
HEAD = ("#d8d6dc", 76, 88)   # colour, size, line height
FACT = ("#9f9cab", 34, 48)
FACT_GAP = 22
TEXT_BOX = None

def copy():
    t = (kit.ROOT / "notes/copy.md").read_text()
    head = t.split("## Headline", 1)[1].split("##", 1)[0].strip()
    facts = [b.strip().splitlines()[1] for b in t.split("## Facts true of v0.1", 1)[1].split("###")[1:]]
    return head, facts

GLUE = (r"\d+(?:\.\d+)? MB", r'"[^"]{1,16}"', r"Pi Zero")

def units(text):
    """Words, keeping a number with its unit, short quotes and names together."""
    import re
    out, i = [], 0
    pat = re.compile("|".join(GLUE))
    for m in pat.finditer(text):
        out += text[i:m.start()].split(); 
        if out and text[m.start()-1:m.start()] != " " and m.start() > 0: out[-1] += m.group(0)
        else: out.append(m.group(0))
        i = m.end()
    rest = text[i:]
    if rest and not rest.startswith(" ") and out: out[-1] += rest.split()[0]; rest = " ".join(rest.split()[1:])
    return out + rest.split()

def wrap(text, font, size, width, wght=None):
    w = lambda t: kit.outline(t, font, size, 0, 0, wght=wght)[1]
    if w(text) > width and ", " in text:  # break at the comma that balances the two lines best
        parts = text.split(", ")
        cands = [(", ".join(parts[:i]) + ",", ", ".join(parts[i:])) for i in range(1, len(parts))]
        fits = [c for c in cands if w(c[0]) <= width and w(c[1]) <= width]
        if fits:
            return list(min(fits, key=lambda c: max(w(c[0]), w(c[1]))))
    lines, cur = [], ""
    for word in units(text):
        trial = f"{cur} {word}".strip()
        if cur and kit.outline(trial, font, size, 0, 0, wght=wght)[1] > width:
            lines.append(cur); cur = word
        else:
            cur = trial
    return lines + [cur]

def build():
    global TEXT_BOX
    head, facts = copy()
    gdefs, gbody, gw, gh = lockup.group(0.4)
    width = W - 2 * M
    y, paths, set_lines = M + gh + 92, [], []
    top = y - HEAD[1]
    for line in wrap(head, SORA, HEAD[1], width, wght=600):
        d, _ = kit.outline(line, SORA, HEAD[1], M, y, wght=600); paths.append((d, HEAD[0])); set_lines.append(line); y += HEAD[2]
    y += 40
    right = M
    for f in facts:
        for line in wrap(f, PLEX, FACT[1], width, wght=400):
            d, x1 = kit.outline(line, PLEX, FACT[1], M, y, wght=400); paths.append((d, FACT[0])); set_lines.append(line); y += FACT[2]; right = max(right, x1)
        y += FACT_GAP
    bottom = y - FACT_GAP - FACT[2] + 10
    TEXT_BOX = (M, top, W - M, bottom)
    sdefs, sbody = lockup.signature(W, H, right=W - M, base=bottom - 10)
    body = "".join(f'<path d="{d}" fill="{c}"/>' for d, c in paths)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><title>Imnetia v0.1</title>'
           f'<defs>{gdefs}{sdefs}</defs>{background.swash('card', W, H)}<g transform="translate({M} {M})">{gbody}</g>{body}{sbody}</svg>')
    p = kit.ROOT / "svg/imnetia-v0.1-card.svg"; p.write_text(svg)
    kit.render_png(p, kit.ROOT / "png/imnetia-v0.1-card-1600x900.png", W, H)
    (kit.ROOT / "notes/card-text.json").write_text(json.dumps({"sentences": [head] + facts, "lines": set_lines}, indent=2, ensure_ascii=False))

if __name__ == "__main__":
    build()
