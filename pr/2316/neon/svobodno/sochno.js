// «Сочный залп», способ «Тело»: планета — упругая капля (АРИЗ: design/neon_svobodno/sochno_2312/ariz_sochno.md).
// Палец вытягивает край к себе, залп вминает его и отбрасывает тело, каждая искра вминает цель там, где вошла, и волна
// бежит по краю к дальней стороне. Цель убывает вместе с гарнизоном; решающая искра уже у края — цель втянулась и замерла
// (podlet, kogda: только те искры, что войдут за vdoh.za_s по прямой, весу и броне), вошла — раскрылась новым цветом.
// Остаток залпа садится в неё же: каждая искра наливает взятую планету, и видно, что вошёл весь залп.
// Как сделано: квадратный лист тела заменён круглой сеткой (вызовов рисования столько же). Край — N точек, каждая помнит
// отклонение и скорость, соседние тянут друг друга. Углы края — в поле, а картинка листа вращается сама: колючки не дрожат.
// Память по номеру планеты: вдвоём сами планеты каждый такт новые. Числа — neon.json → svob.sochno.
import * as THREE from '../../zaplyv/three.module.min.js';
import { bronya, vesVoina, rPop } from './sim.js?b=ae576d8';

const N = 48, DU = Math.PI * 2 / N, SHAG = 1 / 240; // точек края; шаг счёта, с (волна не обгоняет сетку: volna · SHAG < DU)
const KOLCA = [[0.2, 0.3], [0.34, 0.8], [0.42, 1], [0.503, 1]]; // [радиус в долях листа, насколько кольцо идёт за краем]: середина под числом почти стоит
const mezhdu = (p, k) => p[0] + (p[1] - p[0]) * k, tesno = (x, m) => m * Math.tanh(x / m), plav = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), vsplesk = (t, V) => t < V.pik_s ? Math.sin(t / V.pik_s * 1.5708) : 1 - plav((t - V.pik_s) / (V.s - V.pik_s));

function setka() { // круглая сетка: середина и кольца по N + 1 точек (последняя — шов, у неё та же картинка)
  const g = new THREE.BufferGeometry(), M = N + 1, n = 1 + KOLCA.length * M, uv = new Float32Array(n * 2), idx = []; uv[0] = uv[1] = 0.5;
  KOLCA.forEach(([r], j) => { for (let i = 0; i <= N; i++) { const q = 1 + j * M + i; uv[q * 2] = 0.5 + Math.cos(i * DU) * r; uv[q * 2 + 1] = 0.5 + Math.sin(i * DU) * r; if (i < N) { if (!j) idx.push(0, q, q + 1); else idx.push(q - M, q, q + 1, q - M, q + 1, q - M + 1); } } });
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  for (const k of ['position', 'color']) { const a = new THREE.BufferAttribute(new Float32Array(n * 3), 3); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); }
  g.attributes.color.array.fill(1); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1); return g;
}

