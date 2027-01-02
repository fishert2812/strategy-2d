// dom_boi.js — память о том, как сыграна каждая победа похода (дом «Сеть»; АРИЗ design/neon_dom/ariz_rozhdenie_v_dome_2312.md). Из этих строк растёт сеть: dom_rozhd.js.
// Строка пишется один раз, при первой победе, и больше не меняется: место каждой клетки зависит от прежних. Переиграл бой — прибавляется только v, счёт возвратов: клетка крепнет, остальная сеть на месте.
// k — бой, t — секунды, d — наименьшая доля своих сил, z и p — взял и потерял планет, x — с какой стороны поля взятое (−1…1). Чего телефон не знает, того в строке нет.
const K = 'neon_set_boi', okr = v => Math.round(v * 100) / 100, sred = L => L.reduce((s, v) => s + v, 0) / L.length;
const vzyat = hran => { const q = hran(K); return q && Array.isArray(q.L) ? q : { L: [] }; };
// Победа только что: всё берём из самой партии
export function zapisat(hran, k, S, povtor) {
  const q = vzyat(hran), byl = q.L.find(b => b.k === k); if (byl) { byl.v = (byl.v || 0) + 1; hran(K, q); return; } if (povtor) return; /* взят до этой памяти: строку поставит дом, по порядку похода */
  const h = S.oc && S.oc.hod || [], X = S.doma.filter(d => d.vlad === 1 && d.tip !== 'hq').map(d => Math.abs(d.x) < 0.5 ? 0 : Math.sign(d.x)), b = { k, t: okr(S.t), z: S.zahvatov || 0, p: S.poteryano || 0 };
  if (h.length) b.d = okr((1 + Math.min(...h)) / 2); if (X.length) b.x = okr(sred(X)); q.L.push(b); hran(K, q);
}
// Победы, взятые до этой памяти: лучшее время и след сил. Один раз ставим их по порядку похода (vse), дальше только дописываем.
// Ответ — строки тех боёв, что горят сейчас, в порядке побед.
export function sverit(hran, gorit, vse) {
  const q = vzyat(hran), est = new Set(q.L.map(b => b.k)), net = vse.filter(k => k in gorit && !est.has(k));
  if (net.length || !q.g) { const vr = hran('neon_vremya_urovni') || {}, sl = hran('neon_sled_urovni') || {}; for (const k of net) { const b = { k }, s = sl[k] && sl[k].s; if (vr[k]) b.t = okr(vr[k]); if (s && s.length) b.d = okr((1 + Math.min(...s)) / 2); q.L.push(b); }
    if (!q.g) { q.L.sort((a, b) => vse.indexOf(a.k) - vse.indexOf(b.k)); q.g = 1; } hran(K, q); }
  const D = hran('neon_dalshe'), g = D && D.g || {}, dal = Object.keys(gorit).filter(k => /^к\d+$/.test(k) && !est.has(k)); /* поля после похода приехали ссылкой: строк боя у них нет, клетки ставим по времени */ if (dal.length) { for (const k of dal) { const z = +k.slice(1); q.L.push({ k, ...(D && D.L && D.L[z] ? { t: okr(D.L[z]) } : {}), mir: z % 5, zol: g[z] ? 0 : 1 }); } hran(K, q); }
  return q.L.filter(b => b.k in gorit);
}
