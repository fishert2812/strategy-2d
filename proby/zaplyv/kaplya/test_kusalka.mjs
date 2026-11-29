// Сторож «Кусалки» по местам «Капли» (задание kolonia_eda_boy.md Ш38, 12.6): node proby/zaplyv/kaplya/test_kusalka.mjs.
// Бот плывёт носом на цель, кусает, его отбрасывает, плывёт снова. Прижатая (не вертится) цель прокушена за 3,5–9 с; цель, что вертится и подставляет
// разные места, прокушена дольше (в 1,4 раза и больше), но не дольше 16 с: партия пальцем 29.11 показала, что иначе в открытой воде не прокусить никого.
// Самопроверка: прежние правила (без раны-прицела, заживает сразу) — вертящуюся не прокусить, судья краснеет.
import fs from 'fs'; import * as kus from './kusalka.js';
const KAP = JSON.parse(fs.readFileSync(new URL('./kaplya.json', import.meta.url))), K = KAP.kusalka, DT = 1 / 30;
let bad = 0; const check = (n, e) => { console.log((e ? '  ПРОВАЛ ' : '  ок ') + n + (e ? ': ' + e : '')); if (e) bad++; };
const rnd = s => () => ((s = (s * 16807) % 2147483647) / 2147483647); const radius = m => 13 * Math.sqrt(m);
function opyt(K0, vert, seed) { const q = { x: 0, y: 0, a: 0, m: 2 }, a = { x: -60, y: 0, a: 0, m: 2 }, w = { me: [a], pseudos: [q], genes: { kusalka: true }, stats: { time: 0 } }, S = kus.sozdat(), r = rnd(seed);
  for (let t = 0; t < 30; t += DT) { w.stats.time = t; q.a += vert * DT; const dx = q.x - a.x, dy = q.y - a.y, d = Math.hypot(dx, dy); a.a = Math.atan2(dy, dx); if (d > radius(2) * 2 + 1) { a.x += dx / d * 120 * DT; a.y += dy / d * 120 * DT; }
    for (const e of kus.shag(S, w, DT, K0, [['sopernica', 'pseudos']], radius, r)) if (e[0] === 'proryv') return t; }
  return null; }
const med = A => A.sort((x, y) => (x ?? 99) - (y ?? 99))[A.length >> 1];
const sud = K0 => { const pr = [], vr = []; for (let s = 1; s <= 15; s++) { pr.push(opyt(K0, 0, s * 7)); vr.push(opyt(K0, 2.5, s * 7)); }
  const m = med(pr), v = med(vr); if (m == null || m < 3.5 || m > 9) return `прижатую прокусил за ${m == null ? "—" : m.toFixed(1)} с, а нужно 3,5–9`;
  if (v == null || v > 16) return `вертящуюся прокусил за ${v == null ? '—' : v.toFixed(1)} с, а пальцем в открытой воде нужно не дольше 16`;
  if (v < m * 1.4) return `вертящуюся прокусил за ${v.toFixed(1)} с — почти как прижатую (${m.toFixed(1)} с): прижимать незачем`; return ''; };
check('test_kusalka_mesta: прижатую цель прокусил за 3,5–9 с, вертящуюся в открытой воде дольше, но не дольше 16 с (Ш38, 12.6; партия 29.11)', sud(K));
check('test_kusalka_mesta_samoproverka: без раны-прицела и с заживлением сразу (как было) вертящуюся не прокусить — судья ловит', sud({ ...K, v_ranu: 0, zazhiv_pauza: 0, ukus: K.ukus_staryj }) ? '' : 'не заметил');
check('test_kusalka_mesta_samoproverka_2: слабый укус (0,1) — судья ловит, что не прокусить', sud({ ...K, ukus: [0.1, 0.1, 0.1] }) ? '' : 'не заметил');
process.exit(bad ? 1 : 0);