export function sozdat(K) {
  let st = null, tela = {}, zalpN = 0, zalpIgla = 0, udarT = -9, udarN = 0, bufer = null, sch = { zalpov: 0, udarov: 0, vzyatij: 0, vdohov: 0, obman: 0, nalito: 0 };
  const pT = [], pK = [], pV = [], pId = [], bel = new THREE.Color(0xffffff); let pN = 0, dolet = 0, itogT = 0; const vletela = new Set(); // искры у цели: время, вес, чьи, к кому; массивы одни на всю партию
  const cos = Float32Array.from({ length: N + 1 }, (_, i) => Math.cos(i * DU)), sin = Float32Array.from({ length: N + 1 }, (_, i) => Math.sin(i * DU));
  const novoe = () => ({ g: null, u: new Float32Array(N), w: new Float32Array(N), kraj: new Float32Array(N), x: 0, y: 0, vx: 0, vy: 0, m: 0, vm: 0, zhiv: false, rovno: false, pa: 0, pk: 0, pf0: -1, pt: 0, za: null, zs: 0, vz: null, cv: new THREE.Color(), novyj: new THREE.Color(), byl: false, X: 0, Y: 0, mv: 1, k: 1, n0: 0, tUd: -9, dol: 0, ub: 0, vd: 0, vdT: 0, zhdu: false, net: 0, tih: 1, rask: null, vsp: 0, vzT: -9, vzK: 0, naN: 0, nal: 0, naT: -9 });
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
    const X = (tesno(b.x, T.sdvig) - Math.cos(b.pa) * kap * C.nazad) * r, Y = (tesno(b.y, T.sdvig) - Math.sin(b.pa) * kap * C.nazad) * r, m = (1 + tesno(b.m, 0.45)) * b.k; v.znak.position.x += X * C.znak; v.znak.position.y += Y * C.znak; b.X = X; b.Y = Y; b.mv = m;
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

  // какие искры войдут в планеты за za_s секунд: искра летит прямо и входит в первую чужую планету на пути (свои пропускают, кроме той, куда целили)
  function podlet(S, P, za) { pN = 0; const Rv = P.svob.ryvok; for (const w of S.voiny) { if (w.ubit || !w.sv || w.ux == null) continue; const sk = w.sk || P.voin.skorost, dal = za * sk * (Rv ? Rv.k : 1); let c = null, L = dal;
      for (const d of S.doma) { if (d.id === w.izId || d.id === w.skvoz || d.vlad === w.vlad && d.id !== w.cel) continue; const dx = d.x - w.x, dy = d.y - w.y, b = dx * w.ux + dy * w.uy; if (b < 0 || b > dal + 2) continue; const R = rPop(P, d), h = R * R - (dx * dx + dy * dy - b * b); if (h <= 0) continue; const l = Math.max(0, b - Math.sqrt(h)); if (l < L) { L = l; c = d; } }
      if (!c || c.vol || c.tip === 'zvezda') continue; const r = Rv ? Math.min(L, Math.max(0, Rv.put - (w.put || 0))) : 0, t = (L - r + r / (Rv ? Rv.k : 1)) / sk; if (t > za) continue;
      let i = pN++; while (i > 0 && pT[i - 1] > t) { pT[i] = pT[i - 1]; pK[i] = pK[i - 1]; pV[i] = pV[i - 1]; pId[i] = pId[i - 1]; i--; } pT[i] = t; pK[i] = w.vlad === c.vlad ? -1 : vesVoina(P, w, c) / bronya(S, P, c); pV[i] = w.vlad; pId[i] = c.id; } }
  function kogda(d, S, P, Vd) { if (d.zas && d.zas.length && S.t - d.zas[d.zas.length - 1].t < Vd.zasada_s) return -1; /* под свежей подмогой удар гасит щит: исход не ясен — не обещаем (и если подмога входит прямо сейчас) */ const rost = d.vlad ? P.doma[d.tip].rost * Vd.zapas : 0; let n = d.n; for (let i = 0; i < pN; i++) if (pId[i] === d.id) { if (pK[i] < 0) return -1; n -= pK[i]; if (n + rost * pT[i] < 0) { telo(d.id).tih = pV[i] === 1 || d.vlad === 1 ? 1 : 0; return pT[i]; } } return -1; }

  function svet(z, b, v, d, dt) { // размер и свет тела: убывает под ударами, замирает перед взятием, раскрывается, наливается остатком залпа
    const V = z.vdoh, R = z.raskryt, N1 = z.naliv, B = b.rask, M = v.obod.material.color, D = v.disk.material.color, q = b.vd * (b.tih ? 1 : z.chuzhoe), tr = 1 + Math.sin(v.tolchok * 22) * v.tolchok * 0.55; let k = 1 - z.udar.ubyl * b.ub, vsp = b.vsp, tma = V.tma * q;
    k += (V.szhat - k) * q; if (B) { const u = vsplesk(B.t + 0.016, R) * (d.tip === 'hq' ? R.yadro : 1); k = (B.t + 0.016 < R.pik_s ? V.szhat + (1 - V.szhat) * Math.min(1, u) : 1) + mezhdu(R.rost, B.s) * u; vsp = Math.max(vsp, Math.min(1, u) * mezhdu(R.vspyshka, B.s)); tma = 0; M.setHex(K.CV[d.vlad]); v.obod.material.opacity = Math.max(v.obod.material.opacity, Math.min(1, u)); v.tolchok = Math.min(v.tolchok, R.chislo); }
    if (b.nal) { k += N1.rost * b.nal; vsp = Math.max(vsp, N1.svet * b.nal); }
    b.k = k / (B || b.vd || b.nal ? tr : 1); if (b.k !== 1) b.zhiv = true; // общую тряску тела снимаем: она сжимала планету как раз в миг победы
    if (vsp > 0) { M.lerp(bel, vsp * z.belee); D.multiplyScalar(1 + vsp * z.yarche); } if (tma > 0) { M.multiplyScalar(1 - tma); D.multiplyScalar(1 - tma); v.oreol.material.opacity *= 1 - tma; }
  }
  function zhdet(z, b, d, S, P, h) { // что планета узнаёт за кадр: решающая искра близко? залп ещё входит?
    const V = z.vdoh, t = pN && !S.itog ? kogda(d, S, P, V) : -1; if (t >= 0) { if (!b.zhdu) { b.zhdu = true; sch.vdohov++; } b.net = 0; b.vdT = Math.max(b.vdT, plav((V.za_s - t) / (V.za_s - V.mret_s))); } else if (b.zhdu && (b.net += h) > V.zhdat_s) { sch.obman++; b.zhdu = false; b.vdT = 0; } // искру сбили по дороге — цель тихо отпускает
    b.vd += (b.vdT - b.vd) * Math.min(1, h / (b.vdT > b.vd ? V.vhod_s : V.otpusk_s)); if (!b.vdT && b.vd < 0.02) b.vd = 0;
    const u = S.t - b.tUd < z.udar.derzh_s ? b.dol : 0; b.ub += (u - b.ub) * Math.min(1, h / (u > b.ub ? 0.03 : z.udar.vozvrat_s)); if (!u && b.ub < 0.02) b.ub = 0;
    const N1 = z.naliv, n = S.t - b.naT < N1.derzh_s ? Math.min(1, Math.sqrt(b.naN / N1.polno)) : 0; b.nal += (n - b.nal) * Math.min(1, h / (n > b.nal ? N1.vhod_s : N1.spad_s)); if (!n && b.nal < 0.02) b.nal = 0;
    b.vsp = b.vsp < 0.05 ? 0 : b.vsp * Math.exp(-h / z.zalp.vspyshka_s);
    const B = b.rask, R = z.raskryt; if (B) { const q = 1 - B.t / R.staroe_s, r = K.radius(d); if (q > 0 && !S.itog) K.teni.blik(d.x - Math.cos(B.a) * r * (1 - q * 0.6), d.y - Math.sin(B.a) * r * (1 - q * 0.6), K.CV[B.byl], r * R.staroe * q, 0.8); if ((B.t += h) >= R.s) b.rask = null; } // прежний цвет вылетает к дальнему от удара краю
  }

  function doletet(w, m) { // бой решён, счёт стоит — искры в полёте на вид долетают до первой планеты и вминают её; гарнизоны и итог не меняются
    const S = K.S(); let L = dolet * (w.sk || K.P().voin.skorost), c = null; for (const d of S.doma) { if (d.id === w.izId || d.vlad === w.vlad && d.id !== w.cel) continue; const px = d.x - w.x, py = d.y - w.y, R = K.radius(d), b = px * w.ux + py * w.uy, h = R * R - (px * px + py * py - b * b); if (b < 0 || h <= 0) continue; const l = Math.max(0, b - Math.sqrt(h)); if (l < L) { L = l; c = d; } }
    if (c) { m.scale.multiplyScalar(0); if (!vletela.has(w.id)) { vletela.add(w.id); const a = Math.atan2(w.y + w.uy * L - c.y, w.x + w.ux * L - c.x), U = K.Z().udar; vmyat(telo(c.id), a, -U.vmyat * U.menya, U.shir, -U.vmyat * U.menya * U.kopit); } } else { m.position.x += w.ux * L; m.position.y += w.uy * L; } }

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
    mash: (d, ug) => { const b = K.Z() && tela[d.id]; return !b || b.rovno || !b.g ? 1 : ug == null ? b.mv : b.mv * b.kraj[((Math.round(ug / DU) % N) + N) % N] + (b.X * Math.cos(ug) + b.Y * Math.sin(ug)) / K.radius(d); }, // размер тела сейчас, с углом — где его край: число и отростки сети держатся за тело
    nalil: d => { const b = K.Z() && tela[d.id]; return !!b && b.naT === K.S().t && b.vzK === 1; }, // этой искрой мой залп налил планету
    tiho: k => { const z = K.Z(); return !!z && z.tiho.includes(k); }, // прежний вид и звук, который тело заменяет
    vystrel(d, tk, n, zalp, igla) { const z = Z(); if (!z) return; const b = telo(d.id), a = Math.atan2(tk.y - d.y, tk.x - d.x), s = Math.min(1, n / z.polno) ** z.stepen; sch.zalpov++;
      b.pk = b.pt = 0; b.za = a; b.zs = 1; b.vsp = s; vmyat(b, a, -mezhdu(z.zalp.vmyat, s), z.zalp.shir); tolknut(b, a + Math.PI, mezhdu(z.zalp.otdacha, s)); zalpN += n; zalpIgla = igla || 0; }, // звук один на жест — в кадре
    sob(e, d) { const z = Z(); if (!z || !d || d.tip === 'zvezda' || e.pog) return; const b = telo(d.id), a = e.x != null ? Math.atan2(e.y - d.y, e.x - d.x) : 0;
      if (e.tip === 'vyhod') { const kor = d.kor, u = e.vlad === 1 && b.za != null ? b.za : kor ? Math.atan2(kor.ty - kor.y0, kor.tx - kor.x0) : null; if (u != null) vmyat(b, u, -z.zalp.iskra * (e.vlad === 1 ? 1 : z.udar.chuzhie), z.zalp.shir); }
      else if (e.tip === 'podmoga' && e.vlad === b.vzK && K.S().t - Math.max(b.vzT, b.naT) < z.naliv.hvost_s) { b.naN++; b.naT = K.S().t; sch.nalito++; vmyat(b, a, -z.naliv.vmyat, z.udar.shir, -z.naliv.vmyat); if (e.vlad === 1) udarN += 1 + 3 * b.nal; } // остаток залпа: масса входит, планета наливается, удары тяжелеют
      else if (e.tip === 'udar' || e.tip === 'podmoga') { const U = z.udar, moj = e.vlad === 1, s = (moj ? U.svoi : d.vlad === 1 ? U.menya : U.chuzhie) * (e.tip === 'podmoga' ? U.podmoga : 1), ur = e.tip === 'podmoga' ? 1 : e.ur || 0; if (!ur) return; if (e.tip === 'udar') { const ost = Math.max(0, e.ost), t = K.S().t; if (t - b.tUd > U.seriya_s) b.n0 = Math.max(1, ost + ur); b.tUd = t; b.dol = 1 - Math.min(1, ost / b.n0); }
        const A = Math.min(U.vmyat_max, U.vmyat * Math.sqrt(ur) * (d.tip === 'hq' ? U.yadro : 1)) * s, tl = U.tolchok * s * Math.min(2, ur); vmyat(b, a, -A, U.shir, -A * U.kopit); if (s > 0 && -(b.x * Math.cos(a) + b.y * Math.sin(a)) < tl * U.kopit) tolknut(b, a + Math.PI, tl); // град искр держит вмятину, но не продавливает тело до числа
        if (moj && s > 0) { udarN += ur; sch.udarov++; } }
      else if (e.tip === 'zahvat') { const C = z.vzyat, s = e.vlad === 1 || e.byl === 1 ? 1 : 0.6; sch.vzyatij++; vmyat(b, a, -C.vmyat * s, 0.8); tolknut(b, a + Math.PI, 0.1 * s); b.m = b.vm = 0; b.rask = { t: 0, a, byl: e.byl || 0, s: Math.min(1, Math.max(b.n0, 1) / z.polno) ** z.stepen * (s < 1 ? z.chuzhoe : 1) }; b.vd = b.vdT = b.ub = b.dol = b.nal = b.naN = 0; b.zhdu = false; b.tUd = b.naT = -9; b.vzT = K.S().t; b.vzK = e.vlad; b.za = null; b.vz = { a, t: 0.02, staryj: b.cv.clone() }; if (e.vlad === 1) { udarN = 0; udarT = K.S().t; grom(z, 'vzyat', d.tip === 'hq' ? 1 : 0); } } },
    telo(v, d, r) { const z = Z(); if (!z || d.tip === 'zvezda') return; const b = telo(d.id);
      if (v.disk.geometry !== b.g) { b.g = b.g || setka(); v.disk.geometry = v.obod.geometry = b.g; if (!v.disk.material.vertexColors) { v.disk.material.vertexColors = true; v.disk.material.needsUpdate = true; } b.rovno = false; }
      v.obod.rotation.z = v.disk.rotation.z; // обод — ровное кольцо: берёт ту же форму
      if (b.vz || b.byl) { b.byl = !!b.vz; cvetVzyat(z, b, v); } if (!b.vz) b.cv.copy(v.disk.material.color); svet(z, b, v, d);
      if (b.zhiv || b.pk || !b.rovno) { vid(z, b, v, r); b.rovno = !b.zhiv && !b.pk; } },
    // Вылет: по правилам искра рождается в середине планеты и до края летит 0,1–0,2 с. На вид первые искры залпа стоят у края в кадре отпускания;
    // запас сходит в ноль за put радиусов или у первой преграды на прямой: у цели искра на своём месте, удар виден в миг удара. opozd — насколько искра вышла позже первой, с.
    iskra(w, m, cvet, opozd) { const z = K.Z(); if (z && dolet && w.sv && w.ux != null) doletet(w, m); const d = z && w.sv && K.S().doma[w.izId]; if (!d || w.ux == null) return; const V = z.vylet, a = 1 - opozd / V.pervye_s, R = K.radius(d), r = (w.x - d.x) * w.ux + (w.y - d.y) * w.uy; if (a <= 0 || r >= R * V.put || Math.abs((w.x - d.x) * w.uy - (w.y - d.y) * w.ux) > R) return;
      let D = R * V.put; const pregrada = (x, y, q) => { const px = x - w.x, py = y - w.y, b = px * w.ux + py * w.uy, h = q * q - (px * px + py * py - b * b); if (b > 0 && h > 0) D = Math.min(D, r + Math.max(0, b - Math.sqrt(h))); };
      for (const c of K.S().doma) if (c !== d) pregrada(c.x, c.y, K.radius(c)); for (const k of K.S().kamni || []) if (!k.R) pregrada(k.cx ?? k.x, k.cy ?? k.y, k.r);
      const s = Math.min(R, D * 0.85) * a * Math.max(0, 1 - Math.max(0, r) / D); m.position.x += w.ux * s; m.position.y += w.uy * s; if (r < R) { const q = plav(((r + s) / R - 0.8) / 0.2), t = K.P().svob.vid.stroj; if (t && t.v_tele) cvet.multiplyScalar(1 + (1 / t.v_tele - 1) * q); } }, // в теле искры приглушены (stroj.v_tele), у края — в полную силу
    kadr(dt, dtR) { const z = Z(), S = K.S(); if (!z || !S) return; const h = Math.min(0.05, dtR), P = K.P(); podlet(S, P, z.vdoh.za_s); if (!S.itog) { dolet = itogT = 0; vletela.clear(); } else if ((itogT += h) < (P.svob.otklik.final ? P.svob.otklik.final.itog_s : 1.3)) dolet += dt; // после взятия Ядра до экрана итога; дальше поле гасит он сам // время настоящее: в миг паузы взятия тело живёт
      for (const d of S.doma) { const b = tela[d.id]; if (!b || d.tip === 'zvezda') continue; zhdet(z, b, d, S, P, h); pricel(z, b, d, h); if (b.vz) b.vz.t += h; if (!b.zhiv) continue; let q = 1; const n = Math.max(1, Math.round(h / SHAG)); for (let i = 0; i < n; i++) q = shag(b, z.telo, h / n); if (q < 0.002) { b.zhiv = false; b.u.fill(0); b.w.fill(0); b.x = b.y = b.vx = b.vy = b.m = b.vm = 0; } }
      if (zalpN) { grom(z, 'zalp', Math.min(1, zalpN / z.polno) ** z.stepen, 1 + 0.2 * zalpIgla); zalpN = 0; }
      if (udarN && (S.t - udarT >= z.zvuk.udar.pauza || S.t < udarT)) { udarT = S.t; grom(z, 'udar', Math.min(1, udarN / 4), 0.95 + 0.1 * (sch.udarov * 0.618 % 1)); udarN = 0; } },
    sdvig: () => [0, 0],
    vid: () => ({ ...sch, zhivyh: Object.values(tela).filter(b => b.zhiv).length }),
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['ae576d8'] = 1;
