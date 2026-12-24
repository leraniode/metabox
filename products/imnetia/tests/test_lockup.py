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

def test_background_tones():
    t = s()
    gl = re.search(r'<linearGradient id="bgL".*?</linearGradient>', t, re.S).group(0)
    gr = re.search(r'<linearGradient id="bgR".*?</linearGradient>', t, re.S).group(0)
    assert re.findall(r'stop-color="(#[0-9a-f]{6})"', gl)[:2] == ["#4d85fd", kit.deep("#4d85fd")]
    assert re.findall(r'stop-color="(#[0-9a-f]{6})"', gr)[:2] == ["#a861f2", kit.deep("#a861f2")]

def test_centred():
    _, _, w, _ = lockup.group(1.0)
    left = float(re.search(r'<g id="lockup" transform="translate\(([-\d.]+) ', s()).group(1))
    assert abs(left + w / 2 - 1024) <= 2

def test_no_text_only_computed():
    allowed = set(kit.NOCTURNE) | set(kit.ARC) | {kit.deep(c) for c in kit.NOCTURNE} | {kit.PAGE, "#ffffff", "#d8d6dc"}
    assert_no_text(s()); assert_only_colours(s(), allowed)

def test_wordmark_quiet():
    t = s()
    assert 'id="arc"' not in t
    assert t.count('fill="#d8d6dc"') == 1
