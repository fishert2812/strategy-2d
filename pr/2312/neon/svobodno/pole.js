// pole.js — поле боя в миниатюре для экранов «Вдвоём» и меню в бою: те же мягкие тела с ярким краем, что в бою, знак и число внутри.
// const P = sozdatPole(холст, { risunok }); P.razmer(ш, в, плотность);  после K.ris(...): P.ris([{ x, y, r, vlad: 0|1|2, znak, chislo }], t, yarko = 1)
// Новое поле = новый список: тела сами перелетают за smena секунд, лишние гаснут, новые вырастают. P.zhivo(t) — идёт ли ещё перелёт.
// Все тела рисуются одним вызовом; risunok(g, ширина, имя, толщина, залить) — из znaki_nabor.js, знаки: crown, crosshair, plus, chevrons-right, shell…
export const VID = { smena: .35, cvet: [[.74, .72, .94], [.10, .82, .95], [.98, .24, .50]], zalit: ['crown', 'star', 'heart', 'zap', 'shield'], shrift: '800 58px I, Inter, system-ui', yachejka: 128, ryad: 8 };
const VS = `#version 300 es
layout(location=0) in vec4 a; layout(location=1) in vec4 c; layout(location=2) in vec4 n; uniform vec2 E; out vec2 u; out vec4 C; flat out vec4 N; flat out float R;
void main(){ vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; u = q * 1.75; vec2 p = (a.xy + u * a.z) / E * 2. - 1.; gl_Position = vec4(p.x, -p.y, 0, 1); C = c; N = n; R = a.z; }`;
const FS = `#version 300 es
precision highp float; in vec2 u; in vec4 C; flat in vec4 N; flat in float R; out vec4 o; uniform sampler2D S; uniform float t, D, K;
void main(){ float r0 = length(u); if (r0 > 1.74) discard;
  float th = atan(-u.y, u.x), z = N.y, r = r0 / (1. + .034 * sin(3. * th + t * .8 + z) + .026 * sin(2. * th - t * .6 + z * 2.3) + .013 * sin(5. * th + t * 1.1 + z * 4.)), px = 1.2 / (R * D);
  float telo = smoothstep(1. + px, 1. - px, r), kraj = exp(-pow((r - .95) / (r < .95 ? .13 : .05), 2.)), sv = r > .95 ? exp(-(r - .95) * 5.2) * smoothstep(1.74, 1.1, r0) : 0.;
  vec3 c = C.rgb * (telo * (.27 + .26 * pow(min(r, 1.), 5.)) + sv * N.z * .3) + mix(C.rgb, vec3(1), .1) * kraj * .92;
  float a = telo * .82, m = 0.; vec2 q = (u / .84 + 1.) * .5;
  if (N.x >= 0. && all(greaterThan(q, vec2(0))) && all(lessThan(q, vec2(1)))) m = texture(S, (vec2(mod(N.x, K), floor(N.x / K)) + q) / K).r * N.w;
  c = mix(c, mix(C.rgb, vec3(1), .82), m); a = max(a, m); o = vec4(c, a) * C.a; }`;
