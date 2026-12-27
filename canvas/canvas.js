/* Leraniode's canvas: the swash carried across the whole surface, so the film itself is the page.
   end: how much of the surface it covers, 1 is all; below that it stops at a fold and the rest is black. turn: the slope of the folds. scale: bigger folds.
   const c = new Canvas(element);  c.draw({ a:[r,g,b], b:[r,g,b], light: 1, time: 0, width, height })
   light: 1 is full, about .3 is quiet enough to read on. ring: the same film around the rim of a circle. */
const VERT = '#version 300 es\nin vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';
const FRAG = `#version 300 es
precision highp float; out vec4 o;
uniform vec2 uRes; uniform float uT, uLight, uRing, uScale, uTurn, uEnd; uniform vec3 uA, uB;
float hash(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056, .00583715)))); }
// one sheet: lit along its fold, clear behind it, and it covers what lies under it
vec3 film(vec3 col, vec3 tn, float d, float turn, float wide, float px, float light){
  float edge = smoothstep(-px*1.3, px*1.3, d), t = max(d, 0.), g = t/(mix(.045, .17, turn)*wide);
  float lit = exp(-g*g*.9 - g*.35), core = exp(-t/mix(.0040, .026, turn))*(1. - turn*.86), back = exp(-pow((g - 1.5)/.55, 2.))*.13;
  float L = min(lit*mix(1., .82, turn) + back*.8, 1.)*edge*light;
  core *= mix(.62, 1., light);
  vec3 c = tn*L; c = max(mix(vec3(dot(c, vec3(.30, .59, .11))), c, 1. + .26*(1. - L)), 0.); c = mix(c, mix(tn, vec3(1.), .42*light), core*edge*mix(.85, .7, light));
  return c + col*(1. - max(max(L, core*edge), edge*mix(.86, .55, light)));
}
void main(){
  float s = min(uRes.x, uRes.y), px = 1./s; vec2 p = (gl_FragCoord.xy - .5*uRes)/s, h = .5*uRes/s; vec3 col = vec3(0.);
  if (uRing > 0.) {
    float r = length(p), th = atan(p.y, p.x), v = .5 - r;
    float side = .5 + .5*cos(2.*(th + .7854)), thick = mix(.05, 1., side*side*(3. - 2.*side)*.55 + side*.45);   // two crescents: top left and bottom right
    vec3 tn = mix(uA, uB, smoothstep(-.30, .30, dot(p, normalize(vec2(1., -1.)))));
    for (int i = 0; i < 4; i++) { float f = float(i)/3., sw = th + .22*f + uT*.05;
      float w = sin(2.*sw + 2.1 - f*1.5) + .5*sin(4.*sw + 1.3*f + .6), base = uRing*thick*mix(1., .26, f) + .010, amp = uRing*thick*mix(.20, .12, f);
      float turn = .5 + .5*sin(4.*th + 1.7*f + 1.1); turn = turn*turn*(3. - 2.*turn);
      col = film(col, tn, base + amp*w - v, mix(.15, .8, turn), .66, px, 1.); }
    col *= smoothstep(-px, px, v);
  } else {
    p /= uScale; h /= uScale; px /= uScale;
    float an = uTurn; vec2 al = vec2(cos(an), sin(an)), in2 = vec2(sin(an), -cos(an)), q = p - vec2(-h.x, h.y);
    float u = dot(q, al), v = dot(q, in2), far = 2.*(h.x*abs(in2.x) + h.y*abs(in2.y));
    // the cloth is pulled: folds gather in places and open in others
    v += .10*sin(u*1.7 + 1.3 + uT*.05) + .055*sin(u*3.1 - v*1.6 + uT*.07); u += .07*sin(v*4. + uT*.08);
    far *= uEnd*1.06;
    // the sheets keep their distance from the outer edge, whatever the size, so nothing shifts while the view zooms or draws back; new ones fade in at the corner
    for (float i = 0.; i < 44.; i++) { float at = far - i*.115; if (at <= 0.) break; float f = at/max(far, .001), k = i*1.7, here = smoothstep(0., .115, at);
      float base = at + .035*sin(k*2.3), ph = 2.4 + i*.42 + uT*.06, x = 4.3*u + ph, w = sin(x) + .22*sin(1.9*x + k);
      float amp = .060 + .022*sin(k*1.1), dw = (cos(x) + .42*cos(1.9*x + k))*4.3*amp, d = (base + amp*w - v)/sqrt(1. + dw*dw);
      float turn = .5 + .5*sin(x*.8 + k + uT*.11); turn = turn*turn*(3. - 2.*turn);
      vec3 tn = mix(uA, uB, smoothstep(.12, .88, f));
      col = mix(col, film(col, tn, d, mix(.15, .95, turn), .95, px, uLight), here); }
  }
  col += vec3(2./255.); col += (hash(gl_FragCoord.xy) - .5)/255.*1.5; o = vec4(clamp(col, 0., 1.), 1.);
}`;
export class Canvas {
  constructor(c) {
    const gl = this.gl = c.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, powerPreference: 'low-power' }); if (!gl) throw new Error('WebGL2 is not available'); this.c = c; const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    this.u = Object.fromEntries(['uRes', 'uT', 'uLight', 'uRing', 'uScale', 'uTurn', 'uEnd', 'uA', 'uB'].map(n => [n, gl.getUniformLocation(p, n)]));
  }
  draw({ a, b, light = 1, time = 0, ring = 0, scale = 1, turn = .62, end = 1, width, height }) {
    const { gl, u, c } = this; if (c.width !== width || c.height !== height) { c.width = width; c.height = height; } gl.viewport(0, 0, width, height);
    gl.uniform2f(u.uRes, width, height); gl.uniform1f(u.uT, time); gl.uniform1f(u.uLight, light); gl.uniform1f(u.uRing, ring); gl.uniform1f(u.uScale, scale); gl.uniform1f(u.uTurn, turn); gl.uniform1f(u.uEnd, end); gl.uniform3f(u.uA, ...a); gl.uniform3f(u.uB, ...b); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
