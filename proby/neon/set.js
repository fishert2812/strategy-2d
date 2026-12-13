// Живая сеть поля «Неона»: только вид, правил не трогает. Планеты — узлы, между соседями тянутся светящиеся нити,
// по нитям бегут сигналы. Нить между двумя твоими узлами горит твоим цветом: видно, как растёт твоя сеть.
// Летать можно куда угодно: нити не дороги, а свет. Числа — neon.json (set). Всё рисуется одной сеткой треугольников.
// отросток в сторону связи (ближе угла mimo) остаётся коротким — связь не спутать с отростком
export const vdolSvyazi = (f, svyazi, mimo) => mimo && svyazi.some(a => Math.abs(Math.atan2(Math.sin(f - a), Math.cos(f - a))) < mimo) ? 0.25 : 1;
export function sozdatSet(THREE, scene, Tnit, V) {
  const MAXQ = V.kvadratov, pos = new Float32Array(MAXQ * 12), uv = new Float32Array(MAXQ * 8), col = new Float32Array(MAXQ * 12), idx = new Uint16Array(MAXQ * 6);
  for (let q = 0; q < MAXQ; q++) { uv.set([0, 1, 0, 0, 1, 1, 1, 0], q * 8); idx.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4 + 2, q * 4 + 1, q * 4 + 3], q * 6); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: Tnit, vertexColors: true, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
  mesh.renderOrder = 2; mesh.frustumCulled = false; scene.add(mesh);
  let nq = 0;
  const quad = (ax, ay, bx, by, t, ca, ka, cb, kb) => { // отрезок нити толщиной t: цвет ca яркости ka у начала, cb яркости kb у конца
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy); if (nq >= MAXQ || L < 1e-5) return; const nx = -dy / L * t / 2, ny = dx / L * t / 2, p = nq * 12;
    pos[p] = ax + nx; pos[p + 1] = ay + ny; pos[p + 3] = ax - nx; pos[p + 4] = ay - ny; pos[p + 6] = bx + nx; pos[p + 7] = by + ny; pos[p + 9] = bx - nx; pos[p + 10] = by - ny;
    for (let i = 0; i < 2; i++) for (let k = 0; k < 3; k++) { col[p + i * 3 + k] = ca[k] * ka; col[p + 6 + i * 3 + k] = cb[k] * kb; } nq++; };
  const rgb = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255], sm = (a, b, s) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s];
  const BEL = [1, 1, 1], fon = []; // дальние нити космической паутины: тёплые и холодные, еле видны
  for (let i = 0; i < V.fon.n; i++) { const x = (Math.random() * 2 - 1) * 5.2, y = (Math.random() * 2 - 1) * 9, f = Math.random() * 6.283, L = V.fon.dlina[0] + Math.random() * (V.fon.dlina[1] - V.fon.dlina[0]);
    fon.push({ x0: x - Math.cos(f) * L / 2, y0: y - Math.sin(f) * L / 2, x1: x + Math.cos(f) * L / 2, y1: y + Math.sin(f) * L / 2, k: (Math.random() * 2 - 1) * 0.35, f: Math.random() * 7, c: rgb(V.fon.cveta[i % V.fon.cveta.length]) }); }
  let rebra = [], bylS = null, bylN = 0, zov = null, zovDoshel = false; const vozr = new WeakMap(); /* zov — волна света по нитям от узла к узлу (блок 5, 5.8) */
  const tochka = (ax, ay, bx, by, k, s) => { const mx = (ax + bx) / 2 - (by - ay) * k, my = (ay + by) / 2 + (bx - ax) * k, u = 1 - s; return [u * u * ax + 2 * u * s * mx + s * s * bx, u * u * ay + 2 * u * s * my + s * s * by]; };
  function sobrat(S) { // у каждого узла нити к ближайшим соседям; старые нити остаются, новые проявляются
    const byli = new Map(rebra.map(e => [e.a + '_' + e.b, e])), nov = [], est = new Set();
    for (const d of S.doma) { const sos = S.doma.filter(q => q !== d).map(q => [Math.hypot(q.x - d.x, q.y - d.y), q]).sort((p, q) => p[0] - q[0]).slice(0, S.doma.length > V.mnogo ? V.sosedej_mnogo : V.sosedej);
      for (const [L, q] of sos) { if (L > V.daleko) continue; const a = Math.min(d.id, q.id), b = Math.max(d.id, q.id), kl = a + '_' + b; if (est.has(kl)) continue; est.add(kl);
        nov.push(byli.get(kl) || { a, b, k: ((a * 7 + b * 13) % 4 - 1.5) / 1.5 * V.izgib, f: (a * 3 + b * 5) % 7, al: 0, rost: bylN > 0 && b >= bylN ? 0 : 1, pulsT: Math.random() * 3 + (V.puls.tiho_s || 0), puls: null }); } }
    rebra = nov; bylN = S.doma.length; }
  function put(S, ot, k) { const D = new Map([[ot, 0]]), iz = new Map(), ost = new Set(S.doma.map(d => d.id)); // кратчайший путь по нитям (Дейкстра по длине нитей)
    while (ost.size) { let u = -1, m = Infinity; for (const id of ost) if ((D.get(id) ?? Infinity) < m) { m = D.get(id); u = id; } if (u < 0 || u === k) break; ost.delete(u);
      for (const e of rebra) { const v = e.a === u ? e.b : e.b === u ? e.a : -1; if (v < 0 || !ost.has(v) || !S.doma[v]) continue; const L = m + Math.hypot(S.doma[v].x - S.doma[u].x, S.doma[v].y - S.doma[u].y); if (L < (D.get(v) ?? Infinity)) { D.set(v, L); iz.set(v, u); } } }
    if (!iz.has(k)) return null; const p = [k]; while (p[0] !== ot) p.unshift(iz.get(p[0])); return p; }
  return { zov(S, ot, k) { if (!V.zov || !rebra.length) return false; const p = put(S, ot, k); if (!p || p.length < 2) return false; zov = { put: p, i: 0, s: 0 }; zovDoshel = false; return true; }, zovIdet: () => !!zov, zovStoj() { zov = null; zovDoshel = false; }, zovDoshel() { const d = zovDoshel; zovDoshel = false; return d; }, zovPut: () => zov ? zov.put.slice() : null, zovGde: () => zov && zov.gde ? zov.gde : null,
    obnovit(S, P, chas, dt, CV, rad = () => 0.8) {
    nq = 0; if (!S || !P.set) { mesh.visible = false; return; } mesh.visible = true;
    if (S !== bylS) { rebra = []; bylS = S; bylN = -1; } if (S.doma.length !== bylN) sobrat(S);
    const C = CV.map(rgb), n = V.segmentov, U = P.set.usiki, U0 = U;
    if (!P.pautina) for (const q of fon) { const k = q.k + Math.sin(chas * 0.23 + q.f) * 0.05; let p = [q.x0, q.y0]; for (let i = 1, m = V.fon.segmentov; i <= m; i++) { const z = tochka(q.x0, q.y0, q.x1, q.y1, k, i / m), ya = V.fon.yarko * Math.sin(Math.PI * (i - 1) / m), yb = V.fon.yarko * Math.sin(Math.PI * i / m); quad(p[0], p[1], z[0], z[1], V.fon.tolsh, q.c, ya, q.c, yb); p = z; } }
    for (const e of rebra) { const A = S.doma[e.a], B = S.doma[e.b]; if (!A || !B) continue; e.al = Math.min(1, e.al + dt / V.proyavlenie_s); if (!U) e.rost = 1; else if (e.rost < 1) { e.rost = Math.min(1, e.rost + dt / U.rost_s); e.al = 1; }
      const svoya = A.vlad && A.vlad === B.vlad, ka = (svoya ? V.yarko : A.vlad ? V.svoj_konec : V.tusklo) * e.al, kb = (svoya ? V.yarko : B.vlad ? V.svoj_konec : V.tusklo) * e.al, ca = C[A.vlad], cb = C[B.vlad];
      const k = e.k + Math.sin(chas * 0.6 + e.f) * V.kachanie, T = s => tochka(A.x, A.y, B.x, B.y, k, s); let p = T(0);
      for (let i = 1; i <= n; i++) { const s0 = (i - 1) / n; if (s0 >= e.rost) break; const s1 = Math.min(i / n, e.rost), z = T(s1), c0 = sm(ca, cb, s0), c1 = sm(ca, cb, s1), y0 = ka + (kb - ka) * s0, y1 = ka + (kb - ka) * s1;
        quad(p[0], p[1], z[0], z[1], V.oreol, c0, y0 * V.oreol_yarko, c1, y1 * V.oreol_yarko); quad(p[0], p[1], z[0], z[1], V.tolsh, sm(c0, BEL, 0.35), y0, sm(c1, BEL, 0.35), y1); p = z; }
      if (e.rost < 1) { const q = T(Math.max(0, e.rost - 0.12)); quad(q[0], q[1], p[0], p[1], U.iskra, BEL, 0, BEL, 1); continue; } // растущий кончик нити светится
      if (e.puls) { const u = e.puls; u.s += dt * V.puls.skorost / Math.max(1, Math.hypot(B.x - A.x, B.y - A.y)); if (u.s >= 1 + V.puls.dlina) e.puls = null; else { const s1 = Math.min(1, u.s), s0 = Math.max(0, u.s - V.puls.dlina), q0 = T(u.obr ? 1 - s0 : s0), q1 = T(u.obr ? 1 - s1 : s1), bl = V.puls.belee ?? 1, c = svoya ? sm(ca, BEL, 0.5 * bl) : sm(sm(ca, cb, u.obr ? 1 - s1 : s1), BEL, bl), cs = sm(c, BEL, bl), y = (svoya ? V.puls.yarko : V.puls.yarko_nichej) * e.al;
          quad(q0[0], q0[1], q1[0], q1[1], V.puls.oreol, c, 0, c, y * 0.5); quad(q0[0], q0[1], q1[0], q1[1], V.puls.tolsh, cs, 0, cs, y); } } /* сигнал цветом нити (belee — доля белого): украшение тише отрядов */
      else if ((e.pulsT -= dt) <= 0) { const R = svoya ? V.puls.pauza_svoya : V.puls.pauza_nichya; e.pulsT = R[0] + Math.random() * (R[1] - R[0]); e.puls = { s: 0, obr: svoya ? B.n > A.n : Math.random() < 0.5 }; } } // по своей нити сигнал идёт от полного узла к пустому
    if (zov && V.zov) { const Z = V.zov, a = zov.put[zov.i], b = zov.put[zov.i + 1], e = rebra.find(q => (q.a === a && q.b === b) || (q.a === b && q.b === a)), A = e && S.doma[e.a], B = e && S.doma[e.b];
      if (!e || !A || !B) zov = null; else { const obr = e.a !== a, k = e.k + Math.sin(chas * 0.6 + e.f) * V.kachanie, T = s => tochka(A.x, A.y, B.x, B.y, k, obr ? 1 - s : s), c = sm(C[1], BEL, Z.belee), m = 4; /* belee 1 — белый свет подсказки */
        zov.s += dt * Z.skorost / Math.max(1, Math.hypot(B.x - A.x, B.y - A.y)); const s1 = Math.min(1, zov.s), s0 = Math.max(0, zov.s - Z.dlina); let p = T(s0); zov.gde = T(s1);
        for (let i = 1; i <= m; i++) { const u = s0 + (s1 - s0) * i / m, z = T(u), y0 = (i - 1) / m, y1 = i / m; quad(p[0], p[1], z[0], z[1], Z.oreol, c, y0 * Z.yarko * 0.5, c, y1 * Z.yarko * 0.5); quad(p[0], p[1], z[0], z[1], Z.tolsh, sm(c, BEL, 0.5), y0 * y0 * Z.yarko, sm(c, BEL, 0.5), y1 * y1 * Z.yarko); p = z; }
        if (zov.s >= 1) { zov.i++; zov.s = 0; if (zov.i >= zov.put.length - 1) { zov = null; zovDoshel = true; } } } } /* волна зова: яркая капля света проходит нить за нитью по кратчайшему пути — живая сеть ведёт к цели, без стрелок */
    if (V.most) for (const A of S.doma) { if (A.tip !== 'chervo' || !(A.para > A.id)) continue; const B = S.doma[A.para], M = V.most, ca = C[A.vlad], cb = C[B.vlad], m = M.segmentov, L = Math.hypot(B.x - A.x, B.y - A.y) || 1, nx = -(B.y - A.y) / L, ny = (B.x - A.x) / L; // мост червоточины: две жилы вьются друг вокруг друга через всё поле, по ним бегут огни
      if (A.mostK == null || A.mostN !== S.doma.length) { let luch = -1; for (const k of M.izgiby) { let mn = 9; for (let i = 1; i < 12; i++) { const z = tochka(A.x, A.y, B.x, B.y, k, i / 12); for (const d of S.doma) if (d !== A && d !== B) mn = Math.min(mn, Math.hypot(d.x - z[0], d.y - z[1])); } if (Math.abs(tochka(A.x, A.y, B.x, B.y, k, 0.5)[0]) <= M.kraj && mn > luch + 1e-6) { luch = mn; A.mostK = k; } } A.mostN = S.doma.length; } // изгиб выбран так, чтобы нить шла подальше от чужих планет и не уходила за край
      const zhivaya = A.vlad || B.vlad ? 1 : M.nichej, tA = A.skT == null ? -9 : A.skT, tB = B.skT == null ? -9 : B.skT, pr = M.pryzhok_s ? (chas - Math.max(tA, tB)) / M.pryzhok_s : 9, vsp = pr >= 0 && pr < 1 ? 1 - pr : 0, fr = tA >= tB ? pr : 1 - pr, bl = M.belee ?? 0.5; /* в покое связь тихая; в миг прыжка по ней от входа к выходу бежит яркий свет */ for (let zh = 0; zh < 2; zh++) { let p = null; for (let i = 0; i <= m; i++) { const s = i / m, z = tochka(A.x, A.y, B.x, B.y, A.mostK, s), okno = Math.sin(Math.PI * s), vit = Math.sin(s * M.vitkov * 6.283 + chas * 0.7 + zh * Math.PI) * M.razlet * okno, q = [z[0] + nx * vit, z[1] + ny * vit, s];
          if (p) { const beg = u => 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin((u * M.voln - chas * M.skorost + zh * 0.5) * 6.283), 3), sv = u => vsp ? M.yarko_pryzhok * (0.25 * vsp + Math.exp(-Math.pow((u - fr) * 6, 2))) : 0, y0 = Math.min(1, M.yarko * beg(p[2]) * zhivaya + sv(p[2])), y1 = Math.min(1, M.yarko * beg(s) * zhivaya + sv(s)), t = M.tolsh * (0.6 + 0.8 * Math.abs(Math.sin(s * 9 + zh * 2 + A.id))), c0 = sm(ca, cb, p[2]), c1 = sm(ca, cb, s);
            quad(p[0], p[1], q[0], q[1], M.oreol, c0, y0 * 0.3, c1, y1 * 0.3); quad(p[0], p[1], q[0], q[1], t * (1 + vsp), sm(c0, BEL, bl), y0, sm(c1, BEL, bl), y1); } p = q; } } }
    // живой узел (P.neyron): отростки длиннее, толще у тела и ветвятся
    if (U0) { const U = P.neyron && P.neyron.usiki ? { ...U0, ...P.neyron.usiki } : U0, m = S.doma.length > V.mnogo ? U.n_mnogo : U.n; for (const d of S.doma) { const c = C[d.vlad], r = rad(d), ya = d.vlad ? U.yarko : U.yarko_nichej, vz = vozr.get(d) ?? (vozr.set(d, bylS === S && S.t > 1 ? 0 : 1), vozr.get(d)), k = Math.min(1, vz + dt / U.rost_s); vozr.set(d, k); // усики: узел — сгусток, из которого растут отростки
      const svyazi = U.mimo ? rebra.filter(e => e.a === d.id || e.b === d.id).map(e => { const q = S.doma[e.a === d.id ? e.b : e.a]; return q ? Math.atan2(q.y - d.y, q.x - d.x) : 99; }) : [];
      for (let j = 0; j < m; j++) { const h = (d.id * 7 + j * 13) % 17 / 17, f = j / m * 6.283 + h * 1.3 + Math.sin(chas * 0.5 + d.id + j) * U.kachanie, L = (U.dlina[0] + (U.dlina[1] - U.dlina[0]) * h) * vdolSvyazi(f, svyazi, U.mimo), zg = (h - 0.5) * U.izgib; let px = d.x + Math.cos(f) * r * 0.82, py = d.y + Math.sin(f) * r * 0.82;
        for (let i = 1; i <= U.segmentov; i++) { const t = i / U.segmentov * k, ff = f + zg * t, zx = d.x + Math.cos(ff) * (r * 0.82 + L * t), zy = d.y + Math.sin(ff) * (r * 0.82 + L * t), y0 = ya * (1 - (i - 1) / U.segmentov), y1 = ya * (1 - i / U.segmentov); quad(px, py, zx, zy, U.tolsh * (1 - (U.suzh || 0.6) * i / U.segmentov), c, y0, c, y1);
          if (U.konchik && i === U.segmentov) quad(zx - Math.cos(ff) * 0.12, zy - Math.sin(ff) * 0.12, zx, zy, U.konchik, BEL, 0, c, y1 + U.yarko * 0.6); // светящийся кончик
          if (U.vetka && (U.vetki || [0.5]).some(q => i === Math.round(U.segmentov * q))) { const fv = ff + (h > 0.5 ? 1 : -1) * U.vetka, Lv = L * 0.45 * k; quad(zx, zy, zx + Math.cos(fv) * Lv * 0.5, zy + Math.sin(fv) * Lv * 0.5, U.tolsh * 0.35, c, y1, c, y1 * 0.5); quad(zx + Math.cos(fv) * Lv * 0.5, zy + Math.sin(fv) * Lv * 0.5, zx + Math.cos(fv + zg * 0.3) * Lv, zy + Math.sin(fv + zg * 0.3) * Lv, U.tolsh * 0.2, c, y1 * 0.5, c, 0); }
          px = zx; py = zy; } } } }
    g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.setDrawRange(0, nq * 6);
  }, rebra: () => rebra };
}