export function sozdatPole(cv, { risunok, vid = {} } = {}) {
  const V = { ...VID, ...vid }, g = cv.getContext('webgl2'); if (!g) return null; let W = 1, H = 1, D = 1, U, prog, vao, buf, tex;
  const at = document.createElement('canvas'), Y = V.yachejka, k2 = at.getContext('2d', { willReadFrequently: false }), nomera = new Map(); at.width = at.height = Y * V.ryad; let svezhij = false;
  const yarlyk = (znak, chislo) => { const k = `${znak || ''}|${chislo ?? ''}`; if (k === '|') return -1; if (nomera.has(k)) return nomera.get(k); if (nomera.size >= V.ryad ** 2) { nomera.clear(); k2.clearRect(0, 0, at.width, at.height); }
    const i = nomera.size; nomera.set(k, i); narisovat(i, znak, chislo); return i; };
  function narisovat(i, znak, chislo) { const x = (i % V.ryad) * Y, y = Math.floor(i / V.ryad) * Y, est = chislo != null && chislo !== ''; k2.save(); k2.translate(x, y); k2.clearRect(0, 0, Y, Y);
    if (znak && risunok) { const s = est ? Y * .38 : Y * .56; k2.save(); k2.translate((Y - s) / 2, est ? Y * .1 : (Y - s) / 2); risunok(k2, s, znak, 2.6, V.zalit.includes(znak)); k2.restore(); }
    if (est) { k2.fillStyle = '#fff'; k2.font = V.shrift; k2.textAlign = 'center'; k2.textBaseline = 'alphabetic'; k2.fillText(chislo, Y / 2, znak ? Y * .87 : Y * .66); } k2.restore(); svezhij = true; }
  function sobrat() { prog = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS) && !g.isContextLost()) throw Error(g.getShaderInfoLog(h)); g.attachShader(prog, h); } g.linkProgram(prog);
    U = n => g.getUniformLocation(prog, n); U = Object.fromEntries(['E', 't', 'D', 'K', 'S'].map(n => [n, U(n)])); vao = g.createVertexArray(); buf = g.createBuffer(); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, buf); for (let i = 0; i < 3; i++) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, g.FLOAT, false, 48, i * 16); g.vertexAttribDivisor(i, 1); } g.bindVertexArray(null); tex = g.createTexture(); svezhij = true; }
  sobrat(); cv.addEventListener('webglcontextrestored', sobrat);
  document.fonts?.load(V.shrift, '0123456789').then(() => { for (const [k, i] of nomera) { const [z, c] = k.split('|'); narisovat(i, z, c); } }).catch(() => {});
  // Перелёт: у каждого тела есть «откуда» и «куда». Пары ищем сначала среди своих по владельцу, ближайшие первыми.
  let tela = [], klyuch = null, nach = -9; const e = x => 1 - (1 - x) ** 3, mz = (a, b, q) => a + (b - a) * q, dolya = t => Math.max(0, Math.min(1, (t - nach) / (api.smena || V.smena)));
  const sejchas = (b, t) => { const p = dolya(t), q = e(p), A = b.ot, B = b.kuda; return { x: mz(A.x, B.x, q), y: mz(A.y, B.y, q), r: mz(A.r, B.r, q), al: mz(A.al, B.al, q), c: A.c.map((v, i) => mz(v, B.c[i], q)), n: p < .5 ? A.n : B.n, sv: mz(A.sv, B.sv, q), mt: A.n === B.n ? 1 : Math.abs(2 * p - 1), zer: b.zer }; };
  const cel = k => ({ x: k.x, y: k.y, r: k.r, al: 1, c: V.cvet[k.vlad || 0], n: yarlyk(k.znak, k.chislo), sv: k.vlad ? 1 : .55, vlad: k.vlad || 0 });
  function novoe(sp, t) { const pervoe = klyuch === null, byli = tela.filter(b => b.kuda.al > 0).map(b => ({ ...sejchas(b, t), vlad: b.kuda.vlad })), cely = sp.map(cel), pary = []; tela = [];
    byli.forEach((b, i) => cely.forEach((c, j) => pary.push([Math.hypot(b.x - c.x, b.y - c.y) + (b.vlad === c.vlad ? 0 : 1e5), i, j]))); pary.sort((a, b) => a[0] - b[0]); const zb = new Set(), zc = new Set();
    for (const [, i, j] of pary) if (!zb.has(i) && !zc.has(j)) { zb.add(i); zc.add(j); tela.push({ ot: byli[i], kuda: cely[j], zer: byli[i].zer }); }
    byli.forEach((b, i) => zb.has(i) || tela.push({ ot: b, kuda: { ...b, r: b.r * .5, al: 0 }, zer: b.zer })); cely.forEach((c, j) => zc.has(j) || tela.push({ ot: { ...c, r: c.r * .2, al: 0 }, kuda: c, zer: (c.x * 7.13 + c.y * 3.7) % 6.28 })); nach = pervoe ? t - V.smena : t; }
  let dan = new Float32Array(12 * 32);
  const api = { smena: 0 /* своя длина перелёта, с; 0 — обычная */, zhizn: null /* (тело, t) → { r, sv, c } — множители размера, зарева и света тела: дыхание Ядра и ответ на касание; экран ставит перед ris и снимает после */, zabyt() { tela = []; klyuch = null; }, razmer(w, h, d) { W = w; H = h; D = d; }, zhivo: t => dolya(t) < 1,
    ris(sp, t, yarko = 1) { let k = ''; for (const q of sp) k += `${q.x.toFixed(1)},${q.y.toFixed(1)},${q.r.toFixed(1)},${q.vlad || 0},${q.znak || ''},${q.chislo ?? ''};`; if (k !== klyuch) { novoe(sp, t); klyuch = k; } if (!tela.length) return;
      if (dan.length < tela.length * 12) dan = new Float32Array(tela.length * 24); let i = 0; for (const b of tela) { const q = sejchas(b, t); if (q.al < .004) continue; const zh = api.zhizn ? api.zhizn(q, t) : null; const cv = zh ? zh.c : 1; dan.set([q.x, q.y, zh ? q.r * zh.r : q.r, 0, q.c[0] * cv, q.c[1] * cv, q.c[2] * cv, q.al * yarko, q.n, q.zer, zh ? q.sv * zh.sv : q.sv, q.mt], i++ * 12); } if (!i) return;
      g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, tex); if (svezhij) { g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.R8, g.RED, g.UNSIGNED_BYTE, belo()); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.generateMipmap(g.TEXTURE_2D); svezhij = false; }
      g.useProgram(prog); g.uniform2f(U.E, W, H); g.uniform1f(U.t, t); g.uniform1f(U.D, D); g.uniform1f(U.K, V.ryad); g.uniform1i(U.S, 1); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, dan.subarray(0, i * 12), g.DYNAMIC_DRAW); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, i); g.bindVertexArray(null); g.activeTexture(g.TEXTURE0); } }; return api;
  function belo() { const c = document.createElement('canvas'); c.width = c.height = at.width; const q = c.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, c.width, c.height); q.drawImage(at, 0, 0); return c; } // красный канал = покрытие знака
}
;(globalThis.__sb || (globalThis.__sb = {}))['9a0f969'] = 1;
