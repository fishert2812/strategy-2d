// «Сердце» (23.12, design/neon_svobodno/ariz_serdce_2312.md): Ядро того, у кого меньше планет, растёт быстрее (sim.js → dogon), и это видно на нём самом.
// Внутри Ядра от середины к краю копится жар его цвета: дошёл до края — число прибавило, Ядро толкнулось. Чем больше отставание, тем ярче и чаще. Нет отставания, Сжатие или потолок — Ядро спокойно.
// Новых фигур и летящих частиц нет: поток к Ядру слепые принимали за перестрелку. Правил модуль не меняет. Числа — svob.dogon.serdce; раздела нет — вид прежний.
import { dogon, osadaRost, szhatie } from './sim.js?b=30e6062';

export const vkl = P => !!(P && P.svob && P.svob.dogon && P.svob.dogon.vkl && P.svob.dogon.serdce);
// Во сколько раз Ядро d сейчас растёт быстрее обычного, с вычетом осады: жар не обещает лишнего; 1 — как обычно или не растёт вовсе.
export const mnozhitel = (S, P, d) => d.tip !== 'hq' || !d.vlad || S.itog || d.n >= P.doma.hq.potolok || szhatie(P, (S.zhdet ? 0 : S.t - (S.tObmen || S.tSon || 0))) > 0 ? 1 : dogon(S, P, d.vlad) * osadaRost(S, P, d);

const NOL = { s: 0, zh: 0, f: 0 };
// z — память Ядра. n — сколько искр в нём (дробное), v — сколько искр в секунду оно растит. Возвращает zh — жар 0…1, f — сколько жар успел накопить до следующей искры, s — толчок тела, когда искра готова.
// Жар копится вместе с числом: дорос до края — число прибавило. Быстрее hz_max раз в секунду не бьётся: тогда один удар на две искры и больше.
export function shag(z, m, n, v, dt, V) {
  const cel = Math.min(1, Math.max(0, m - 1) / (V.polno - 1)); z.zh = (z.zh || 0) + (cel - (z.zh || 0)) * Math.min(1, dt / V.plavno_s); if (z.zh < 0.02) return NOL;
  const k = Math.max(1, Math.ceil(v / V.hz_max)), f = (n / k) % 1; if (Math.floor(n / k) > Math.floor((z.n ?? n) / k)) z.t = 1; z.n = n; z.t = Math.max(0, (z.t || 0) - dt / V.tolchok_s);
  return { zh: z.zh, f, s: V.razmer * z.t * z.t };
}
export function sozdat(GS, K) { // GS: THREE, scene, holst; K: S(), P(), radius(d), CV
  let par = null, z = {}, o = {}, ug = {}, map = null;
  const ugol = id => { // жар внутри тела: круг, светлый к краю — белое число на нём читается
    if (ug[id]) return ug[id]; const T = GS.THREE; map = map || GS.holst(128, 128, (g, w) => { const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); for (const [p, c, a] of [[0, 150, 1], [0.6, 175, 1], [0.86, 255, 1], [1, 255, 0]]) q.addColorStop(p, `rgba(${c},${c},${c},${a})`); g.fillStyle = q; g.fillRect(0, 0, w, w); });
    const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false })); m.frustumCulled = false; GS.scene.add(m); return ug[id] = m; };
  return {
    kadr(dt) {
      const S = K.S(), P = K.P(); o = {}; for (const id in ug) ug[id].visible = false; if (!vkl(P) || !S) return; if (par !== S) { par = S; z = {}; } const V = P.svob.dogon.serdce;
      for (const d of S.doma) { if (d.tip !== 'hq' || !d.vlad) continue; const m0 = mnozhitel(S, P, d), q = z[d.id] || (z[d.id] = {}), u = o[d.id] = shag(q, m0, d.n, P.doma.hq.rost * m0 * (d.vlad === 2 && S.hod2 || 1), Math.min(dt, 0.1), V); if (!u.zh) continue;
        const m = ugol(d.id); m.visible = true; m.renderOrder = V.poryadok; m.position.set(d.x, d.y, 0); m.scale.setScalar(K.radius(d) * (1 + u.s) * (V.r[0] + (V.r[1] - V.r[0]) * u.f)); m.material.color.setHex(K.CV[d.vlad]); m.material.opacity = Math.min(1, V.yarko * (0.35 + 0.65 * u.zh)); }
    },
    udar: d => o[d.id] || NOL,
    vid: () => Object.fromEntries(Object.entries(z).map(([id, q]) => [id, +(q.zh || 0).toFixed(2)])),
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['30e6062'] = 1;
