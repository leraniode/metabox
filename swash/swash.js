/* Swash: Leraniode's background. Thin sheets of clear film in a duet, a tilted ~ in two corners.
   One WebGL2 pass. Light sits on the folds; behind them the film is clear, so page text reads through. */
import { HALVES } from './halves.js';
const VERT = '#version 300 es\nin vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';
const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes, uHalf; uniform float uT, uBand, uGrow;
uniform float uSide;           // how far the quiet, one-sided version reaches in (0 = off)
uniform float uSolid; uniform float uReach;          // 1 fills the corners, less keeps clear of a lockup
uniform vec3 uA, uB;
uniform vec4 uMark;            // x, y, size, melt (0 whole, 1 gone)
uniform float uForm; uniform sampler2D uSdf;
float hash(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056, .00583715)))); }
// one corner: thin sheets of clear film, each lit along its fold and clear behind it
vec4 sheets(vec2 p, vec3 tone, vec3 tone2, float seed){
  vec2 q = p - vec2(-uHalf.x, uHalf.y);
  float wide = clamp((uHalf.x/uHalf.y - .6), 0., 1.);
  float an = mix(mix(.78, .56, wide), 0., uBand);
  bool quiet = uSide > 0.;
  if (quiet) an = 1.02;
  vec2 along = vec2(cos(an), sin(an)), into = vec2(sin(an), -cos(an));
  float u = dot(q, along), v = dot(q, into);
  float k = mix(mix(5.6, 4.7, wide), 6.2831*mix(.9, 1.25, wide)/(2.*uHalf.x), uBand);
  if (quiet) k = 6.2831*.52/(2.*uHalf.y);
  vec3 col = vec3(0.); float al = 0.;
  const int N = 4;
  float px = 1./min(uRes.x, uRes.y);
  // the body of water bends slowly, so no two edges run parallel for long
  if (!quiet) u += .05*sin(v*5. + uT*.11 + seed);
  for (int i = 0; i < N; i++) {
    float f = float(i)/float(N - 1);                    // 0 the outer sheet, 1 the one nearest the corner
    float ph = seed + .55*sin(uT*.21 + seed) + uT*mix(.015, .09, uBand) - f*1.15;   // sways, so the ~ holds its shape
    float amp = mix(.118, .048, uBand)*(1. + .15*f);
    float base = mix(mix(.50, .20, f), mix(.165, .06, f), uBand);
    if (quiet) { amp = uSide*mix(.10, .13, f); base = uSide*mix(.90, .34, f); }
    if (!quiet) { base *= uReach; amp *= mix(1., uReach, .6); }
    base = mix(-.35, base, uGrow);
    vec3 tn = mix(tone, tone2, quiet ? f : 0.);
    float x = k*u + ph;
    float w = sin(x) + .20*sin(1.9*x + 2.*f + seed);
    float dw = (cos(x) + .38*cos(1.9*x + 2.*f + seed))*k*amp;
    float d = (base + amp*w - v)/sqrt(1. + dw*dw);
    // each fold turns from edge-on (thin, bright) to face-on (wide, clear) along its length
    float turn = .5 + .5*sin(x*.9 + 1.9*f + seed*1.3 + uT*.17);
    turn = turn*turn*(3. - 2.*turn);
    if (quiet) turn = mix(.45, .85, turn);
    float soft = mix(px*1.2, .02, turn*turn*.8*f + .0);
    float edge = smoothstep(-soft, soft, d);
    float t = max(d, 0.);
    float wd = mix(.040, .155, turn)*(quiet ? 1.7*uSide : 1. - .5*uBand);
    float g = t/wd;
    float lit = exp(-g*g*.9 - g*.35);                                    // light held at the fold, clear behind
    float core = exp(-t/mix(.0045, .03, turn))*(1. - turn*.86);   // the slick line itself
    float back = exp(-pow((g - 1.5)/.55, 2.))*.13;               // light that went through and came back
    float L = min(lit*mix(1., .86, f)*mix(1., .80, turn) + back*.8, 1.)*edge;
    vec3 c = tn*L;
    c = max(mix(vec3(dot(c, vec3(.30, .59, .11))), c, 1. + .26*(1. - L)), 0.);   // dimmed tones keep their saturation
    c = mix(c, mix(tn, vec3(1.), .42), core*edge*mix(.85, .5, f));
    float a = clamp(max(L, core*edge), 0., 1.);          // a full fold covers what is under it, so tones never add up past themselves
    col = c + col*(1. - a);
    al = a + al*(1. - a);
  }
  return vec4(col, al);
}
// the mark: whole
vec4 mark(vec2 p){
  if (uMark.w >= 1. || uForm <= 0.) return vec4(0.);
  float px = 1./min(uRes.x, uRes.y), e = uMark.w, reach = length(uHalf)*.92;
  vec2 dir = normalize(vec2(uHalf.x, -uHalf.y)), nrm = vec2(-dir.y, dir.x), q = p - uMark.xy;
  float l = dot(q, dir), n = dot(q, nrm); vec4 sum = vec4(0.);
  for (int i = 0; i < 2; i++) {
    float sg = i == 0 ? -1. : 1.;
    float l0 = (l - sg*reach*e*e*.8)/(1. + 4.2*e);
    float n0 = (n + sg*.16*e*sin(sg*l*5.2))*(1. + .5*e);
    vec2 m = (l0*dir + n0*nrm)/uMark.z, c = clamp(m, -.74, .74);
    float d = (texture(uSdf, vec2(c.x, -c.y)/1.5 + .5).r + length(m - c))*uMark.z;
    float w = smoothstep(-.035*uMark.z, mix(.035, .46, smoothstep(0., .5, e))*uMark.z, l0*sg);
    float blur = px*.75 + .012*e + (1. - uForm)*.03;
    float cov = smoothstep(blur, -blur, d + (1. - uForm)*.05);
    float film = exp(min(d, 0.)/mix(.05, .012, e))*1.05 + .16;       // solid at first, then lit along its edge like the sheets
    float a = cov*w*mix(1., min(film, 1.), smoothstep(0., .22, e))*(1. - smoothstep(.55, 1., e))*uForm;
    float g = clamp(((m.x + .30)*.64 + (.30 - m.y)*.52)/.68, 0., 1.);
    sum += vec4(mix(uA, uB, g), 1.)*a;
  }
  return sum;
}
void main(){
  float s = min(uRes.x, uRes.y); vec2 p = (gl_FragCoord.xy - .5*uRes)/s;
  vec4 a = sheets(p, uA, uB, 2.4), b = uSide > 0. ? vec4(0.) : sheets(-p, uB, uA, 3.3);
  vec3 c = a.rgb + b.rgb; float al = max(a.a, b.a);
  c = min(c, 1.);
  c += (hash(gl_FragCoord.xy) - .5)/255.*1.5*step(.001, al);   // no banding
  vec4 mk = mark(p); al *= .62; c = mk.rgb + c*(1. - mk.a); al = mk.a + al*(1. - mk.a);
  o = vec4(max(c, 0.), clamp(max(al, max(c.r, max(c.g, c.b))*.62), 0., 1.)); if (uSolid > 0.) o.a = clamp(max(o.a, max(c.r, max(c.g, c.b))), 0., 1.);
}
`;
/* the mark and the corners are one film. Each half of the mark is a corner's whole sheet, crumpled small: every point knows both its place
   in the mark and its place in the corner, and travels from one to the other. Nothing is swapped, so both ends are exact. */
const LEAVE_V = `#version 300 es
in vec2 aP, aQ, aM; in vec2 aK; uniform vec2 uHalf; out vec2 q, m; out float k, rim; void main(){ q = aQ; m = aM; k = aK.x; rim = aK.y; gl_Position = vec4(aP/uHalf, 0., 1.); }`;
const LEAVE_F = `#version 300 es
precision highp float;
out vec4 o; in vec2 q, m; in float k, rim; uniform float uSg, uSolid;
uniform vec2 uRes, uHalf; uniform float uT, uBand, uGrow;
uniform float uSide;           // how far the quiet, one-sided version reaches in (0 = off)
uniform float uReach;          // 1 fills the corners, less keeps clear of a lockup
uniform vec3 uA, uB;
uniform vec4 uMark;            // x, y, size, melt (0 whole, 1 gone)
uniform float uForm; uniform sampler2D uSdf;
float hash(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056, .00583715)))); }
// one corner: thin sheets of clear film, each lit along its fold and clear behind it
float SOFT;
vec4 sheets(vec2 p, vec3 tone, vec3 tone2, float seed){
  vec2 q = p - vec2(-uHalf.x, uHalf.y);
  float wide = clamp((uHalf.x/uHalf.y - .6), 0., 1.);
  float an = mix(mix(.78, .56, wide), 0., uBand);
  bool quiet = uSide > 0.;
  if (quiet) an = 1.02;
  vec2 along = vec2(cos(an), sin(an)), into = vec2(sin(an), -cos(an));
  float u = dot(q, along), v = dot(q, into);
  float k = mix(mix(5.6, 4.7, wide), 6.2831*mix(.9, 1.25, wide)/(2.*uHalf.x), uBand);
  if (quiet) k = 6.2831*.52/(2.*uHalf.y);
  vec3 col = vec3(0.); float al = 0.;
  const int N = 4;
  float px = SOFT;
  // the body of water bends slowly, so no two edges run parallel for long
  if (!quiet) u += .05*sin(v*5. + uT*.11 + seed);
  for (int i = 0; i < N; i++) {
    float f = float(i)/float(N - 1);                    // 0 the outer sheet, 1 the one nearest the corner
    float ph = seed + .55*sin(uT*.21 + seed) + uT*mix(.015, .09, uBand) - f*1.15;   // sways, so the ~ holds its shape
    float amp = mix(.118, .048, uBand)*(1. + .15*f);
    float base = mix(mix(.50, .20, f), mix(.165, .06, f), uBand);
    if (quiet) { amp = uSide*mix(.10, .13, f); base = uSide*mix(.90, .34, f); }
    if (!quiet) { base *= uReach; amp *= mix(1., uReach, .6); }
    base = mix(-.35, base, uGrow);
    vec3 tn = mix(tone, tone2, quiet ? f : 0.);
    float x = k*u + ph;
    float w = sin(x) + .20*sin(1.9*x + 2.*f + seed);
    float dw = (cos(x) + .38*cos(1.9*x + 2.*f + seed))*k*amp;
    float d = (base + amp*w - v)/sqrt(1. + dw*dw);
    // each fold turns from edge-on (thin, bright) to face-on (wide, clear) along its length
    float turn = .5 + .5*sin(x*.9 + 1.9*f + seed*1.3 + uT*.17);
    turn = turn*turn*(3. - 2.*turn);
    if (quiet) turn = mix(.45, .85, turn);
    float soft = max(px*1.2, .02*turn*turn*.8*f);
    float edge = smoothstep(-soft, soft, d);
    float t = max(d, 0.);
    float wd = mix(.040, .155, turn)*(quiet ? 1.7*uSide : 1. - .5*uBand);
    float g = t/wd;
    float lit = exp(-g*g*.9 - g*.35);                                    // light held at the fold, clear behind
    float core = exp(-t/mix(.0045, .03, turn))*(1. - turn*.86);   // the slick line itself
    float back = exp(-pow((g - 1.5)/.55, 2.))*.13;               // light that went through and came back
    float L = min(lit*mix(1., .86, f)*mix(1., .80, turn) + back*.8, 1.)*edge;
    vec3 c = tn*L;
    c = max(mix(vec3(dot(c, vec3(.30, .59, .11))), c, 1. + .26*(1. - L)), 0.);   // dimmed tones keep their saturation
    c = mix(c, mix(tn, vec3(1.), .42), core*edge*mix(.85, .5, f));
    float a = clamp(max(L, core*edge), 0., 1.);          // a full fold covers what is under it, so tones never add up past themselves
    col = c + col*(1. - a);
    al = a + al*(1. - a);
  }
  return vec4(col, al);
}
void main(){
  SOFT = max(1./min(uRes.x, uRes.y), .7*length(vec2(length(dFdx(q)), length(dFdy(q)))));
  vec4 c = uSg < 0. ? sheets(q, uA, uB, 2.4) : sheets(q, uB, uA, 3.3);
  vec3 flat1 = mix(mix(uA, uB, clamp(((m.x + .30)*.64 + (m.y + .30)*.52)/.68, 0., 1.)), uSg < 0. ? uA : uB, smoothstep(.0, .5, k));
  float f = 1. - smoothstep(.08, .62, k), cov = rim > .9999 ? 1. : smoothstep(0., max(1.25*fwidth(rim), 1e-4), rim);
  float al = clamp(max(c.a*.62, max(c.r, max(c.g, c.b))*.62), 0., 1.); al = uSolid > 0. ? clamp(max(c.a, max(c.r, max(c.g, c.b))), 0., 1.) : mix(c.a, al, smoothstep(.7, 1., k));
  vec3 rgb = mix(c.rgb, flat1, f); al = mix(al, 1., f); rgb += (hash(gl_FragCoord.xy) - .5)/255.*1.5*step(.001, al); o = vec4(max(rgb, 0.), al)*cov; }
