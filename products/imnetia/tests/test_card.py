import json, pathlib
import pytest
from PIL import Image
import kit
from checks import assert_no_text, assert_only_colours, contrast

ROOT = pathlib.Path(__file__).resolve().parents[1]
TEXT = ("#d8d6dc", "#9f9cab")

@pytest.fixture(scope="module", autouse=True)
def built():
    import card
    card.build()

def copy_lines():
    return {l for l in (ROOT / "notes/copy.md").read_text().splitlines() if l and not l.startswith("#")}

def test_card_size():
    assert Image.open(ROOT / "png/imnetia-v0.1-card-1600x900.png").size == (1600, 900)

def test_card_text_is_copy():
    data = json.loads((ROOT / "notes/card-text.json").read_text())
    assert data["sentences"]
    assert set(data["sentences"]) <= copy_lines()
    assert " ".join(data["lines"]).split() == " ".join(data["sentences"]).split()  # wrapping only

def test_text_contrast():
    for c in TEXT:
        assert contrast(c, kit.PAGE) >= 4.5

def test_text_block_margins():
    import card
    x0, y0, x1, y1 = card.TEXT_BOX
    assert x0 >= 96 and y0 >= 96 and 1600 - x1 >= 96 and 900 - y1 >= 96

def test_signature_clear_of_the_swash():
    im = Image.open(ROOT / "build/grounds/card.jpg").convert("L")
    import card
    y = card.TEXT_BOX[3] * im.height / 900; k = im.width / 1600
    assert im.crop((int(1240 * k), int(y - 60 * im.height / 900), int(1504 * k), int(y + 4))).getextrema()[1] < 12

def test_no_text_only_computed():
    s = (ROOT / "svg/imnetia-v0.1-card.svg").read_text()
    allowed = set(kit.NOCTURNE) | set(kit.ARC) | {kit.deep(c) for c in kit.NOCTURNE} | {kit.PAGE, "#ffffff"} | set(TEXT)
    assert_no_text(s); assert_only_colours(s, allowed)
