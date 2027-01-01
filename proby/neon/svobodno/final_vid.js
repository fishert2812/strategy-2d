// final_vid.js — картина вселенной и планета боя для конца похода (АРИЗ design/final_0101/ariz_final_set.md).
// Сеть — та же картина, что в меню (kartiny/dal.webp), в тех же двух красках: спит синяя, моя тёплая. Планеты рисует шейдер боя (rezhimy/vid.js). Правил и сроков сцены здесь нет.
import * as THREE from '../../zaplyv/three.module.min.js';
import { PLAN_V, PLAN_F } from './rezhimy/vid.js';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), gl = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const lest = (x, L) => { x = cl(x) * 3; const i = Math.min(2, Math.floor(x)), f = x - i; return L[i].map((v, j) => v + (L[i + 1][j] - v) * f); };
const holst = (w, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.round(w)); k.height = Math.max(1, Math.round(h)); return k; };

// Всё нужное заранее: картина и её узлы. Не пришло за srok_ms — null, сцена идёт с прежним рисунком
export const vzyat = srok_ms => Promise.race([(async () => { const im = new Image(); im.src = './kartiny/dal.webp'; const [, k] = await Promise.all([im.decode(), fetch('./kartiny/kartiny.json').then(r => r.json())]); return { kartina: im, uzly: k.dal.uzly }; })().catch(() => null), new Promise(r => setTimeout(r, srok_ms, null))]);

// Звезда меню (menyu/set.js → FP): острое ядро, шесть лучей, ореол
export function zvezda(vnutri, snaruzhi, ostro, oreol, luchi) { const s = 128, k = holst(s, s), q = k.getContext('2d'), I = q.createImageData(s, s), a = rgb(vnutri), b = rgb(snaruzhi); for (let i = 0; i < s * s; i++) { const x = (i % s + .5) / 64 - 1, y = (Math.floor(i / s) + .5) / 64 - 1, r = Math.hypot(x, y), u = Math.exp(-r * r * 14), v = (Math.exp(-r * r * ostro) * 1.2 + Math.exp(-r * r * 9) * oreol + Math.pow(Math.abs(Math.cos(Math.atan2(y, x) * 3 + .5)), 14) * Math.exp(-r * 5) * luchi) * gl(1, .75, r); for (let j = 0; j < 3; j++) I.data[i * 4 + j] = b[j] + (a[j] - b[j]) * u; I.data[i * 4 + 3] = 255 * cl(v); } q.putImageData(I, 0, 0); return k; }

