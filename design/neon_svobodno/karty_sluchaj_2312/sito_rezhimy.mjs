// Сито полей для режимов (rezhimy/): одно зерно — одно поле, его играют роботы равной силы. Файлы режимов не меняет, только читает.
// node sito_rezhimy.mjs <режим> <от> <до> <вывод.jsonl> [игр = 10] — режим: grozd | zagovor | sverhnovaya | brosok
// node sito_rezhimy.mjs --itog <файл.jsonl…> [--zapisat <зёрна.json>] — отбор и сводка.
// PAPKA=<путь к proby/neon/svobodno/rezhimy> — мерить режимы из другой ветки (по умолчанию из этой).
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const PAPKA = process.env.PAPKA ? pathToFileURL(process.env.PAPKA.replace(/\/?$/, '/')) : new URL('../../../proby/neon/svobodno/rezhimy/', import.meta.url), imp = f => import(new URL(f, PAPKA));
// dlina — медиана боя (секунды; «Заговор» — ходы), rano — раньше этого Ядро брать рано, smen — сколько раз в среднем меняется лидер, storona — доля побед одной стороны
const POROG = { grozd: { dlina: [50, 120], rano: 25, smen: 0.4, storona: [0.2, 0.8] }, zagovor: { dlina: [10, 24], rano: 6, smen: 0.4, storona: [0.2, 0.8], cep: 0.6 }, sverhnovaya: { dlina: [25, 110], rano: 12, smen: 0.4, storona: [0.2, 0.8] }, brosok: { dlina: [25, 110], rano: 12, smen: 0.4, storona: [0.2, 0.8] } };
const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : 0; }, sr = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const lider = () => { let l = 0, n = 0; return { mera(a, b) { const d = a / (a + b || 1), q = d > 0.55 ? 1 : d < 0.45 ? 2 : 0; if (q && q !== l) { if (l) n++; l = q; } }, get n() { return n; } }; };
const sila = (S, bezYader = false) => { const s = [0, 0, 0]; for (const d of S.pl) if (d.vlad && !(bezYader && d.tip === 'hq')) s[d.vlad] += d.n; for (const w of S.iskry || []) if (w.vlad) s[w.vlad] += w.k || 1; return s; };
async function merit(R, z, igr) { const K = JSON.parse(readFileSync(new URL('rezhimy.json', PAPKA))), { rng } = await imp('boj.js'), M = await imp(R === 'zagovor' ? 'zagovor.js' : R === 'grozd' ? 'loza.js' : 'boj.js'), o = { T: [], w: [0, 0, 0], smen: [], cep: 0 };
  for (let i = 0; i < igr; i++) { const S = R === 'zagovor' || R === 'grozd' ? M.novyj(K, z, 0.5) : M.novyj(K, R, z, 0.5), L = lider(); S.r = rng(9001 + i * 131); S.bezBota = true; // случай поля и случай руки — разные: поле одно, партии разные
    if (R === 'zagovor') { let dl = 0; if (i & 1) S.chej = 3 - S.chej; while (!S.itog && S.hod < 90) { const h = M.um(S, 0.7); if (!h) break; dl = Math.max(dl, (M.hoditi(S, h) || []).length); L.mera(...sila(S, true).slice(1)); /* Ядро в «Заговоре» — 40, оно заглушает планеты */ } o.T.push(S.hod); if (dl >= 3) o.cep++; }
    else { let sled = 0; S.botT = R === 'grozd' ? { 1: 1, 2: 1 } : S.botT; while (!S.itog && S.t < 180) { M.shag(S, 1 / 60); const [a, b] = i & 1 ? [1, 2] : [2, 1]; if (R === 'grozd') { M.bot(S, a, 0.5); M.bot(S, b, 0.5); } else { M.bot(S, a, 1 / 60); M.bot(S, b, 1 / 60); } S.sob.length = 0; if (S.t >= sled) { sled++; L.mera(...sila(S).slice(1)); } } o.T.push(Math.round(S.t)); }
    o.w[S.itog]++; o.smen.push(L.n); }
  return o; }
function sud(R, o) { const P = POROG[R], n = o.T.length, T = med(o.T), p = [], w = o.w[1] / n; if (o.w[0]) p.push('ничья'); if (T < P.dlina[0]) p.push('коротко'); if (T > P.dlina[1]) p.push('долго'); if (Math.min(...o.T) < P.rano) p.push('бой с первых секунд'); if (sr(o.smen) < P.smen) p.push('лидер один'); if (w < P.storona[0] || w > P.storona[1]) p.push('сторона'); if (P.cep && o.cep / n < P.cep) p.push('нет цепи'); return p; }
const a = process.argv.slice(2);
if (a[0] === '--itog') { const iz = a.indexOf('--zapisat'), F = a.slice(1, iz < 0 ? undefined : iz), g = {}, vyh = {}; for (const q of F.flatMap(f => readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)))) (g[q.R] = g[q.R] || []).push(q);
  for (const [R, L] of Object.entries(g)) { L.sort((x, y) => x.z - y.z); const pr = {}, w = [0, 0, 0], v0 = [0, 0, 0], ok = []; for (const q of L) { const p = sud(R, q.o); for (const s of p) pr[s] = (pr[s] || 0) + 1; q.o.w.forEach((x, i) => v0[i] += x); if (!p.length) { ok.push(q); q.o.w.forEach((x, i) => w[i] += x); } }
    const st = x => (100 * x[1] / (x[1] + x[2] || 1)).toFixed(1), k = l => `длина ${med(l.map(q => med(q.o.T)))}, смен ${sr(l.map(q => sr(q.o.smen))).toFixed(2)}`; console.log(`${R}: полей ${L.length}, прошло ${ok.length}; все: сторона 1 ${st(v0)} %, без конца ${v0[0]}, ${k(L)}; отобранные: ${st(w)} %, ${k(ok)}; причины ${JSON.stringify(pr)}`); vyh[R] = ok.map(q => q.z); }
  if (iz >= 0) writeFileSync(a[iz + 1], JSON.stringify(vyh) + '\n');
} else for (let z = +a[1]; z < +a[2]; z++) appendFileSync(a[3], JSON.stringify({ R: a[0], z, o: await merit(a[0], z, +(a[4] || 10)) }) + '\n');
