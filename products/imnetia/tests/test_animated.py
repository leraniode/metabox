import re, pathlib, subprocess, io
from PIL import Image, ImageChops, ImageStat
import kit

ROOT = pathlib.Path(__file__).resolve().parents[1]
ANIM = ROOT / "svg" / "imnetia-mark-animated.svg"

def text(): return ANIM.read_text()

def render(p):
    out = subprocess.run(["rsvg-convert", "-w", "512", str(p)], check=True, capture_output=True).stdout
    return Image.open(io.BytesIO(out)).convert("RGBA")

def test_animated_static_equals_mark():
    a, b = render(ANIM), render(ROOT / "svg" / "imnetia-mark.svg")
    diff = ImageStat.Stat(ImageChops.difference(a, b)).mean
    assert max(diff) < 2

def test_no_script():
    assert "<script" not in text().lower()

def test_reduced_motion():
    s = text()
    m = re.search(r"@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{(.*?)\}\s*\}", s, re.S)
    assert m and "animation: none" in m.group(1)

def test_plays_once():
    s = text()
    assert "infinite" not in s
    for n in re.findall(r"animation-iteration-count:\s*([^;]+);", s):
        assert n.strip() == "1"

def test_duration_and_curve():
    s = text()
    anims = re.findall(r"animation:\s*([^;]+);", s)
    anims = [a for a in anims if a.strip() != "none"]
    assert anims
    for a in anims:
        dur = float(re.search(r"([\d.]+)s", a).group(1))
        assert dur <= 1.6
        assert "cubic-bezier(0.2, 0.8, 0.2, 1)" in a

def test_same_path():
    assert re.search(r'<path class="mark"[^>]*\sd="([^"]+)"', text()).group(1) == kit.MARK_D

def test_draws_along_the_mark():
    """The line that uncovers the mark covers every part of it by the end."""
    s = text()
    import math
    pts = [tuple(map(float, p.split(","))) for p in kit.MARK_LINE[1:].split("L")]
    length = sum(math.dist(a, b) for a, b in zip(pts, pts[1:]))
    assert float(re.search(r"stroke-dasharray: ([\d.]+)", s).group(1)) >= length
    assert "pathLength" not in s                 # not every viewer reads it
    assert 'mask="url(#draw)"' in s
