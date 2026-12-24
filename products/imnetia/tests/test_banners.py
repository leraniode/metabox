import os, re, pathlib
import pytest
from PIL import Image
import kit
from checks import assert_no_text, assert_only_colours

ROOT = pathlib.Path(__file__).resolve().parents[1]

@pytest.fixture(scope="module", autouse=True)
def built():
    import banners
    banners.build()

def svg(name): return (ROOT / "svg" / name).read_text()

def test_header_sizes():
    assert Image.open(ROOT / "png/imnetia-readme-header-1600x400.png").size == (1600, 400)
    assert Image.open(ROOT / "png/imnetia-readme-header-3200x800.png").size == (3200, 800)

def test_social_size():
    p = ROOT / "png/imnetia-social-1280x640.png"
    assert Image.open(p).size == (1280, 640)
    assert os.path.getsize(p) < 1_000_000

@pytest.mark.parametrize("name,w,h", [("imnetia-readme-header.svg", 1600, 400), ("imnetia-social-1280x640.svg", 1280, 640)])
def test_lockup_fits(name, w, h):
    import banners
    x, y, gw, gh = banners.BOXES[name]
    assert x >= 48 and y >= 48 and w - (x + gw) >= 48 and h - (y + gh) >= 48

@pytest.mark.parametrize("name", ["imnetia-readme-header.svg", "imnetia-social-1280x640.svg"])
def test_no_text_only_computed(name):
    allowed = set(kit.NOCTURNE) | set(kit.ARC) | {kit.deep(c) for c in kit.NOCTURNE} | {kit.PAGE, "#ffffff", "#d8d6dc"}
    s = svg(name); assert_no_text(s); assert_only_colours(s, allowed)
