// «Сочный залп», способ «Тело»: планета — упругая капля (АРИЗ: design/neon_svobodno/sochno_2312/ariz_sochno.md).
// Палец вытягивает край к себе, залп вминает его и отбрасывает тело, каждая искра вминает цель там, где вошла, и волна
// бежит по краю к дальней стороне; взятая планета выворачивается новым цветом от места входа. Света не добавляет.
// Как сделано: квадратный лист тела заменён круглой сеткой (вызовов рисования столько же). Край — N точек, каждая помнит
// отклонение и скорость, соседние тянут друг друга. Углы края — в поле, а картинка листа вращается сама: колючки не дрожат.
// Память по номеру планеты: вдвоём сами планеты каждый такт новые. Числа — neon.json → svob.sochno.
import * as THREE from '../../zaplyv/three.module.min.js';

const N = 48, DU = Math.PI * 2 / N, SHAG = 1 / 240; // точек края; шаг счёта, с (волна не обгоняет сетку: volna · SHAG < DU)
const KOLCA = [[0.2, 0.3], [0.34, 0.8], [0.42, 1], [0.503, 1]]; // [радиус в долях листа, насколько кольцо идёт за краем]: середина под числом почти стоит
const mezhdu = (p, k) => p[0] + (p[1] - p[0]) * k, tesno = (x, m) => m * Math.tanh(x / m);

function setka() { // круглая сетка: середина и кольца по N + 1 точек (последняя — шов, у неё та же картинка)
  const g = new THREE.BufferGeometry(), M = N + 1, n = 1 + KOLCA.length * M, uv = new Float32Array(n * 2), idx = []; uv[0] = uv[1] = 0.5;
  KOLCA.forEach(([r], j) => { for (let i = 0; i <= N; i++) { const q = 1 + j * M + i; uv[q * 2] = 0.5 + Math.cos(i * DU) * r; uv[q * 2 + 1] = 0.5 + Math.sin(i * DU) * r; if (i < N) { if (!j) idx.push(0, q, q + 1); else idx.push(q - M, q, q + 1, q - M, q + 1, q - M + 1); } } });
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  for (const k of ['position', 'color']) { const a = new THREE.BufferAttribute(new Float32Array(n * 3), 3); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); }
  g.attributes.color.array.fill(1); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1); return g;
}

