"""Makes the picture GitHub shows for each repo, 1280 by 640, from the README headers in ../../readme.

A header is 1600 by 640 and GitHub's picture is twice as wide as it is tall, so the page gets taller and the mark grows
from its own left edge until it runs off the sides again. The words keep their size and place.

  pip install playwright pillow numpy
  python make.py            every one
  python make.py lythin     only some

CHROME is the path of a Chromium, if Playwright hasn't its own. FONTS is a folder with Sora-600.woff2 and
IBMPlexSans.woff2, for a machine that can't reach Google Fonts. Every file stays under GitHub's limit of 1 MB."""
import functools, http.server, io, os, pathlib, sys, threading
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent.parent
STRETCH = {'glitter': (1, 1.25), 'underlight': (1.25, 1.25)}  # Glitter's ten tones must all stay in
GROW = {'imnetia': 1.04, 'loafini': 1.07, 'onix': 1.07, 'leritos': 1.25, 'x': 1.25}  # the curl's middle stays in; others are cut where the cut is clean
FACES = '@font-face{font-family:Sora;font-weight:600;src:url(https://fonts.here/Sora-600.woff2)}' \
        '@font-face{font-family:"IBM Plex Sans";font-weight:400;src:url(https://fonts.here/IBMPlexSans.woff2)}'


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def make(names):
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    chrome, fonts = os.environ.get('CHROME'), os.environ.get('FONTS')
    with sync_playwright() as p:
        browser = p.chromium.launch(**({'executable_path': chrome} if chrome else {}))
        page = browser.new_page(viewport={'width': 1600, 'height': 800}, device_scale_factor=1.6)
        if fonts:
            head = {'access-control-allow-origin': '*'}
            page.route('**/fonts.googleapis.com/**', lambda r: r.fulfill(body=FACES, content_type='text/css', headers=head))
            page.route('**/fonts.here/**', lambda r: r.fulfill(body=(pathlib.Path(fonts) / r.request.url.split('/')[-1]).read_bytes(), content_type='font/woff2', headers=head))
        for name in names:
            page.goto(f'http://127.0.0.1:{server.server_port}/readme/{name}-header.html')
            got = page.evaluate("document.fonts.ready.then(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replaceAll('\"', '')))")
            need = {'Sora'} | ({'IBM Plex Sans'} if page.query_selector('p') else set())
            assert need <= set(got), f'{name}: the fonts did not load, only {got}. Set FONTS'
            # the words and the mark both move down by half of the extra height
            page.add_style_tag(content='body{height:800px!important}h1,p{transform:translateY(80px)}h1[style],h1{bottom:auto!important}')
            page.evaluate("""() => { const h = document.querySelector('h1'), size = parseFloat(getComputedStyle(h).fontSize);
              h.style.top = (640 - 244 - 28 - size) + 'px'; if (getComputedStyle(h).bottom === 'auto') h.style.bottom = 'auto';
              const a = document.querySelector('.art'); if (a.tagName === 'svg') { a.style.width = '1600px'; a.style.height = '640px'; a.style.overflow = 'visible'; } a.style.translate = '0 80px'; }""")
            page.wait_for_timeout(200)
            # where the mark begins, measured on the picture itself, with the words hidden
            page.add_style_tag(content='.quiet h1,.quiet p,.quiet .by{visibility:hidden}')
            page.evaluate("document.body.classList.add('quiet')")
            seen = np.asarray(Image.open(io.BytesIO(page.screenshot())).convert('RGB')).max(2) > 24
            left = 860 if name in STRETCH else int(np.where(seen.sum(0) > 3)[0][0] / 1.6)
            page.evaluate("document.body.classList.remove('quiet')")
            x, y = STRETCH.get(name) or (GROW.get(name, 1.16),) * 2
            page.evaluate("""([x, y, left]) => { const a = document.querySelector('.art'), b = a.getBoundingClientRect();
              a.style.transformOrigin = `${left - b.left}px ${400 - b.top}px`; a.style.scale = `${x} ${y}`; }""", [x, y, left])
            page.wait_for_timeout(100)
            out = HERE / f'{name}-1280x640.png'
            Image.open(io.BytesIO(page.screenshot())).convert('RGB').resize((1280, 640), Image.LANCZOS).save(out, optimize=True)
            size = out.stat().st_size
            assert size < 1_000_000, f'{out.name} is over 1 MB'
            print(out.name, size // 1024, 'KB')
        browser.close()


if __name__ == '__main__':
    every = sorted(f.name[:-len('-header.html')] for f in (ROOT / 'readme').glob('*-header.html'))
    # Underlight's was drawn on its own, taller, so it is only made when it is asked for
    make(sys.argv[1:] or [n for n in every if n != 'underlight'])
