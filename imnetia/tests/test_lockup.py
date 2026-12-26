import re, pathlib
import pytest
from PIL import Image
import kit, lockup
from checks import assert_no_text, assert_only_colours

ROOT = pathlib.Path(__file__).resolve().parents[1]

@pytest.fixture(scope="module", autouse=True)
def built():
    lockup.build()

def s(): return (ROOT / "svg" / "imnetia-lockup.svg").read_text()

def test_lockup_size():
    assert 'viewBox="0 0 2048 1152"' in s()
    assert Image.open(ROOT / "png" / "imnetia-lockup-2048.png").size == (2048, 1152)

def test_name_in_nocturne():
    t = s()
    g = re.search(r'<linearGradient id="namegrad".*?</linearGradient>', t, re.S).group(0)
    assert re.findall(r'stop-color="(#[0-9a-f]{6})"', g) == ["#4d85fd", "#a861f2"]
    assert 'fill="url(#namegrad)"' in t

def test_ground_is_swash_in_nocturne():
    assert 'href="data:image/jpeg;base64,' in s() and 'id="bgL"' not in s()
    im = Image.open(ROOT / "png" / "imnetia-lockup-2048.png").convert("RGB")
    tl, br = im.crop((0, 0, 500, 420)), im.crop((1700, 700, 2048, 1000))
    strongest = lambda c: max(c.getdata(), key=lambda p: max(p) - min(p))
    r, g, b = strongest(tl); assert b > g > r            # indigo side
    r, g, b = strongest(br); assert b > r > g            # violet side
    assert max(im.getpixel((1024, 150))) < 12            # clear between them

def test_lockup_keeps_clear_of_the_swash():
    _, _, w, h = lockup.group(1.0)
    g = Image.open(ROOT / "build/grounds/lockup.jpg").convert("L")
    x, y = (2048 - w) / 2, (1152 - h) / 2
    assert g.crop((int(x), int(y), int(x + w), int(y + h))).getextrema()[1] < 12

def test_centred():
    _, _, w, _ = lockup.group(1.0)
    left = float(re.search(r'<g id="lockup" transform="translate\(([-\d.]+) ', s()).group(1))
    assert abs(left + w / 2 - 1024) <= 2

def test_no_text_only_computed():
    allowed = set(kit.NOCTURNE) | set(kit.ARC) | {kit.deep(c) for c in kit.NOCTURNE} | {kit.PAGE, "#ffffff", "#d8d6dc"}
    assert_no_text(s()); assert_only_colours(s(), allowed)

def test_product_stands_alone():
    """The lockup is the mark and the name; leraniode is not part of it."""
    _, body, _, _ = lockup.group(1.0)
    assert body.count("<path") == 2 and "signgrad" not in body

def test_leraniode_signs_below_in_paragon():
    t = s()
    g = re.search(r'<linearGradient id="signgrad".*?</linearGradient>', t, re.S).group(0)
    assert re.findall(r'stop-color="(#[0-9a-f]{6})"', g) == ["#a861f2", "#e33bb3"]
    _, _, _, gh = lockup.group(1.0)
    (x, y, w, h) = lockup.sign_box(2048, 1152)
    assert abs(x + w / 2 - 1024) <= 2                       # centred
    assert y > (1152 + gh) / 2 + 60 and y + h < 1152 - 40   # under the lockup, clear of both
    ground = Image.open(ROOT / "build/grounds/lockup.jpg").convert("L")
    assert ground.crop((int(x), int(y), int(x + w), int(y + h))).getextrema()[1] < 12

def test_name_is_set_in_sora():
    assert lockup.NAME_FONT.name == "Sora[wght].ttf"
    d, _ = kit.outline("Imnetia", lockup.NAME_FONT, lockup.NAME_SIZE, lockup.TEXT_X, lockup.NAME_BASE, wght=600, track=lockup.NAME_TRACK)
    assert d in s()

def test_no_maple_mono_left():
    assert not list((ROOT / "build/fonts").glob("Maple*"))