export function sozdat(K) {
  let st = null, tela = {}, zalpN = 0, zalpIgla = 0, udarT = -9, udarN = 0, bufer = null, sch = { zalpov: 0, udarov: 0, vzyatij: 0 };
  const cos = Float32Array.from({ length: N + 1 }, (_, i) => Math.cos(i * DU)), sin = Float32Array.from({ length: N + 1 }, (_, i) => Math.sin(i * DU));
  const novoe = () => ({ g: null, u: new Float32Array(N), w: new Float32Array(N), kraj: new Float32Array(N), x: 0, y: 0, vx: 0, vy: 0, m: 0, vm: 0, zhiv: false, rovno: false, pa: 0, pk: 0, pf0: -1, pt: 0, za: null, zs: 0, vz: null, cv: new THREE.Color(), novyj: new THREE.Color(), byl: false });
  const Z = () => { const z = K.Z(), S = K.S(); if (z && S) { if (S.t < st - 0.5) for (const k in tela) { const g = tela[k].g; tela[k] = novoe(); tela[k].g = g; } st = S.t; } return z; }; // новая партия: время пошло с нуля
  const telo = id => tela[id] || (tela[id] = novoe());
  // край отходит на sila (плюс — наружу) вокруг угла a, ширина shir; вмятина видна в том же кадре и сразу идёт дальше; отскок прошлого удара она гасит, иначе частые искры попадали ему в такт и пропадали; dno — глубже не копится
  const vmyat = (b, a, sila, shir, dno = -9) => { for (let i = 0; i < N; i++) { let q = i * DU - a; q -= Math.round(q / (2 * Math.PI)) * 2 * Math.PI; const g = Math.exp(-q * q / (shir * shir)); if (sila < 0) { b.w[i] *= 1 - g; if (b.u[i] > 0) b.u[i] *= 1 - g; } b.u[i] = Math.max(b.u[i] + sila * g, Math.min(b.u[i], dno * g)); } b.zhiv = true; };
  const tolknut = (b, a, s) => { b.x += Math.cos(a) * s * 0.4; b.y += Math.sin(a) * s * 0.4; b.vx += Math.cos(a) * s * 32; b.vy += Math.sin(a) * s * 32; b.zhiv = true; }; // часть сдвига сразу, остальное скоростью: пик через 30–40 мс

  function shag(b, T, h) { // один шаг упругого тела
    const { u, w } = b, c = T.volna * T.volna / (DU * DU); let sr = 0, sila = 0;
    for (let i = 0; i < N; i++) sr += u[i]; sr /= N; // объём тот же: вмялось здесь — вышло по бокам
    for (let i = 0; i < N; i++) { w[i] += (c * (u[(i + 1) % N] + u[(i + N - 1) % N] - 2 * u[i]) - T.zhest * u[i] - T.vyaz * w[i]) * h; }
    for (let i = 0; i < N; i++) { u[i] += w[i] * h - sr * 0.2; sila = Math.max(sila, Math.abs(u[i]), Math.abs(w[i]) * 0.02); }
    b.vx -= (T.mesto[0] * b.x + T.mesto[1] * b.vx) * h; b.vy -= (T.mesto[0] * b.y + T.mesto[1] * b.vy) * h; b.vm -= (T.rost[0] * b.m + T.rost[1] * b.vm) * h;
    b.x += b.vx * h; b.y += b.vy * h; b.m += b.vm * h;
    return Math.max(sila, Math.abs(b.x), Math.abs(b.y), Math.abs(b.m), Math.abs(b.vx) * 0.02, Math.abs(b.vy) * 0.02, Math.abs(b.vm) * 0.02);
  }
  function pricel(z, b, d, dt) { // тело тянется за пальцем; держишь — язык длиннее и тоньше, как сам залп
    const G = K.zhest(), tk = G && G.f0 && G.tk && G.tk.dom !== d && G.ist && G.ist.has(d.id) ? G.tk : null, C = z.pricel;
    if (tk) { if (b.pf0 !== G.f0) { b.pf0 = G.f0; b.pt = 0; } b.pt += dt; b.pa = Math.atan2(tk.y - d.y, tk.x - d.x); }
    b.pk += ((tk ? 1 : 0) - b.pk) * Math.min(1, dt / C.za_s); if (b.pk < 0.01 && !tk) b.pk = 0;
  }
  function vid(z, b, v, r) { // форма: что накопил край, плюс язык прицела — в сетку листа
    const T = z.telo, C = z.pricel, igla = Math.min(1, b.pt / (K.P().svob.fokus.s || 1)), kap = b.pk * mezhdu(C.kaplya, igla), sh = mezhdu(C.shir, igla), k = b.kraj, g = b.g, p = g.attributes.position.array, rot = v.disk.rotation.z;
    for (let i = 0; i < N; i++) { let q = i * DU - b.pa; q -= Math.round(q / (2 * Math.PI)) * 2 * Math.PI; k[i] = 1 + tesno(b.u[i], T.predel) + kap * (Math.exp(-q * q / (sh * sh)) - sh * 0.28); }
    const sd = ((rot / DU) % N + N) % N, s0 = Math.floor(sd), sf = sd - s0; // край считан в поле, а лист повёрнут на rot
    for (let i = 0; i <= N; i++) { const o = k[(i + s0) % N] * (1 - sf) + k[(i + s0 + 1) % N] * sf - 1; for (let j = 0; j < KOLCA.length; j++) { const q = (1 + j * (N + 1) + i) * 3, R = KOLCA[j][0] * (1 + o * KOLCA[j][1]); p[q] = cos[i] * R; p[q + 1] = sin[i] * R; } }
    g.attributes.position.needsUpdate = true;
    const X = (tesno(b.x, T.sdvig) - Math.cos(b.pa) * kap * C.nazad) * r, Y = (tesno(b.y, T.sdvig) - Math.sin(b.pa) * kap * C.nazad) * r, m = 1 + tesno(b.m, 0.45); v.znak.position.x += X * C.znak; v.znak.position.y += Y * C.znak; b.X = X; b.Y = Y; b.mv = m;
    for (const l of [v.disk, v.obod, v.oreol]) { l.position.x += X; l.position.y += Y; l.scale.multiplyScalar(m); }
  }
  function cvetVzyat(z, b, v) { // граница нового цвета идёт через тело от места входа
    const c = b.g.attributes.color.array, q = b.vz, C = z.vzyat, uv = b.g.attributes.uv.array, n = c.length / 3, f = q ? q.t / C.s : 1;
    if (f >= 1) { c.fill(1); b.vz = null; } else {
      const a = q.a - v.disk.rotation.z, ax = Math.cos(a) * 2, ay = Math.sin(a) * 2, gr = 1 + C.kraj - f * (2 + 2 * C.kraj), S = q.staryj, H = b.novyj.copy(v.disk.material.color);
      for (let i = 0; i < n; i++) { const e = Math.max(0, Math.min(1, ((uv[i * 2] - 0.5) * ax + (uv[i * 2 + 1] - 0.5) * ay - gr) / C.kraj)); c[i * 3] = S.r + (H.r - S.r) * e; c[i * 3 + 1] = S.g + (H.g - S.g) * e; c[i * 3 + 2] = S.b + (H.b - S.b) * e; }
      v.disk.material.color.setRGB(1, 1, 1); v.obod.material.opacity *= f; } // цвет сейчас в точках сетки
    b.g.attributes.color.needsUpdate = true;
  }

  // Звук: три удара считаем один раз. Тон быстро падает и гнётся перегрузкой — низ слышен и на маленьком динамике.
  function zvuki(A) {
    if (bufer && bufer.A === A) return bufer; const sr = A.sampleRate; let zer = 1; const shum = () => (zer = zer * 16807 % 2147483647) / 1073741823.5 - 1;
    const udar = (dl, F, spad, shch) => { const b = A.createBuffer(1, Math.ceil(sr * dl), sr), y = b.getChannelData(0); let f = 0, sh = 0;
      for (let i = 0; i < y.length; i++) { const t = i / sr; f += 2 * Math.PI * F(t) / sr; sh += (shum() - sh) * 0.35; y[i] = (Math.tanh(Math.sin(f) * 2.4 * Math.exp(-t / spad)) * 0.8 + sh * shch[0] * Math.exp(-t / shch[1])) * Math.min(1, t / 0.0008) * Math.min(1, (dl - t) / 0.01); } return b; };
    return bufer = { A, zalp: udar(0.2, t => 88 + 330 * Math.exp(-t / 0.022), 0.05, [0.9, 0.007]), udar: udar(0.09, t => 125 + 260 * Math.exp(-t / 0.01), 0.022, [0.8, 0.009]),
      vzyat: udar(0.32, t => t < 0.045 ? 150 + 9000 * t : 85 + 470 * Math.exp(-(t - 0.045) / 0.03), 0.085, [0.7, 0.02]) }; // пробка: тон подскакивает и проваливается
  }
  function grom(z, imya, sila, vyshe = 1) { const A = K.AC(); if (!A) return; const C = z.zvuk[imya], s = A.createBufferSource(), g = A.createGain(); s.buffer = zvuki(A)[imya]; s.playbackRate.value = mezhdu(C.skorost, sila) * vyshe; g.gain.value = mezhdu(C.gromkost, sila); s.connect(g).connect(K.vyhod()); s.start(); }

  return {
    // край тела под углом ug: щель обода (zherlo.js) стоит на теле, а не в пустоте
    kraj: (d, ug, R) => { const b = K.Z() && tela[d.id]; if (!b || b.rovno || !b.g) return null; const q = R * b.kraj[((Math.round(ug / DU) % N) + N) % N] * b.mv; return [d.x + b.X + Math.cos(ug) * q, d.y + b.Y + Math.sin(ug) * q]; },
    tiho: k => { const z = K.Z(); return !!z && z.tiho.includes(k); }, // прежний вид и звук, который тело заменяет
    vystrel(d, tk, n, zalp, igla) { const z = Z(); if (!z) return; const b = telo(d.id), a = Math.atan2(tk.y - d.y, tk.x - d.x), s = Math.min(1, n / z.polno) ** z.stepen; sch.zalpov++;
      b.pk = b.pt = 0; b.za = a; b.zs = 1; vmyat(b, a, -mezhdu(z.zalp.vmyat, s), z.zalp.shir); tolknut(b, a + Math.PI, mezhdu(z.zalp.otdacha, s)); zalpN += n; zalpIgla = igla || 0; }, // звук один на жест — в кадре
    sob(e, d) { const z = Z(); if (!z || !d || d.tip === 'zvezda' || e.pog) return; const b = telo(d.id), a = e.x != null ? Math.atan2(e.y - d.y, e.x - d.x) : 0;
      if (e.tip === 'vyhod') { const kor = d.kor, u = e.vlad === 1 && b.za != null ? b.za : kor ? Math.atan2(kor.ty - kor.y0, kor.tx - kor.x0) : null; if (u != null) vmyat(b, u, -z.zalp.iskra * (e.vlad === 1 ? 1 : z.udar.chuzhie), z.zalp.shir); }
      else if (e.tip === 'udar' || e.tip === 'podmoga') { const U = z.udar, moj = e.vlad === 1, s = (moj ? U.svoi : d.vlad === 1 ? U.menya : U.chuzhie) * (e.tip === 'podmoga' ? U.podmoga : 1), ur = e.tip === 'podmoga' ? 1 : e.ur || 0; if (!ur) return;
        const A = Math.min(U.vmyat_max, U.vmyat * Math.sqrt(ur)) * s, tl = U.tolchok * s * Math.min(2, ur); vmyat(b, a, -A, U.shir, -A * U.kopit); if (s > 0 && -(b.x * Math.cos(a) + b.y * Math.sin(a)) < tl * U.kopit) tolknut(b, a + Math.PI, tl); // град искр держит вмятину, но не продавливает тело до числа
        if (moj && s > 0) { udarN += ur; sch.udarov++; } }
      else if (e.tip === 'zahvat') { const C = z.vzyat, s = e.vlad === 1 || e.byl === 1 ? 1 : 0.6; sch.vzyatij++; vmyat(b, a, -C.vmyat * s, 0.8); tolknut(b, a + Math.PI, 0.1 * s); b.m = -C.szhat * s; b.vm = C.hlopok * s; b.za = null; b.vz = { a, t: 0, staryj: b.cv.clone() }; if (e.vlad === 1) { udarN = 0; udarT = K.S().t; grom(z, 'vzyat', d.tip === 'hq' ? 1 : 0); } } },
    telo(v, d, r) { const z = Z(); if (!z || d.tip === 'zvezda') return; const b = telo(d.id);
      if (v.disk.geometry !== b.g) { b.g = b.g || setka(); v.disk.geometry = v.obod.geometry = b.g; if (!v.disk.material.vertexColors) { v.disk.material.vertexColors = true; v.disk.material.needsUpdate = true; } b.rovno = false; }
      v.obod.rotation.z = v.disk.rotation.z; // обод — ровное кольцо: берёт ту же форму
      if (b.vz || b.byl) { b.byl = !!b.vz; cvetVzyat(z, b, v); } if (!b.vz) b.cv.copy(v.disk.material.color);
      if (b.zhiv || b.pk || !b.rovno) { vid(z, b, v, r); b.rovno = !b.zhiv && !b.pk; } },
    iskra() {},
    kadr(dt, dtR) { const z = Z(), S = K.S(); if (!z || !S) return; const h = Math.min(0.05, dtR); // время настоящее: в миг паузы взятия тело живёт
      for (const d of S.doma) { const b = tela[d.id]; if (!b) continue; pricel(z, b, d, h); if (b.vz) b.vz.t += h; if (!b.zhiv) continue; let q = 1; const n = Math.max(1, Math.round(h / SHAG)); for (let i = 0; i < n; i++) q = shag(b, z.telo, h / n); if (q < 0.002) { b.zhiv = false; b.u.fill(0); b.w.fill(0); b.x = b.y = b.vx = b.vy = b.m = b.vm = 0; } }
      if (zalpN) { grom(z, 'zalp', Math.min(1, zalpN / z.polno) ** z.stepen, 1 + 0.2 * zalpIgla); zalpN = 0; }
      if (udarN && (S.t - udarT >= z.zvuk.udar.pauza || S.t < udarT)) { udarT = S.t; grom(z, 'udar', Math.min(1, udarN / 4), 0.95 + 0.1 * (sch.udarov * 0.618 % 1)); udarN = 0; } },
    sdvig: () => [0, 0],
    vid: () => ({ ...sch, zhivyh: Object.values(tela).filter(b => b.zhiv).length }),
  };
}
