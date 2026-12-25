// Вид «Портала-пушки» (правило — vertushka.js, числа — neon.json → svob.vertushka.vid).
// У выхода по кругу идёт яркое дуло со снопом света. Палец на портале — сноп пары тянется туда, куда придёт залп. Залп вышел — сноп замирает и гаснет.
import { ugol, zaryad } from './vertushka.js?b=60cf136';
export function sozdat({ THREE, holst }, c) { // c: S(), P(), list(map, порядок) — лист света, svet — картинка мягкого света, CV, BELYJ
  let snop = null, chas = 0, Sb = null, vidno = false; const listy = [], vyshli = new Map(), pric = new Map(); // vyshli: выход → последний залп; pric: выход → прицел этого кадра
  // Сноп света, как у маяка: у дула узкий и яркий, дальше шире, к концу сходит на нет языком света; края мягкие, по середине белая жила. Рисуется один раз.
  const Tsnop = () => snop || (snop = holst(256, 64, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / (w - 1), v = (y + 0.5) / h * 2 - 1, sh = Math.min(0.3 + 0.6 * u, (1 - u) * 1.7) + 0.02 /* остриё показывает, куда смотрит */, r = Math.abs(v) / sh, a = Math.max(0, Math.min(1, (1 - r) * 1.8)) * (0.55 + 0.45 * Math.exp(-r * r * 9)) * (1 - u) ** 0.35 * Math.min(1, u * 20), k = (y * w + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = a * 255; } g.putImageData(im, 0, 0); }));
  const cvet = h => parseInt(h.slice(1), 16);
  const nabor = i => listy[i] || (listy[i] = { snop: c.list(Tsnop(), 6), dulo: c.list(c.svet, 7), krug: krug(), yadro: c.list(c.svet, 7), sila: 0, dl: 0 });
  // Заряд виден на самом портале: за дулом тянется светлый хвост, полный портал — замкнутое кольцо. Кольцо одно, показываем его часть.
  const DOL = 72, krug = () => { const POL = [[0.86, 0], [1, 1], [1.16, 0]] /* радиус и яркость: края тают */, ps = [], cv = [], ix = []; for (let i = 0; i <= DOL; i++) for (const [r, y] of POL) { const u = i / DOL * Math.PI * 2, v = y * (0.12 + 0.88 * (i / DOL) ** 1.5); ps.push(Math.cos(u) * r, Math.sin(u) * r, 0); cv.push(v, v, v); }
    for (let i = 0; i < DOL; i++) for (const j of [0, 1]) { const k = i * 3 + j; ix.push(k, k + 1, k + 3, k + 1, k + 4, k + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cv, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })); m.renderOrder = 6; c.scene.add(m); return m; };
  const vse = (n, v) => { n.snop.visible = n.dulo.visible = n.yadro.visible = n.krug.visible = v; };
  const est = () => { const P = c.P(), V = P && P.svob && P.svob.vertushka; return V && V.vkl ? V : null; };
  return {
    // прицел прошёл сквозь портал: L — луч (sim.js → luch), w.vert — выход, w.vug — куда он выпустит залп
    pricel(L, vlad) { const w = L && L.w; if (!est() || !w || w.vert == null) return; const q = c.S().portaly[w.vert]; pric.set(w.vert, { ug: w.vug, dl: Math.hypot(w.x - q.x, w.y - q.y), popal: L.konec === 'dom' && c.S().doma[L.dom].vlad !== vlad, vlad }); },
    kadr(dt) { const V = est(), S = c.S(); chas += dt; if (!V || !S || !S.portaly) { if (vidno) for (const n of listy) if (n) vse(n, false); vidno = false; pric.clear(); return; } if (S !== Sb) { Sb = S; vyshli.clear(); } vidno = true;
      const Z = V.vid, R = c.P().svob.portal.r, B = c.bot(); if (B && B.L && B.L.w && B.L.w.vert != null && !pric.has(B.L.w.vert)) this.pricel(B.L, 2); /* соперник целится сквозь портал: его луч виден заранее */ for (const w of S.voiny) if (w.vert != null && !w.ubit) vyshli.set(w.vert, { ug: w.vug, t: chas, vlad: w.vlad });
      for (let i = 0; i < Math.max(listy.length, S.portaly.length); i++) { const q = S.portaly[i], n = nabor(i); if (!q) { vse(n, false); continue; }
        const a = ugol(V, q, S.t), p = pric.get(i), z = vyshli.get(i), gas = z ? Math.max(0, 1 - (chas - z.t) / Z.gasnet_s) : 0, u = p ? p.ug : a, cel = p ? 1 : 0, zr = zaryad(V, q, S.t), za = Math.max(gas, Z.pusto[1] + (1 - Z.pusto[1]) * zr), zk = Math.max(gas, Z.pusto[0] + (1 - Z.pusto[0]) * zr); /* заряд виден: пустое дуло маленькое и тусклое, полное горит */
        n.sila += (cel - n.sila) * Math.min(1, dt / Z.plavno_s); n.dl += ((p ? p.dl - R : Z.dlina * zk) - n.dl) * Math.min(1, dt / Z.plavno_s);
        const us = p ? p.ug : gas > 0 ? z.ug : u, hex = p ? c.CV[p.vlad] : gas > 0 ? c.CV[z.vlad] : c.BELYJ, svoj = p || gas > 0 ? hex : cvet(c.P().svob.vid.portal[q.cv || 0]) /* в покое клин цвета своей пары: видно, чей это луч */, dl = Math.max(0.3, n.dl), cx = Math.cos(us), cy = Math.sin(us), ya = Z.yarko[0] * za + (p && p.popal ? Z.yarko[2] : Z.yarko[1]) * n.sila + gas * Z.yarko[3];
        n.snop.visible = true; n.snop.renderOrder = p || gas > 0 ? 6 : Z.sloj_pokoj; /* в покое клин уходит под планету и не спорит с её числом */ n.snop.position.set(q.x + cx * (R * 0.8 + dl / 2), q.y + cy * (R * 0.8 + dl / 2), 0); n.snop.rotation.z = us; n.snop.scale.set(dl, Z.shir[0] + dl * (Z.shir[1] + (Z.shir[2] - Z.shir[1]) * n.sila), 1); /* под прицелом луч длинный: раскрыв уже, чтобы не обещал попасть во всё вокруг */ n.snop.material.color.setHex(svoj); n.snop.material.opacity = Math.min(1, ya);
        n.krug.visible = true; n.krug.position.set(q.x, q.y, 0); n.krug.scale.setScalar(R * Z.orbita); n.krug.rotation.z = us; const d0 = Math.round(DOL * (1 - zr)); n.krug.geometry.setDrawRange(d0 * 12, (DOL - d0) * 12); n.krug.material.color.setHex(hex); /* заряд белым: на цветном кольце видно, сколько накоплено */ n.krug.material.opacity = zr < 1 ? Z.krug[0] : Z.krug[1];
        const dx = q.x + Math.cos(us) * R * Z.orbita, dy = q.y + Math.sin(us) * R * Z.orbita, k = (1 + 0.5 * n.sila + gas) * zk; for (const [m, r, h, o] of [[n.dulo, Z.dulo[0] * k, hex, Z.dulo[2]], [n.yadro, Z.dulo[1] * k, c.BELYJ, 1]]) { m.visible = true; m.position.set(dx, dy, 0); m.scale.setScalar(r); m.material.color.setHex(h); m.material.opacity = o * za; } }
      pric.clear(); },
    sost: () => ({ vyhody: listy.filter(Boolean).length, vidno, vyshlo: vyshli.size }),
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['60cf136'] = 1;
