"""Badges that change by themselves: a repo's version and whether its tests pass.

    python3 badges/live/live.py imnetia out/      # needs fonttools; GITHUB_TOKEN is optional

It asks GitHub, draws one SVG for each answer, and writes them to a folder. A repo runs it
through the workflow `live-badges.yml` when its tests finish or a version is tagged.
"""
import json, os, pathlib, re, sys, urllib.error, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "imnetia" / "build"))
import kit  # noqa: E402  (draws letters as shapes)

SORA = str(ROOT / "imnetia" / "build" / "fonts" / "Sora[wght].ttf")
PARAGON, NOCTURNE, GLADE = ("#a861f2", "#e33bb3"), ("#4d85fd", "#a861f2"), ("#24a65a", "#1ba09a")
EMBER, NEUTRAL = ("#f04254", "#e33bb3"), ("#d8d6dc", "#9f9cab")
REPOS = {"imnetia": NOCTURNE, "wondertone": PARAGON, "x": NEUTRAL, "glitter": PARAGON}
QUIET, LOUD = "#9f9cab", "#d8d6dc"


def ask(path):
    """One question to GitHub. None means there is nothing there; any other failure stops the run."""
    req = urllib.request.Request("https://api.github.com/repos/leraniode/" + path,
                                 headers={"Accept": "application/vnd.github+json", "User-Agent": "leraniode-live-badges"})
    if os.environ.get("GITHUB_TOKEN"):
        req.add_header("Authorization", "Bearer " + os.environ["GITHUB_TOKEN"])
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return None
        raise


def newest(tags):
    """The highest plain version among some tags. Tags for a part of a repo (`centrix/v0.1.0`) don't count."""
    found = [(tuple(map(int, m.groups()[:3])), m[4] is None, t)
             for t in tags if (m := re.fullmatch(r"v(\d+)\.(\d+)\.(\d+)(-.+)?", t))]
    return max(found)[2] if found else None


def tests(runs):
    """What the last finished run on main says. A run that was cancelled or skipped says nothing."""
    for run in runs:
        if run["conclusion"] in ("success", "failure", "timed_out"):
            return "passing" if run["conclusion"] == "success" else "failing"
    return None


def badge(quiet, loud, duet):
    a, end = kit.outline(quiet, SORA, 24, 47, 36.2, wght=400)[:2]
    b, wb = kit.outline(loud, SORA, 24, 0, 36.2, wght=600)[:2]
    x = end + 10
    w = round(x + wb + 22)
    label = f"{quiet} {loud}"
    strip = "".join(f'<path d="M0 0H{34 - i * 9}C{36 - i * 9} 18 {24 - i * 9} 36 {26 - i * 9} 56H0Z" fill="url(#e)" opacity="{o}"/>'
                    + (f'<path d="M0 0H{26 - i * 9}C{28 - i * 9} 18 {16 - i * 9} 36 {18 - i * 9} 56H0Z" fill="#020202" opacity=".38"/>' if i < 2 else "")
                    for i, o in enumerate((1, .8, .75)))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} 56" width="{w / 2:g}" height="28" role="img" aria-label="{label}">'
            f'<title>{label}</title><defs><linearGradient id="e" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="34" y2="0">'
            f'<stop offset="0" stop-color="{duet[0]}"/><stop offset="1" stop-color="{duet[1]}"/></linearGradient>'
            f'<clipPath id="c"><rect width="{w}" height="56" rx="12"/></clipPath></defs><g clip-path="url(#c)">'
            f'<rect width="{w}" height="56" fill="#100e14"/>{strip}<path d="{a}" fill="{QUIET}"/>'
            f'<path transform="translate({x:.2f} 0)" d="{b}" fill="{LOUD}"/></g></svg>\n')


def draw(repo, out):
    duet = REPOS.get(repo, NEUTRAL)
    tags = [t["name"] for t in ask(f"{repo}/tags?per_page=100") or []]
    version = newest(tags)
    if version or not tags:  # a repo that only versions its parts has no one version to show
        (out / "version.svg").write_text(badge("version", version, duet) if version else badge("no release", "yet", duet))
    runs = ask(f"{repo}/actions/workflows/ci.yml/runs?branch=main&event=push&status=completed&per_page=10") or {}
    state = tests(runs.get("workflow_runs", []))
    (out / "tests.svg").write_text(badge("tests", state or "not run", {"passing": GLADE, "failing": EMBER}.get(state, NEUTRAL)))
    print(repo, version, state)


if __name__ == "__main__":
    folder = pathlib.Path(sys.argv[2])
    folder.mkdir(parents=True, exist_ok=True)
    draw(sys.argv[1], folder)