// Сеть. M: { x0, y0, w, h } — кусок мира сцены; zov — место мира, куда ложится узел N.uzel_zova. Картина повторяется без шва
export function sozdatSet(d, N, M, zov) {
  const pl = Math.min(N.plotno, N.max_px / M.h), w = Math.round(M.w * pl), h = Math.round(M.h * pl), T = Math.min(M.w, M.h * .6) * N.krupno, T2 = T * 2; // T — ширина картины в точках мира
  const [ux, uy] = d.uzly[N.uzel_zova], ox = zov.x - ux * T, oy = zov.wy - uy * T2, kuski = []; // узлы даны в долях картины: x по ширине, y по высоте
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const x = ox + i * T, y = oy + j * T2; if (x < M.x0 + M.w && x + T > M.x0 && y < M.y0 + M.h && y + T2 > M.y0) kuski.push([x, y]); }
  const son = holst(w, h), moj = holst(w, h), q = son.getContext('2d', { willReadFrequently: true }); q.setTransform(pl, 0, 0, pl, -M.x0 * pl, -M.y0 * pl); for (const [x, y] of kuski) q.drawImage(d.kartina, x, y, T, T2); q.setTransform(1, 0, 0, 1, 0, 0);
  const nw = N.karta, nh = Math.round(nw * M.h / M.w), mal = holst(nw, nh), mq = mal.getContext('2d', { willReadFrequently: true }); mq.imageSmoothingQuality = 'high'; mq.drawImage(son, 0, 0, nw, nh); const G = mq.getImageData(0, 0, nw, nh).data; // густота: где жилы, туда свет приходит раньше
  // дымка: размытая густота ложится под нити цветом первой краски
  const C = Object.fromEntries(Object.entries(N.cvet).map(([k, v]) => [k, rgb(v)])), LM = new Uint8Array(768), LS = new Uint8ClampedArray(768); for (let i = 0; i < 256; i++) { const x = gl(.035, .64, i / 255), a = lest(Math.pow(x, .62), [C.c0, C.c1, C.c2, C.c3]), b = lest(Math.pow(x, .85), [C.c0, C.s1, C.s2, C.s3]); for (let j = 0; j < 3; j++) { LM[i * 3 + j] = a[j]; LS[i * 3 + j] = b[j] * N.son; } }
  { const I = q.getImageData(0, 0, w, h), D = I.data, m = moj.getContext('2d'), J = m.createImageData(w, h), E = J.data; for (let i = 0; i < D.length; i += 4) { const v = D[i] * 3; E[i] = LM[v]; E[i + 1] = LM[v + 1]; E[i + 2] = LM[v + 2]; E[i + 3] = 255; D[i] = LS[v]; D[i + 1] = LS[v + 1]; D[i + 2] = LS[v + 2]; } q.putImageData(I, 0, 0); m.putImageData(J, 0, 0);
    const dm = holst(nw, nh), dq = dm.getContext('2d'), dymka = (kuda, c, k) => { const F = dq.createImageData(nw, nh); for (let i = 0; i < G.length; i += 4) { const g = gl(.08, .5, G[i] / 255) * k; F.data[i] = c[0] * g; F.data[i + 1] = c[1] * g; F.data[i + 2] = c[2] * g; F.data[i + 3] = 255; } dq.putImageData(F, 0, 0); kuda.globalCompositeOperation = 'lighter'; kuda.imageSmoothingQuality = 'high'; kuda.drawImage(dm, 0, 0, w, h); kuda.globalCompositeOperation = 'source-over'; }; dymka(m, C.c1, N.dymka); dymka(q, C.s1, N.dymka); }
  // карта прихода: сколько точек мира «пробежал» свет до клетки; по жилам короче, край рваный
  const put = (x0, y0) => { const P = new Float32Array(nw * nh); for (let j = 0, i = 0; j < nh; j++) for (let k = 0; k < nw; k++, i++) P[i] = Math.hypot(M.x0 + (k + .5) * M.w / nw - x0, M.y0 + (j + .5) * M.h / nh - y0) * (1.12 - N.zhily * G[i * 4] / 255); return P; };
  const mk = holst(nw, nh), kq = mk.getContext('2d'), MI = kq.createImageData(nw, nh), sl = holst(8, 8), sq = sl.getContext('2d');
  // f(номер клетки) → сила 0…1; рисует раскраску, прикрытую этой картой, в координатах сцены
  const pokryt = (g, f, a, kam, lighter) => { for (let i = 0; i < nw * nh; i++) MI.data[i * 4 + 3] = 255 * cl(f(i)); kq.putImageData(MI, 0, 0); const cw = g.canvas.width, ch = g.canvas.height, k = lighter ? .5 : 1; if (sl.width !== Math.round(cw * k) || sl.height !== Math.round(ch * k)) { sl.width = Math.round(cw * k); sl.height = Math.round(ch * k); }
    sq.setTransform(1, 0, 0, 1, 0, 0); sq.globalCompositeOperation = 'copy'; sq.setTransform(kam[0] * k, 0, 0, kam[0] * k, kam[1] * k, kam[2] * k); sq.drawImage(moj, M.x0, M.y0, M.w, M.h); sq.globalCompositeOperation = 'destination-in'; sq.imageSmoothingQuality = 'high'; sq.drawImage(mk, M.x0, M.y0, M.w, M.h);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = cl(a); if (lighter) g.globalCompositeOperation = 'lighter'; g.drawImage(sl, 0, 0, cw, ch); g.restore(); };
  const uzly = []; for (const [x, y] of kuski) for (const u of d.uzly) { const X = x + u[0] * T, Y = y + u[1] * T2; if (X > M.x0 && X < M.x0 + M.w && Y > M.y0 && Y < M.y0 + M.h) uzly.push({ x: X, wy: Y, ves: u[2] }); } uzly.sort((a, b) => b.ves - a.ves);
  return { ubrat: () => { for (const k of [son, moj, sl, mal, mk]) k.width = k.height = 1; } /* iPhone держит холсты, пока их не обнулить */, M, uzly, put, pokryt, son: (g, a) => { g.globalAlpha = cl(a); g.drawImage(son, M.x0, M.y0, M.w, M.h); g.globalAlpha = 1; }, moj: (g, a) => { g.globalAlpha = cl(a); g.drawImage(moj, M.x0, M.y0, M.w, M.h); g.globalAlpha = 1; } };
}

// Планета боя на своём холсте. kadr(t, вид) перерисовывает холст: тело радиусом R точек в середине. Нет WebGL — null, остаётся прежний рисунок
export function sozdatPlanetu(px) { let r; try { r = new THREE.WebGLRenderer({ antialias: false, alpha: true, premultipliedAlpha: true }); } catch (_) { return null; }
  r.setPixelRatio(1); r.setSize(px, px, false); r.setClearColor(0, 0); const kr = new THREE.DataTexture(new Uint8Array(4).fill(128), 2, 2, THREE.RedFormat), kv = new THREE.PlaneGeometry(1, 1), A = {}, zd = { a: [0, 0, 1, 0], b: [1, 0, 0, 0], c: [1, 3, 0, 1], d: [0, 1, 0, -1], e: [0, 0] }; kr.needsUpdate = true; for (const k in zd) { A[k] = new THREE.BufferAttribute(new Float32Array(4 * zd[k].length), zd[k].length); kv.setAttribute(k, A[k]); }
  const m = new THREE.ShaderMaterial({ vertexShader: PLAN_V, fragmentShader: PLAN_F, uniforms: { t: { value: 0 }, kraj: { value: kr }, zh: { value: 1 } }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.NoBlending }), sc = new THREE.Scene(), kam = new THREE.OrthographicCamera(-2.2, 2.2, 2.2, -2.2, -1, 1), me = new THREE.Mesh(kv, m); me.frustumCulled = false; sc.add(me);
  let zhiv = true; r.domElement.addEventListener('webglcontextlost', () => { zhiv = false; });
  // o: vlad 0 ничья, 1 моя, 2 соперника; tip 1 — Ядро с кольцом; en — сколько света внутри; ud — вздрог
  const kadr = (t, o) => { if (!zhiv) return null; m.uniforms.t.value = t; const z = { ...zd, b: [o.vlad, 0, 0, o.ud || 0], c: [o.tip || 0, o.seed || 3, o.en || 0, 1], d: [0, o.vlad, o.svet || 0, -1] }; for (const k in z) { for (let i = 0; i < 4; i++) A[k].array.set(z[k], i * z[k].length); A[k].needsUpdate = true; } r.render(sc, kam); return r.domElement; };
  return { kadr, K: 4.4, ubrat: () => { zhiv = false; kv.dispose(); m.dispose(); kr.dispose(); r.dispose(); r.forceContextLoss(); } }; }
