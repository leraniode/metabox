/* Swash: Leraniode's background. Thin sheets of clear film in a duet, a tilted ~ in two corners.
   One WebGL2 pass. Light sits on the folds; behind them the film is clear, so page text reads through. */
const VERT = '#version 300 es\nin vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';
const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes, uHalf; uniform float uT, uBand, uGrow;
uniform float uSide;           // how far the quiet, one-sided version reaches in (0 = off)
uniform float uReach;          // 1 fills the corners, less keeps clear of a lockup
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
// the mark: whole, then drawn out into two streams that thin away toward the corners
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
    float g = smoothstep(-.40, .40, dot(m, normalize(vec2(1., -.62))));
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
  o = vec4(max(c, 0.), clamp(max(al, max(c.r, max(c.g, c.b))*.62), 0., 1.));
}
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
    this.scale = Math.min(devicePixelRatio || 1, 1.5); this.loc = {};
    for (const n of ['uRes', 'uHalf', 'uT', 'uBand', 'uGrow', 'uSide', 'uReach', 'uA', 'uB', 'uMark', 'uForm']) this.loc[n] = this.u(n);
  }
  /* side: the quiet version for strips and wordmarks. One set of sheets on the left edge, both tones, no scroll.
     melt: 0 the mark, 1 the corners. band: 0 corners, 1 top and bottom. form: the mark appearing. */
  draw({ melt = 1, band = 0, form = 0, time = 0, a, b, mark = { x: 0, y: 0, size: .4 }, side = 0, reach = 1, width = innerWidth, height = innerHeight }) {
    const { gl, loc: u, c } = this, W = width, H = height, S = Math.min(W, H);
    const w = Math.round(W*this.scale), h = Math.round(H*this.scale); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    gl.viewport(0, 0, w, h); gl.uniform2f(u.uRes, w, h); gl.uniform2f(u.uHalf, W/2/S, H/2/S); gl.uniform1f(u.uT, time);
    gl.uniform1f(u.uBand, ease(band)); gl.uniform1f(u.uSide, side); gl.uniform1f(u.uReach, reach); gl.uniform1f(u.uGrow, curve(clamp((melt - .22)/.78)));
    gl.uniform3f(u.uA, ...a); gl.uniform3f(u.uB, ...b);
    gl.uniform4f(u.uMark, mark.x, mark.y, mark.size, ease(clamp(melt/.72))); gl.uniform1f(u.uForm, form);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