`;
const lerp = (a, b, t) => a + (b - a)*t;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/* the brand curve, cubic-bezier(0.2, 0.8, 0.2, 1), solved */
function curve(x) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  let lo = 0, hi = 1, t = x;
  for (let i = 0; i < 18; i++) { const u = 1 - t, X = 3*u*u*t*.2 + 3*u*t*t*.2 + t*t*t; X < x ? lo = t : hi = t; t = (lo + hi)/2; }
  const u = 1 - t; return 3*u*u*t*.8 + 3*u*t*t + t*t*t;
}

const five = x => { x = clamp(x); return x*x*x*(x*(x*6 - 15) + 10); };
const ease = x => x*x*(3 - 2*x);

/* signed distance to the mark's outline, so it stays sharp at any size */
function outline(pts, N = 256, span = 1.5) {
  const out = new Float32Array(N*N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = ((i + .5)/N - .5)*span, y = ((j + .5)/N - .5)*span; let best = 1e9, inside = false;
    for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
      const [x1, y1] = pts[a], [x2, y2] = pts[b], dx = x2 - x1, dy = y2 - y1;
      const h = clamp(((x - x1)*dx + (y - y1)*dy)/(dx*dx + dy*dy || 1e-9)), qx = x - x1 - dx*h, qy = y - y1 - dy*h;
      best = Math.min(best, qx*qx + qy*qy);
      if ((y1 > y) !== (y2 > y) && x < (x2 - x1)*(y - y1)/(y2 - y1) + x1) inside = !inside;
    }
    out[j*N + i] = Math.sqrt(best)*(inside ? -1 : 1);
  }
  return { N, out };
}

export class Swash {
  constructor(canvas, markPoints) {
    const gl = this.gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: true });
    if (!gl) throw new Error('WebGL2 is not available');
    this.c = canvas; const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
    this.u = n => gl.getUniformLocation(p, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const f = outline(markPoints); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, f.N, f.N, 0, gl.RED, gl.FLOAT, f.out);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.p = p; this.leave = this.halves(gl);
    this.scale = Math.min(devicePixelRatio || 1, 1.5); this.loc = {};
    for (const n of ['uRes', 'uHalf', 'uT', 'uBand', 'uGrow', 'uSide', 'uReach', 'uA', 'uB', 'uMark', 'uForm', 'uSolid']) this.loc[n] = this.u(n);
  }
  halves(gl) {
    const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, LEAVE_V], [gl.FRAGMENT_SHADER, LEAVE_F]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = Object.fromEntries(['uRes', 'uHalf', 'uT', 'uBand', 'uGrow', 'uSide', 'uReach', 'uA', 'uB', 'uSg', 'uSolid'].map(n => [n, gl.getUniformLocation(p, n)]));
    this.plain = gl.createVertexArray(); const at = gl.getAttribLocation(this.p, 'a'), quad = gl.getParameter(gl.ARRAY_BUFFER_BINDING); gl.bindVertexArray(this.plain); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const parts = HALVES.map(H => { const n = H.p.length/2, v = new Float32Array(n*8), vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      for (const [name, k, o] of [['aP', 2, 0], ['aQ', 2, 8], ['aM', 2, 16], ['aK', 2, 24]]) { const a = gl.getAttribLocation(p, name); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, k, gl.FLOAT, false, 32, o); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(H.t), gl.STATIC_DRAW); return { H, n, v, vao, b }; });
    gl.bindVertexArray(this.plain); return { p, u, parts }; }
  /* the outermost sheet's edge in one corner, the same sum the shader does: u runs along it, the answer is how deep it lies */
  edge(u, hx, hy, seed, t, band, reach) { const wide = clamp(hx/hy - .6), k = lerp(lerp(5.6, 4.7, wide), 6.2831*lerp(.9, 1.25, wide)/(2*hx), band), amp = lerp(.118, .048, band)*lerp(1, reach, .6), base = lerp(.5, .165, band)*reach, ph = seed + .55*Math.sin(t*.21 + seed) + t*lerp(.015, .09, band);
    let v = base; for (let i = 0; i < 12; i++) { const x = k*(u + .05*Math.sin(v*5 + t*.11 + seed)) + ph; v = base + amp*(Math.sin(x) + .20*Math.sin(1.9*x + seed)); } return v; }
  melting({ solid, melt, band, time, a, b, mark, reach, w, h, hx, hy }) {
    const { gl } = this, { p, u, parts } = this.leave, B = ease(band), wide = clamp(hx/hy - .6), an = lerp(lerp(.78, .56, wide), 0, B), C = Math.cos(an), S = Math.sin(an), far = Math.hypot(hx, hy), dx = hx/far, dy = -hy/far;
    gl.useProgram(p); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform2f(u.uRes, w, h); gl.uniform2f(u.uHalf, hx, hy); gl.uniform1f(u.uT, time); gl.uniform1f(u.uBand, B); gl.uniform1f(u.uGrow, 1); gl.uniform1f(u.uSolid, solid ? 1 : 0); gl.uniform1f(u.uSide, 0); gl.uniform1f(u.uReach, reach); gl.uniform3f(u.uA, ...a); gl.uniform3f(u.uB, ...b);
    parts.forEach(({ H, n, v, vao, b: buf }, j) => { const sg = j ? 1 : -1, seed = j ? 3.3 : 2.4;
      // the stretch of the edge that crosses the screen, and a little more
      let u0 = 9, u1 = -9; for (let i = 0; i <= 160; i++) { const U = -1.5 + i*(2*hx + 3)/160, V = this.edge(U, hx, hy, seed, time, B, reach), X = -hx + U*C + V*S, Y = hy + U*S - V*C; if (X > -hx - .06 && X < hx + .06 && Y < hy + .06 && Y > -hy - .06) { u0 = Math.min(u0, U); u1 = Math.max(u1, U); } } u0 -= .14; u1 += .14;
      const E = Array.from({ length: 65 }, (_, i) => this.edge(lerp(u0, u1, i/64), hx, hy, seed, time, B, reach) + .004);
      for (let i = 0; i < n; i++) { const mx = H.p[2*i]/1e4, my = -H.p[2*i + 1]/1e4, s = H.s[2*i]/1e3, z = H.s[2*i + 1]/1e3, e = Math.min(63.999, s*64), i0 = Math.floor(e), V = lerp(lerp(E[i0], E[i0 + 1], e - i0), -.10, z), U = lerp(u0, u1, s), qx = -hx + U*C + V*S, qy = hy + U*S - V*C;
        // the end nearest its corner leaves first and the cut edge last
        const x0 = mark.x + mx*mark.size, y0 = mark.y + my*mark.size, tip = (2*s - 1)**2, ahead = clamp(.42 + sg*(mx*dx + my*dy)*.85 + .30*tip*tip), k = five(melt*1.42 - (1 - ahead)*.42), x1 = -sg*qx, y1 = -sg*qy, o = i*8;
        v[o] = lerp(x0, x1, k); v[o + 1] = lerp(y0, y1, k); v[o + 2] = qx; v[o + 3] = qy; v[o + 4] = mx; v[o + 5] = -my; v[o + 6] = k; v[o + 7] = i < H.n ? 0 : 1; }
      gl.uniform1f(u.uSg, sg); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW); gl.drawElements(gl.TRIANGLES, H.t.length, gl.UNSIGNED_SHORT, 0); });
    gl.disable(gl.BLEND); gl.bindVertexArray(this.plain); gl.useProgram(this.p); }
  /* side: the quiet version for strips and wordmarks. One set of sheets on the left edge, both tones, no scroll.
     melt: 0 the mark, 1 the corners. band: 0 corners, 1 top and bottom. form: the mark appearing. */
  draw({ solid = false, melt = 1, band = 0, form = 0, time = 0, a, b, mark = { x: 0, y: 0, size: .4 }, side = 0, reach = 1, width = innerWidth, height = innerHeight }) {
    const { gl, loc: u, c } = this, W = width, H = height, S = Math.min(W, H);
    const w = Math.round(W*this.scale), h = Math.round(H*this.scale); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    gl.viewport(0, 0, w, h);
    if (melt > 0 && melt < 1 && form >= 1 && !side) return this.melting({ solid, melt, band, time, a, b, mark, reach, w, h, hx: W/2/S, hy: H/2/S });
    gl.uniform2f(u.uRes, w, h); gl.uniform2f(u.uHalf, W/2/S, H/2/S); gl.uniform1f(u.uT, time);
    gl.uniform1f(u.uBand, ease(band)); gl.uniform1f(u.uSide, side); gl.uniform1f(u.uReach, reach); gl.uniform1f(u.uGrow, melt >= 1 || side ? 1 : 0);
    gl.uniform3f(u.uA, ...a); gl.uniform3f(u.uB, ...b);
    gl.uniform4f(u.uMark, mark.x, mark.y, mark.size, melt >= 1 ? 1 : 0); gl.uniform1f(u.uForm, form); gl.uniform1f(u.uSolid, solid ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
