// kletka.js — объёмная живая клетка. Один прозрачный холст на экран, клеток сколько угодно.
// const K = await sozdat(холст, { forma: 'a' | 'b' }); K.razmer(ш, в, плотность);
// K.ris([{ x, y, r, cvet: 'moya' | 'chuzhaya', son 0…1, naklon: [x, y], udar 0…1, faza }], t)
// Тень и свет ядра посчитаны заранее (tools/kletka_schet), телефон только поворачивает и освещает.
const V = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec2 ls; layout(location=2) in vec3 n0; layout(location=3) in vec3 c; layout(location=4) in float ten; layout(location=5) in float vet;
uniform mat3 R; uniform vec4 M; uniform vec4 Z; uniform vec2 P; uniform float faza;
out vec3 vn, vc, vo, vp; out float imp; out vec3 vd;
void main(){
  vec3 q = p * 1.0923; float l = ls.x, l2 = l * l; vec3 n = normalize(n0);
  float t = Z.x, son = Z.y, udar = Z.z;
  vec3 k = vec3(sin(t * .9 + q.y * 3. + faza), sin(t * .73 + q.z * 3.3 + 2. + faza), sin(t * .81 + q.x * 2.7 + 4. + faza));
  float dyh = sin(t * 1.25 + faza - l * 1.6);
  float volna = udar > 0. ? exp(-pow((l - (1. - udar) * 1.35) * 5., 2.)) * udar : 0.;
  q += n * (P.x * dyh * (1. - l) * (1. - l) + .005 * volna) * (1. - .7 * son);
  q += k * P.y * l2 * (1. - .6 * son);
  q *= 1. - .1 * son * l;
  vec3 w = R * q; vec2 g = M.xy;                         // отростки тянутся к пальцу: ближние сильнее
  float bl = max(0., dot(normalize(w + 1e-4), normalize(vec3(g, .35) + 1e-4)));
  w += vec3(g, .25 * length(g)) * l2 * (.08 + .24 * bl * bl) * M.z;
  // импульс: по каждой ветви в свой срок бежит короткий сгусток света от ядра к концу
  float ph = fract(t * mix(.13, .21, fract(vet * 7.3)) + vet * 3.7 + faza * .3), gd = ph * 2.6 - .15; imp = exp(-pow((l - gd) * 9., 2.)) * (1. - son);
  vn = R * n; vc = R * c; vo = vec3(l, ls.y, ten); vp = q; vd = vec3(w.xy, w.z);
  float per = 1. / (1. - w.z * .22);
  gl_Position = vec4(w.xy * per * M.w, -w.z * .45, 1.);
}`;
const F = `#version 300 es
precision highp float; precision highp sampler3D;
in vec3 vn, vc, vo, vp, vd; in float imp; out vec4 o; uniform sampler3D zern; uniform vec3 L, telo, yadro, kraj, teplo; uniform vec4 Z; uniform float sila;
void main(){
  float l = vo.x, s = vo.y, ao = clamp(vo.z, 0., 1.), udar = Z.z, son = Z.y;
  vec4 z1 = texture(zern, vp * 1.7), z2 = texture(zern, vp * 5.3 + .3);
  vec3 n = normalize(vn + (z1.xyz - .5) * .5 + (z2.xyz - .5) * .3);
  float vid = clamp(ao + dot(vc, L) * .9, 0., 1.); vid *= vid;
  float d = dot(n, L), osv = smoothstep(-.18, 1., d) * vid;
  float f = 1. - max(n.z, 0.), fr = f * f * f;
  vec3 h = normalize(L + vec3(0, 0, 1)); float bl = pow(max(dot(n, h), 0.), 38.) * vid;
  float dysh = .86 + .14 * sin(Z.x * 1.25), glub = smoothstep(-.95, .5, vd.z), zhil = smoothstep(.42, .62, z1.w);
  // тело: тёмная влажная плоть, свет только с одной стороны
  vec3 c = telo * mix(.78, 1.08, zhil) * (osv * osv * 1.9 + ao * ao * .13);
  // свет ядра проходит сквозь мясо: ярче там, где тонко, и гуще по прожилкам
  float skv = s * s * 3.2 + s * .22; c += mix(yadro * yadro, teplo, smoothstep(.16, .42, s)) * min(skv, .62 + .5 * osv + .3 * fr) * 1.9 * dysh * mix(.8, 1.15, zhil) * (.5 + .5 * n.z) * (1. - .8 * son);
  float vol = udar > 0. ? exp(-pow((l - (1. - udar) * 1.35) * 5., 2.)) * udar : 0.; c += yadro * vol * (.25 + .6 * n.z * n.z) * .8;
  c += yadro * smoothstep(.93, 1., l) * .4 * (1. - .8 * son);
  c += mix(yadro, vec3(1.), .25) * imp * (.35 + .65 * n.z * n.z) * smoothstep(.02, .14, l) * 2.6;
  c += kraj * fr * vid * smoothstep(-.3, .9, dot(n, L) + .4) * .55;
  c += mix(kraj, yadro, .5) * fr * smoothstep(.1, -.8, dot(n, L)) * .22;
  c += vec3(.8, .92, 1.) * bl * .3;
  c *= mix(.2, 1., glub) * sila * (1. - .3 * son);
  c = 1. - exp(-c * 1.7);
  o = vec4(c, 1.);
}`;
const VS = `#version 300 es
out vec2 u; void main(){ vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; u = q; gl_Position = vec4(q, .99, 1.); }`;
const FS = `#version 300 es
precision mediump float; in vec2 u; out vec4 o; uniform vec4 C; void main(){ float r = length(u), a = max(0., 1. - r); o = vec4(C.rgb * a * a * a * C.a, 0.); }`;

const VP = `#version 300 es
uniform vec4 T; uniform vec3 D; out float a; float h(float x){ return fract(sin(x * 91.7) * 4375.85); }
void main(){ float i = float(gl_VertexID), z = h(i + .3); vec2 q = vec2(h(i), h(i + 7.)) + vec2(sin(T.x * .05 + i), T.x * -.004 - .0) * (.02 + z * .03) + T.yz * z * z * .06; q = fract(q) * 2. - 1.; a = (.12 + .5 * z * z) * (.6 + .4 * sin(T.x * (.4 + z) + i * 2.)); gl_Position = vec4(q, .9, 1.); gl_PointSize = (1. + z * z * 3.4) * D.x; }`;
const FP = `#version 300 es
precision mediump float; in float a; out vec4 o; void main(){ float r = length(gl_PointCoord - .5) * 2.; o = vec4(vec3(.5, .68, .85) * a * max(0., 1. - r * r), 0.); }`;

function prog(g, v, f) {
  const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)); g.attachShader(p, h); }
  g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p));
  const u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(p, i); u[a.name] = g.getUniformLocation(p, a.name); } return { p, u };
}
function zerno(g) { // 32³ гладкий повторяющийся шум: наклон в rgb, высота в a
  const N = 32, a = new Float32Array(N ** 3); let s = 7; const sl = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (const [m, w] of [[4, 1], [8, .55], [16, .28]]) { const b = Float32Array.from({ length: m ** 3 }, sl), I = (x, y, z) => b[((x % m) * m + (y % m)) * m + (z % m)], e = (t) => t * t * (3 - 2 * t);
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) { const X = x * m / N, Y = y * m / N, Q = z * m / N, i = X | 0, j = Y | 0, k = Q | 0, u = e(X - i), v = e(Y - j), t = e(Q - k); let r = 0;
      for (let c = 0; c < 8; c++) r += I(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2)) * (c & 1 ? u : 1 - u) * (c >> 1 & 1 ? v : 1 - v) * (c >> 2 ? t : 1 - t); a[(z * N + y) * N + x] += r * w / 1.83; } }
  const d = new Uint8Array(N ** 3 * 4), A = (x, y, z) => a[((z & 31) * N + (y & 31)) * N + (x & 31)];
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = ((z * N + y) * N + x) * 4, k = -430; d[i] = Math.max(0, Math.min(255, 128 + k * (A(x + 1, y, z) - A(x - 1, y, z)))); d[i + 1] = Math.max(0, Math.min(255, 128 + k * (A(x, y + 1, z) - A(x, y - 1, z)))); d[i + 2] = Math.max(0, Math.min(255, 128 + k * (A(x, y, z + 1) - A(x, y, z - 1)))); d[i + 3] = A(x, y, z) * 255; }
  const t = g.createTexture(); g.bindTexture(g.TEXTURE_3D, t); g.texImage3D(g.TEXTURE_3D, 0, g.RGBA8, N, N, N, 0, g.RGBA, g.UNSIGNED_BYTE, d); g.generateMipmap(g.TEXTURE_3D); g.texParameteri(g.TEXTURE_3D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); return t;
}
export async function sozdat(holst, { forma = 'a', koren = new URL('.', import.meta.url).href, chisla } = {}) {
  const [K, buf] = await Promise.all([chisla || fetch(koren + 'kletka.json').then((r) => r.json()), fetch(koren + forma + '.bin').then((r) => { if (!r.ok) throw Error('нет формы ' + forma); return r.arrayBuffer(); })]);
  const g = holst.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!g) throw Error('нет WebGL2');
  let P, S, Q, vao, tex, nI; let W = 1, H = 1;
  function sobrat() {
    P = prog(g, V, F); S = prog(g, VS, FS); Q = prog(g, VP, FP); const [nV, n] = new Uint32Array(buf, 0, 2); nI = n;
    vao = g.createVertexArray(); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Uint8Array(buf, 8, nV * 16), g.STATIC_DRAW);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint8Array(buf, 8 + nV * 16, n * 2), g.STATIC_DRAW);
    for (const [i, k, t, o] of [[0, 3, g.SHORT, 0], [1, 2, g.UNSIGNED_BYTE, 6], [2, 3, g.BYTE, 8], [4, 1, g.UNSIGNED_BYTE, 11], [5, 1, g.UNSIGNED_BYTE, 15], [3, 3, g.BYTE, 12]]) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, k, t, true, 16, o); }
    g.bindVertexArray(null); tex = zerno(g);
  }
  sobrat(); holst.addEventListener('webglcontextlost', (e) => e.preventDefault()); holst.addEventListener('webglcontextrestored', sobrat);
  const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, L = norm(K.svet);
  return { K, razmer(w, h, pl) { W = w; H = h; holst.width = Math.round(w * pl); holst.height = Math.round(h * pl); },
    ris(spisok, t, { pyl = 0, sdvig = [0, 0] } = {}) {
      g.viewport(0, 0, holst.width, holst.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.disable(g.DEPTH_TEST); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
      if (pyl) { g.useProgram(Q.p); g.uniform4f(Q.u.T, t, sdvig[0], -sdvig[1], 0); g.uniform3f(Q.u.D, holst.width / W, 0, 0); g.drawArrays(g.POINTS, 0, pyl); }
      for (const k of [...spisok].sort((a, b) => a.r - b.r)) {
        const c = K.cvet[k.cvet || 'moya'], son = k.son || 0, u = k.udar || 0, q = k.naklon || [0, 0], dl = Math.max(1, Math.hypot(q[0], q[1])), mx = q[0] / dl, my = q[1] / dl, fz = k.faza || 0;
        const pl = holst.width / W, vx = Math.round((k.x - k.r * 1.7) * pl), vy = Math.round((H - k.y - k.r * 1.7) * pl), vs = Math.round(k.r * 3.4 * pl); g.viewport(vx, vy, vs, vs);
        g.useProgram(S.p); g.disable(g.DEPTH_TEST); g.uniform4f(S.u.C, ...c.yadro, (.3 + .3 * u + .04 * Math.sin(t * 1.25)) * c.sila * (1 - .7 * son)); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
        const a = t * K.povorot + fz + mx * .55, b = .28 + .12 * Math.sin(t * .21 + fz) - my * .5, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
        g.useProgram(P.p); g.enable(g.DEPTH_TEST); g.enable(g.CULL_FACE); g.clear(g.DEPTH_BUFFER_BIT);
        g.uniformMatrix3fv(P.u.R, false, [ca, sb * sa, -cb * sa, 0, cb, sb, sa, -sb * ca, cb * ca]);
        g.uniform4f(P.u.M, mx, -my, 1, 1 / 1.7); g.uniform4f(P.u.Z, t, son, u, 0); g.uniform2f(P.u.P, K.dyhanie, K.kachanie); g.uniform1f(P.u.faza, fz);
        g.uniform3f(P.u.L, ...L); g.uniform3f(P.u.telo, ...c.telo); g.uniform3f(P.u.yadro, ...c.yadro); g.uniform3f(P.u.kraj, ...c.kraj); g.uniform3f(P.u.teplo, ...c.teplo); g.uniform1f(P.u.sila, c.sila);
        g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_3D, tex); g.uniform1i(P.u.zern, 0); g.bindVertexArray(vao); g.drawElements(g.TRIANGLES, nI, g.UNSIGNED_SHORT, 0); g.bindVertexArray(null); g.disable(g.CULL_FACE);
      }
    } };
}
