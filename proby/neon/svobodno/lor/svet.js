// Свет пробы «Вспышка»: пыль взрыва, огни мира, тёмный шар с рассветом, планеты конца боя. Два прохода WebGL, правил здесь нет.
import { rnd } from '../nebo_igroka.js';
const SH = `float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float s3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return s3(p)*.5+s3(p*2.1+3.)*.27+s3(p*4.3+7.)*.15+s3(p*8.7)*.08;}`;
const PV = `attribute vec4 a;attribute vec4 b;uniform vec2 ek;uniform vec4 c;uniform vec4 v;uniform float szh,dp,mal;varying vec3 K;varying float Y;
void main(){float e=1.-pow(1.-clamp(v.x*1.25-b.w*.25,0.,1.),2.6),w=c.w+(1.-e)*(2.2+b.w*2.);vec2 u=a.xy*e+vec2(cos(b.w*40.),sin(b.w*40.))*sin(3.14*e)*.42*fract(b.w*91.);u=vec2(u.x*cos(w)-u.y*sin(w),(u.x*sin(w)+u.y*cos(w))*szh);
vec2 p=c.xy+u*c.z;gl_Position=vec4(p.x/ek.x*2.-1.,1.-p.y/ek.y*2.,0.,1.);float vz=exp(-max(0.,v.y-a.z)*5.)*step(a.z,v.y),l=step(a.z,v.y);gl_PointSize=(b.x*(1.+vz*1.5)+(1.-e)*1.6)*dp;
Y=v.z*(.16+.5*l*mal+1.4*vz+(1.-e)*1.1)*step(.001,v.x);K=mix(vec3(.55,.5,1.),vec3(b.y,b.z,1.),l);K=mix(K,vec3(1.,.9,.8),(1.-e)*.7);}`;
const PF = `precision mediump float;varying vec3 K;varying float Y;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);gl_FragColor=vec4(K*exp(-r*4.)*Y,0.);}`;
const OV = `attribute vec3 n;attribute vec4 a;uniform vec2 ek;uniform vec3 c;uniform vec4 v;uniform float sp,dp,hs;varying vec3 K;varying float Y,M;
void main(){vec3 m=vec3(n.x*cos(sp)+n.z*sin(sp),n.y,n.z*cos(sp)-n.x*sin(sp));vec2 p=c.xy+vec2(m.x,-m.y)*c.z;gl_Position=vec4(p.x/ek.x*2.-1.,1.-p.y/ek.y*2.,0.,1.);
float vo=(v.x-a.x)*hs,l=step(0.,vo),f=l*exp(-max(vo,0.)*7.),g=step(1.5,a.z),mm=c.z/132.;M=g;gl_PointSize=max(1.,a.y*mm*(1.+f*mix(1.3,.7,g)+v.w*.8))*dp;
K=mod(a.z,2.)<.5?mix(vec3(.05,.55,1.),vec3(1.,.74,.38),step(.7,a.w)*(1.-g)):vec3(1.,.13,.42);K=mix(K,vec3(1.),f*.6+v.w*.5);
Y=l*smoothstep(-.02,.3,m.z)*mix(.16+.5*a.w*a.w,.11,g)*(mod(a.z,2.)<.5?1.:mix(1.,.32,step(1.01,v.x)))*(1.+f*mix(3.,2.2,g)+v.w*2.6)*(1.-.72*v.z)*min(1.,mm*1.6);}`;
const OF = `precision mediump float;varying vec3 K;varying float Y,M;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q),z=mix(exp(-r*r*3.4)*step(r,1.),pow(max(0.,1.-r),2.4),M);gl_FragColor=vec4(K*z*Y,0.);}`;
const TV = `attribute vec2 k;uniform vec2 ek;uniform vec4 c;varying vec2 p;void main(){p=k*c.w;vec2 q=c.xy+vec2(p.x,-p.y)*c.z;gl_Position=vec4(q.x/ek.x*2.-1.,1.-q.y/ek.y*2.,0.,1.);}`;
const SF = `precision highp float;varying vec2 p;uniform vec4 s;uniform vec4 v;uniform vec3 cv;uniform float sp;${SH}
void main(){float r=length(p),kr=smoothstep(1.,.985,r);vec3 n=vec3(p,sqrt(max(0.,1.-r*r))),w=vec3(n.x*cos(sp)-n.z*sin(sp),n.y,n.z*cos(sp)+n.x*sin(sp));float f=fb(w*2.6+s.w),g=fb(w*5.+f*2.+s.w);
float d=dot(n,s.xyz),dn=smoothstep(-.02,.42,d+(f-.5)*.12);vec3 m=(vec3(.012,.016,.045)+(cv*.10+vec3(.0,.02,.05))*f*f*(.3+g*1.4))*(.35+n.z)+cv*.07*pow(1.-n.z,3.);
m+=mix(cv*.55,vec3(1.,.93,.84),.35)*(.25+g*1.1)*dn*v.x*1.15;float kn=pow(1.-n.z,2.6),so=smoothstep(-.55,.75,dot(normalize(p+1e-4),normalize(s.xy)));
m+=mix(cv,vec3(.75,.93,1.),.6)*kn*so*v.x*1.5;m+=vec3(.8,.95,1.)*v.y*(.2+.8*kn);float a=max(0.,r-1.);vec3 o=mix(cv,vec3(.6,.88,1.),.6)*(exp(-a*13.)*.9+exp(-a*42.)*1.1)*pow(so,2.)*v.x+cv*exp(-a*16.)*.16+vec3(.8,.95,1.)*exp(-a*7.)*v.y;
gl_FragColor=vec4((m*kr+o*(1.-kr)*smoothstep(1.7,1.3,r))*v.z,kr*v.z);}`;
const QF = `precision highp float;varying vec2 p;uniform vec4 v;uniform float vl,yd;${SH}
void main(){float q=atan(p.y,p.x),r=length(p)/(1.+.02*sin(q*3.+v.y+v.x)+.015*sin(q*5.-v.x*1.4+v.y));vec3 c=vl<.5?vec3(.55,.52,.72):vl<1.5?vec3(.1,.89,1.):vec3(1.,.24,.5);
float t=smoothstep(1.,.96,r),f=fb(vec3(p*1.6,v.y)),a=max(0.,r-1.);vec3 m=c*(.1+.55*f*f+.9*pow(min(r,1.),7.))+mix(c,vec3(1.),.7)*smoothstep(.88,.97,r)*.7;m=mix(m,vec3(1.),v.w);vec3 o=c*exp(-a*5.)*.45+yd*c*exp(-pow((r-1.3)*22.,2.))*.8+vec3(1.)*v.w*exp(-a*3.);o*=smoothstep(2.2,1.6,r);gl_FragColor=vec4((m*t+o*(1.-t))*v.z,t*v.z);}`;
const LAT = (x, y, K) => { const a = x / 90 * K.dolgota, b = y / 155 * K.shirota; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; };
// Шум гребней: крупинки сползают к ним, и россыпь сама складывается в живые прожилки. Прямых линий нет.
const hh = (i, j, s) => { const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const sh = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (hh(i, j, s) * (1 - f) + hh(i + 1, j, s) * f) * (1 - g) + (hh(i, j + 1, s) * (1 - f) + hh(i + 1, j + 1, s) * f) * g; };
const greben = (x, y, s, f) => 1 - Math.abs(2 * (sh(x * f, y * f, s) * 0.68 + sh(x * f * 2.6, y * f * 2.6, s + 3) * 0.32) - 1);
export function krupinki(b, nom, K) {
  const r = rnd(nom * 131 + 7), g = () => (r() + r() + r() + r() - 2), o = [], T = b.T;
  const kinut = (x, y, t, raz, kto) => { const nit = r() < K.nit, f = K.setka[Math.floor(r() * K.setka.length)], sh_ = nit ? K.privyaz : Math.floor(r() * 3); for (let k = 0; k < sh_; k++) { const e = 0.8, c = greben(x, y, nom, f), dx = greben(x + e, y, nom, f) - c, dy = greben(x, y + e, nom, f) - c, l = Math.hypot(dx, dy) + 1e-6; x += dx / l * Math.min(1.6, (1 - c) * 9); y += dy / l * Math.min(1.6, (1 - c) * 9); } const s = r(); o.push(...LAT(x + g() * 0.45, y + g() * 0.45, K), t / T, nit ? raz * (0.55 + 0.95 * s * s * s * s) : raz * 0.42, kto, nit ? s : s * 0.6); };
  for (let i = 0; i < b.h.length; i += 7) { const [t, kto, x1, y1, x2, y2, n] = b.h.slice(i, i + 7), m = Math.round(Math.min(K.krupinok[1], K.krupinok[0] + n * 0.8)), d = K.polet_s * 10; for (let j = 0; j < m; j++) { const s = r() < K.sled ? r() : 1 - 0.22 * r() * r(), q = 10 * (K.razbros + 0.55 * (s > 0.75 ? 1 : 0.4)); kinut(x1 + (x2 - x1) * s + g() * q, y1 + (y2 - y1) * s + g() * q, t + d * s, s > 0.78 ? 3 : 2.1, kto - 1); } }
  for (let i = 0; i < b.z.length; i += 5) { const [t, kto, x, y, yd] = b.z.slice(i, i + 5); for (let j = 0; j < (yd ? K.yadro : K.zahvat); j++) { const a = r() * 6.283, l = Math.sqrt(-Math.log(1 - r() * 0.97)) * (yd ? 9 : 5); kinut(x + Math.cos(a) * l, y + Math.sin(a) * l, Math.min(T, t + l * 0.12), yd ? 4 : 3.6, kto - 1); } o.push(...LAT(x, y, K), t / T, yd ? 150 : 78, kto + 1, 1); }
  return new Float32Array(o);
}
export function sozdatGL(cv, K) {
  const g = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }), E = {}, buf = () => g.createBuffer(); let W, H, D, np = 0, nk = 0, boj = null, seed = 0, sol = [0.6, 0.6];
  const prog = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(q)); g.attachShader(p, q); } g.linkProgram(p); const u = {}; return { p, u: n => u[n] ??= g.getUniformLocation(p, n), a: n => g.getAttribLocation(p, n) }; };
  const P = prog(PV, PF), O = prog(OV, OF), T = prog(TV, SF), Q = prog(TV, QF), bp = buf(), bk = buf(), bq = buf(); g.bindBuffer(g.ARRAY_BUFFER, bq); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  const vzyat = (p, b, shag, ...at) => { g.useProgram(p.p); for (let i = 0; i < 4; i++) g.disableVertexAttribArray(i); g.bindBuffer(g.ARRAY_BUFFER, b); let s = 0; for (const [n, k] of at) { const l = p.a(n); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, k, g.FLOAT, false, shag * 4, s * 4); s += k; } g.uniform2f(p.u('ek'), W, H); };
  E.razmer = (w, h, d) => { W = w; H = h; D = d; cv.width = w * d; cv.height = h * d; g.viewport(0, 0, cv.width, cv.height); };
  // Пыль взрыва: у каждого боя своя горсть, загорается вместе с ним.
  E.pyl = (B, mesto) => { const o = [], C = [[0.62, 0.7], [1, 0.75], [0.5, 1], [1, 0.9], [1, 0.6]]; B.forEach((b, i) => { const r = rnd(i * 57 + 3), [u, v] = mesto(i), l = Math.hypot(u, v), a = Math.atan2(v, u), c = C[Math.floor(i / 16)], n = () => r() + r() + r() - 1.5; for (let j = 0; j < K.pyl; j++) { const L = l + n() * 0.1, A = a + n() * 0.17 - (L - l) * 1.6, m = r(); o.push(Math.cos(A) * L, Math.sin(A) * L, b.g1, 0, 1.5 + 2.6 * m ** 6, c[0], c[1], r()); } }); np = o.length / 8; g.bindBuffer(g.ARRAY_BUFFER, bp); g.bufferData(g.ARRAY_BUFFER, new Float32Array(o), g.STATIC_DRAW); };
  E.mir = (o, b) => { nk = o.length / 7; boj = b; seed = (b.t / 1000) % 97; g.bindBuffer(g.ARRAY_BUFFER, bk); g.bufferData(g.ARRAY_BUFFER, o, g.DYNAMIC_DRAW); for (let i = b.h.length - 7; i >= 0; i -= 7) if (b.h[i + 1] === 1) { const x = b.h[i + 2] - b.h[i + 4], y = b.h[i + 3] - b.h[i + 5], l = Math.hypot(x, y) || 1; sol = [x / l, y / l]; break; } };
  E.ris = o => { g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); if (o.vz <= 0 || o.vid < 0.01) return; vzyat(P, bp, 8, ['a', 4], ['b', 4]); g.uniform4f(P.u('c'), o.px, o.py, o.mas, o.pov); g.uniform4f(P.u('v'), o.vz, o.gt, o.vid, 0); g.uniform1f(P.u('szh'), K.szh); g.uniform1f(P.u('dp'), D); g.uniform1f(P.u('mal'), o.mal); g.drawArrays(g.POINTS, 0, np); };
  E.risMir = o => {
    const c = parseInt(o.cv.slice(1), 16), k = o.r / K.R; vzyat(T, bq, 2, ['k', 2]); if (o.shar > 0) { const th = 3.05 - 1.02 * (1 - (1 - o.ras) ** 3); g.uniform4f(T.u('c'), o.x, o.y, o.r, 1.7); g.uniform4f(T.u('s'), sol[0] * Math.sin(th), sol[1] * Math.sin(th), Math.cos(th), seed); g.uniform4f(T.u('v'), Math.min(1, o.ras * 5), o.vsp, o.shar, 0); g.uniform3f(T.u('cv'), (c >> 16) / 255, (c >> 8 & 255) / 255, (c & 255) / 255); g.uniform1f(T.u('sp'), o.spin); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
    const pl = o.pole * (1 - Math.min(1, Math.max(0, o.hod * 6 + (o.ras > 0 ? 1 : 0)))); if (pl > 0.01) { vzyat(Q, bq, 2, ['k', 2]); const q = boj.q; for (let i = 0; i < q.length; i += 4) { const n = LAT(q[i], q[i + 1], K), s = o.shar, yd = q[i + 3], x = o.x + (q[i] / 10 * o.kletka * (1 - s) + n[0] * o.r * s), y = o.y - (q[i + 1] / 10 * o.kletka * (1 - s) + n[1] * o.r * s), R = (yd ? 0.92 : 0.7) * o.kletka * (1 - s) + (yd ? 8 : 5) * s, vz = yd && q[i + 1] > 0 ? 1 : 0; g.uniform4f(Q.u('c'), x, y, R, 2.2); g.uniform4f(Q.u('v'), o.t, i * 1.7, pl, Math.min(1, o.udar * (vz ? 1 : 0.25))); g.uniform1f(Q.u('vl'), q[i + 2]); g.uniform1f(Q.u('yd'), yd); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); } }
    if (o.hod > 0 && nk) { vzyat(O, bk, 7, ['n', 3], ['a', 4]); g.uniform3f(O.u('c'), o.x, o.y, o.r); g.uniform4f(O.u('v'), o.hod + (o.hod >= 1 ? 1 : 0), 0, o.tish, o.vsp); g.uniform1f(O.u('sp'), o.spin); g.uniform1f(O.u('dp'), D); g.uniform1f(O.u('hs'), K.hod_s); g.drawArrays(g.POINTS, 0, nk); }
  };
  return E;
}
