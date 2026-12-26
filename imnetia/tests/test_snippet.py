import re, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
OK = ("https://raw.githubusercontent.com/leraniode/metabox/", "https://cdn.jsdelivr.net/gh/leraniode/metabox")

def test_snippet_absolute_urls():
    s = (ROOT / "notes" / "readme-snippet.md").read_text()
    urls = re.findall(r'src="([^"]+)"', s) + re.findall(r'srcset="([^"\s]+)', s) + re.findall(r'!\[[^\]]*\]\(([^)]+)\)', s)
    assert urls
    assert all(u.startswith(OK) for u in urls), urls
