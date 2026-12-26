/* The swash without WebGL: Leraniode's background worked out one pixel at a time, for a plain 2D canvas,
   a worker, or Node. It draws stills. For movement use swash/swash.js, which runs on the graphics card.
     const px = swash(1600, 900, { a: '#a861f2', b: '#e33bb3', form: 'corners' });   // RGBA bytes
     ctx.putImageData(new ImageData(px, 1600, 900), 0, 0);
   form: 'corners' (a ~ top left, a ~ bottom right), 'level' (the same, along the top and bottom), 'edge' (the left side).
   reach: how far in it comes, 1 is full. time: any number; the folds sit differently at each one. */
export const DUETS = { paragon: ['#a861f2', '#e33bb3'], nocturne: ['#4d85fd', '#a861f2'], current: ['#0c9ac3', '#4d85fd'], tide: ['#1ba09a', '#0c9ac3'], glade: ['#24a65a', '#1ba09a'], moor: ['#b2cc35', '#f6c344'], grove: ['#f6c344', '#eb8842'], kiln: ['#eb8842', '#f04254'], ember: ['#f04254', '#e33bb3'] };
const { sin, cos, exp, sqrt, min, max, floor } = Math, TAU = Math.PI*2;
const mix = (a, b, t) => a + (b - a)*t, step = (a, b, x) => { const t = min(1, max(0, (x - a)/(b - a))); return t*t*(3 - 2*t); };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)/255), N = 4;

/* everything about one corner that doesn't change from pixel to pixel */
function corner(hx, hy, px, A, B, seed, { band, side, reach, time }) {
  const quiet = side > 0, wide = min(1, max(0, hx/hy - .6)), an = quiet ? 1.02 : mix(mix(.78, .56, wide), 0, band);
  const k = quiet ? TAU*.52/(2*hy) : mix(mix(5.6, 4.7, wide), TAU*mix(.9, 1.25, wide)/(2*hx), band), S = [];
  for (let i = 0; i < N; i++) {
    const f = i/(N - 1), ph = seed + .55*sin(time*.21 + seed) + time*mix(.015, .09, band) - f*1.15;
    let amp = mix(.118, .048, band)*(1 + .15*f), base = mix(mix(.50, .20, f), mix(.165, .06, f), band);
    if (quiet) { amp = side*mix(.10, .13, f); base = side*mix(.90, .34, f); } else { base *= reach; amp *= mix(1, reach, .6); }
    S.push({ f, ph, amp, base, tone: A.map((v, c) => mix(v, B[c], quiet ? f : 0)) });
  }
  return { hx, hy, px, seed, quiet, band, side, time, k, ax: cos(an), ay: sin(an), ix: sin(an), iy: -cos(an), S, far: max(...S.map(s => s.base + s.amp*1.25)) + .03 };
}
/* the light at one point: four sheets, each bright along its fold and clear behind it. Adds into out. */
function light(C, x, y, out) {
  const qx = x + C.hx, qy = y - C.hy, v = qx*C.ix + qy*C.iy; if (v > C.far) return;
  let u = qx*C.ax + qy*C.ay, r = 0, g = 0, b = 0, al = 0; const { seed, quiet, k } = C;
  if (!quiet) u += .05*sin(v*5 + C.time*.11 + seed);
  for (const { f, ph, amp, base, tone } of C.S) {
    const X = k*u + ph, in2 = 1.9*X + 2*f + seed, w = sin(X) + .20*sin(in2), dw = (cos(X) + .38*cos(in2))*k*amp, d = (base + amp*w - v)/sqrt(1 + dw*dw);
    let turn = .5 + .5*sin(X*.9 + 1.9*f + seed*1.3 + C.time*.17); turn = turn*turn*(3 - 2*turn); if (quiet) turn = mix(.45, .85, turn);
    const soft = mix(C.px*1.2, .02, turn*turn*.8*f), edge = step(-soft, soft, d); if (edge <= 0) continue;
    const t = max(d, 0), G = t/(mix(.040, .155, turn)*(quiet ? 1.7*C.side : 1 - .5*C.band)), core = exp(-t/mix(.0045, .03, turn))*(1 - turn*.86), bk = (G - 1.5)/.55;
    const L = min(exp(-G*G*.9 - G*.35)*mix(1, .86, f)*mix(1, .80, turn) + exp(-bk*bk)*.13*.8, 1)*edge, keep = 1 + .26*(1 - L), line = core*edge*mix(.85, .5, f);
    const c0 = tone[0]*L, c1 = tone[1]*L, c2 = tone[2]*L, grey = c0*.30 + c1*.59 + c2*.11, a = min(1, max(L, core*edge)), un = 1 - a;
    r = mix(max(mix(grey, c0, keep), 0), mix(tone[0], 1, .42), line) + r*un; g = mix(max(mix(grey, c1, keep), 0), mix(tone[1], 1, .42), line) + g*un; b = mix(max(mix(grey, c2, keep), 0), mix(tone[2], 1, .42), line) + b*un; al = a + al*un;
  }
  out[0] += r; out[1] += g; out[2] += b; out[3] = max(out[3], al);
}
export function swash(w, h, { a = '#a861f2', b = '#e33bb3', form = 'corners', reach = form === 'level' ? .6 : .8, time = 12, page = [2, 2, 2] } = {}) {
  const px = new Uint8ClampedArray(w*h*4), s = min(w, h), hx = w/2/s, hy = h/2/s, A = rgb(a), B = rgb(b), o = { band: form === 'level' ? 1 : 0, side: form === 'edge' ? 1.5*reach/.8 : 0, reach, time };
  const one = corner(hx, hy, 1/s, A, B, 2.4, o), two = o.side ? null : corner(hx, hy, 1/s, B, A, 3.3, o), out = [0, 0, 0, 0];
  for (let j = 0, i = 0; j < h; j++) for (let c = 0; c < w; c++, i += 4) {
    const x = (c + .5 - w/2)/s, y = -(j + .5 - h/2)/s; out[0] = out[1] = out[2] = out[3] = 0;
    light(one, x, y, out); if (two) light(two, -x, -y, out);
    if (out[3] > 0) { let n = .06711056*(c + .5) + .00583715*(h - j - .5); n = 52.9829189*(n - floor(n)); const e = (n - floor(n) - .5)*1.5, un = 1 - out[3]*.62;   // a little noise, so there are no steps in the dark
      px[i] = min(out[0], 1)*255 + e + page[0]*un; px[i + 1] = min(out[1], 1)*255 + e + page[1]*un; px[i + 2] = min(out[2], 1)*255 + e + page[2]*un; }
    else { px[i] = page[0]; px[i + 1] = page[1]; px[i + 2] = page[2]; }
    px[i + 3] = 255;
  }
  return px;
}
