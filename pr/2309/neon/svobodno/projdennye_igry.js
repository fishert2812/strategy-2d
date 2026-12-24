// projdennye_igry.js — хозяин экрана «Пройденные бои», первый выпуск (вид и касания — ekran_projdennye.js; описание игры, 07_pohod, раздел 7).
// Листаются бои похода от 1 до того, куда ведёт «Играть». Взятый бой стоит взятым: все планеты мои. Повтор взятого боя поход не трогает.
// o: { K — ekran_projdennye.json, yaz, vzyato() — сколько боёв похода взято, konec() — поход пройден, pole(n) → { doma: [{ x, y, r, vlad }] } — поле боя n в миг начала,
//   luchshee(n) → секунды | 0, zhdet() — недоигранный бой похода ждёт, igrat() — то же, что «Играть» на главном, otkryt(k?) — k: номер боя, с итога которого пришли, boj(n) — повтор взятого боя n, domoj(), zvon() — тихий щелчок }
import { sozdat } from './ekran_projdennye.js?b=5f805c9';
export const V_SEKTORE = 16, BOEV = 80;
// Номер боя → сектор, страж ли это, сколько взято в его секторе
export const mestoBoya = (n, vzyato) => { const s = Math.ceil(n / V_SEKTORE); return { sektor: s, strazh: n % V_SEKTORE === 0, vzyato: Math.max(0, Math.min(V_SEKTORE, vzyato - (s - 1) * V_SEKTORE)), iz: V_SEKTORE }; };
// На каком бою открыть экран: с итога — на том, с которого пришли (k), иначе на том, куда ведёт «Играть», а после похода — на последнем
export const nachalo = (k, sled, posl) => Number.isInteger(k) && k >= 1 && k <= posl ? k : sled || posl;
export const mmss = t => { const r = Math.round(t); return Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0'); };
export function sozdatProjdennye(o) {
  let E = null, n = 1, zanyat = false; const polya = {};
  const posl = () => Math.min(BOEV, o.vzyato() + (o.konec() ? 0 : 1)), sled = () => o.konec() ? 0 : o.vzyato() + 1; // sled — бой, куда ведёт «Играть»; после похода такого нет
  const pole = k => { if (!polya[k]) { let p = null; try { p = o.pole(k); } catch (_) {} polya[k] = p || { doma: [] }; } const vzyat = k <= o.vzyato(); return { doma: polya[k].doma.map(d => ({ x: d.x, y: d.y, r: d.r, vlad: vzyat ? 1 : d.vlad })) }; };
  const sost = () => { const m = mestoBoya(n, o.vzyato()), t = n <= o.vzyato() ? o.luchshee(n) : 0; return { sektor: m.sektor, vzyato: m.vzyato, iz: m.iz, boj: n, luchshee: t ? mmss(t) : '', strazh: m.strazh, zhdet: n === sled() && o.zhdet(), sotretsya: null, pervyj: n <= 1, posl: n >= posl(), pole: pole(n) }; };
  const vid = () => { if (E) E.vid(sost()); };
  function kasanie(chto) { if (zanyat) return;
    if (chto === 'nazad') { E.zakryt(); o.domoj(); return; }
    if (chto === 'sled' || chto === 'pred') { const k = Math.max(1, Math.min(posl(), n + (chto === 'sled' ? 1 : -1))); if (k !== n) { n = k; o.zvon(); vid(); } return; }
    if (chto === 'glav') { zanyat = true; const k = n; E.vhod(() => { zanyat = false; E.zakryt(); if (k === sled()) o.igrat(); else o.boj(k); }); } }
  return { otkryt(k) { if (!E) E = sozdat({ K: o.K, yaz: o.yaz, kasanie }); zanyat = false; n = nachalo(k, sled(), posl()); vid(); }, idet: () => !!E && E.otkryt(), zakryt() { if (E) E.zakryt(); }, sost: () => ({ n, ...sost() }) };
}
;(globalThis.__sb || (globalThis.__sb = {}))['5f805c9'] = 1;
