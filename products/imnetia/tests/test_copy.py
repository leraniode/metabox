import pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[1]

def copy_lines():
    return [l for l in (ROOT / "notes/copy.md").read_text().splitlines() if l and not l.startswith("#")]

def fact_lines():
    t = (ROOT / "notes/copy.md").read_text().split("## Facts true of v0.1", 1)[1]
    return [l for l in t.splitlines() if l and not l.startswith("#")]

def test_release_notes_use_copy():
    notes = (ROOT / "notes/release-notes-v0.1.md").read_text()
    assert "Answers you can trace, from a 2 MB binary." in notes
    for l in fact_lines():
        assert l in notes, l

def test_no_unbacked_claims():
    notes = (ROOT / "notes/release-notes-v0.1.md").read_text().lower()
    for w in ("fast", "blazing", "revolutionary", "best", "ai-powered"):
        assert not re.search(rf"\b{w}\b", notes), w
