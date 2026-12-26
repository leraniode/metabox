import re, pathlib
import pytest
from PIL import Image
import kit, mark
from checks import hexes_in, assert_no_text, assert_only_colours, coverage, contrast

ROOT = pathlib.Path(__file__).resolve().parents[1]
SVG = ROOT / "svg"; PNG = ROOT / "png"

@pytest.fixture(scope="module", autouse=True)
def built():
    mark.build()

def read(name): return (SVG / name).read_text()

def test_mark_uses_nocturne():
    s = read("imnetia-mark.svg")
    stops = re.findall(r'<stop[^>]*stop-color="(#[0-9a-f]{6})"', s)
    assert stops == ["#4d85fd", "#a861f2"]
    g = re.search(r'<linearGradient[^>]*x1="([\d.]+)"[^>]*y1="([\d.]+)"[^>]*x2="([\d.]+)"[^>]*y2="([\d.]+)"', s)
    x1, y1, x2, y2 = map(float, g.groups())
    assert x1 < x2 and y1 < y2

def test_mark_geometry():
    s = read("imnetia-mark.svg")
    assert 'viewBox="0 0 96 96"' in s
    assert "stroke" not in s                     # cut solid, not drawn with a pen
    assert re.search(r'<path[^>]*\sd="([^"]+)"', s).group(1) == kit.MARK_D

@pytest.mark.parametrize("name,colour", [("imnetia-mark-white.svg", "#ffffff"), ("imnetia-mark-black.svg", "#020202")])
def test_white_black_variants(name, colour):
    s = read(name)
    assert hexes_in(s) == {colour}
    assert re.search(r'<path[^>]*\sd="([^"]+)"', s).group(1) == kit.MARK_D

def test_no_text_and_only_computed_colours():
    for n in ["imnetia-mark.svg", "imnetia-mark-white.svg", "imnetia-mark-black.svg"]:
        s = read(n); assert_no_text(s)
        assert_only_colours(s, set(kit.NOCTURNE) | {"#ffffff", kit.PAGE})

def test_png_sizes():
    for px in (16, 32, 64, 512):
        assert Image.open(PNG / f"imnetia-mark-{px}.png").size == (px, px)
    for v in ("white", "black"):
        assert Image.open(PNG / f"imnetia-mark-{v}-512.png").size == (512, 512)

def test_16px_coverage():
    assert 0.12 <= coverage(PNG / "imnetia-mark-16.png") <= 0.45

def test_black_on_white_contrast():
    assert contrast("#020202", "#ffffff") >= 4.5

def test_usage_notes():
    t = (ROOT / "notes" / "mark-usage.md").read_text()
    assert "16 units" in t and "16 px" in t

def test_never_an_infinity_sign():
    """Its two sides must not match: turned half round, the mark lands mostly beside itself."""
    import io, subprocess, numpy as np
    out = subprocess.run(["rsvg-convert", "-w", "192", str(SVG / "imnetia-mark.svg")], check=True, capture_output=True).stdout
    a = np.asarray(Image.open(io.BytesIO(out)).convert("RGBA"))[..., 3] > 127
    b = a[::-1, ::-1]
    assert (a & b).sum() / (a | b).sum() < 0.6
