import re, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]

def test_index_lists_every_file():
    readme = (ROOT / "README.md").read_text()
    links = set(re.findall(r'\]\(([^)\s]+)\)', readme))
    files = {f"{d}/{p.name}" for d in ("svg", "png") for p in (ROOT / d).iterdir()}
    assert files - links == set()
    for l in links:
        if not l.startswith("http"):
            assert (ROOT / l).exists(), l
