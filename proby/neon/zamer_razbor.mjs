// Разбор замера экранов (svobodno/zamer_ekranov.js, design/neon_nagrev/ariz_zamer_iphone_2312.md): где игра тормозит на телефоне игрока.
// node proby/neon/zamer_razbor.mjs <папка logi> [--igrok id] [--s времяМс]   — папка та же, что у zabrat_zhurnaly.mjs: <папка>/<игрок>/<время>.json и <время>_vyhod.json.
// Порцию замера несёт письмо партии, а ту же порцию без сброса — запись «выход»: из порций с одним номером k одного захода берём ту, где кадров больше.
// Падение скорости к концу захода — след, не градусы: нагревом его не называем, пока нет второго признака.
import fs from 'node:fs'; import path from 'node:path';

const okr = (x, n = 1) => Math.round(x * 10 ** n) / 10 ** n, kadrovV = z => Object.values(z.e || {}).reduce((a, s) => a + s[0], 0);
// Порции из папки журналов: [{ id, zahod, t, z }].
export function prochitat(papka, igrok = null, s = 0) {
  const vse = [];
  for (const id of fs.readdirSync(papka)) { const d = path.join(papka, id); if ((igrok && id !== igrok) || !fs.statSync(d).isDirectory()) continue;
    for (const f of fs.readdirSync(d)) { const q = /^(\d{13})(_vyhod)?\.json$/.exec(f); if (!q || +q[1] < s) continue; let m; try { m = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')); } catch (_) { continue; }
      if (m && m.zamer && m.zamer.e) vse.push({ id, zahod: (q[2] ? m.n : m.zahod) | 0, t: +q[1], z: m.zamer }); } }
  return vse;
}
// Одна порция на (игрок, заход, k): та, где кадров больше.
export function bezPovtorov(porcii) { const m = new Map(); for (const p of porcii) { const k = `${p.id}/${p.zahod}/${p.z.k}`, b = m.get(k); if (!b || kadrovV(p.z) > kadrovV(b.z)) m.set(k, p); } return [...m.values()]; }
// Число, ниже которого лежит доля q счёта в корзинах: верхняя граница корзины (последняя корзина — «> последней границы»).
export function dolyaKorzin(kz, G, q) { const n = kz.reduce((a, b) => a + b, 0); if (!n) return null; let s = 0; for (let i = 0; i < kz.length; i++) { s += kz[i]; if (s >= q * n) return i; } return kz.length - 1; }
const granica = (G, i) => i == null ? '—' : i < G.length ? '≤' + G[i] : '>' + G[G.length - 1];
// Сводка: K — neon.json → zamer; porcii — после bezPovtorov.
export function svodka(porcii, K) {
  const G = K.korziny, GR = K.korziny_rab, E = new Map(), M = new Map(), ryvki = []; let razryvov = 0, net = 0;
  const i36 = G.findIndex(g => g >= K.dolgij_ms) + 1, i50 = G.findIndex(g => g >= K.ryvok_ms) + 1, i30 = G.findIndex(g => g >= 36); // корзина 29–36 мс: 30 кадров в секунду
  for (const p of porcii) { razryvov += p.z.rz || 0; net += p.z.net || 0;
    for (const [im, s] of Object.entries(p.z.e)) { const e = E.get(im) || { kadrov: 0, ms: 0, max: 0, kor: new Array(G.length + 1).fill(0), rab: new Array(GR.length + 1).fill(0) }; E.set(im, e);
      e.kadrov += s[0]; e.ms += s[1]; e.max = Math.max(e.max, s[2]); (s[3] || []).forEach((n, i) => { e.kor[i] += n; }); (s[4] || []).forEach((n, i) => { e.rab[i] += n; }); }
    for (const [m, im, kad, sr, dolg] of p.z.m || []) { const k = `${p.id}/${p.zahod}/${m}`, x = M.get(k) || { m, ekr: {}, kadrov: 0, ms: 0, dolgih: 0 }; M.set(k, x); x.kadrov += kad; x.ms += sr * kad; x.dolgih += dolg; x.ekr[im] = (x.ekr[im] || 0) + kad; }
    for (const r of p.z.r || []) ryvki.push({ id: p.id, zahod: p.zahod, s: r[0], ekran: r[1], ms: r[2], ot: r[3] }); }
  const ekrany = [...E].map(([im, e]) => { const sum = (a, ot) => a.slice(ot).reduce((x, y) => x + y, 0), ser = dolyaKorzin(e.kor, G, 0.5);
    return { ekran: im, kadrov: e.kadrov, minut: okr(e.ms / 60000, 2), k_s: e.ms ? okr(e.kadrov * 1000 / e.ms) : 0, d36: okr(sum(e.kor, i36) / e.kadrov * 100), d50: okr(sum(e.kor, i50) / e.kadrov * 100),
      rab_ser: granica(GR, dolyaKorzin(e.rab, GR, 0.5)), rab_p95: granica(GR, dolyaKorzin(e.rab, GR, 0.95)), rab_n: sum(e.rab, 0), max: e.max, derzhit30: ser === i30, kor: e.kor }; }).sort((a, b) => b.kadrov - a.kadrov);
  const gruppa = f => { let kad = 0, ms = 0, dolg = 0, n = 0; for (const x of M.values()) if (f(x.m)) { kad += x.kadrov; ms += x.ms; dolg += x.dolgih; n++; } return n ? { minut: n, kadrov: kad, k_s: okr(kad * 1000 / ms), d36: okr(dolg / kad * 100) } : null; };
  const kand = ekrany.filter(e => !e.ekran.endsWith('>') && e.kadrov >= (K.razbor_min_kadrov || 300)), medl = kand.slice().sort((a, b) => a.k_s - b.k_s)[0] || null; // самый медленный: полные экраны с заметным счётом; строки «вход» — отдельно в таблице
  return { porcij: porcii.length, ekrany, nachalo: gruppa(m => m < 5), pozdno: gruppa(m => m >= 15), minut: M.size, ryvki: ryvki.sort((a, b) => b.ms - a.ms), razryvov, net, medl };
}
export function pechat(S) {
  const L = [`Замер экранов: порций ${S.porcij}, минут захода ${S.minut}, разрывов (игра свёрнута) ${S.razryvov}${S.net ? `, строк не влезло ${S.net}` : ''}`, '', 'экран                кадров  минут   к/с  >36мс%  >50мс%  поток: середина  95-я  самый долгий, мс'];
  for (const e of S.ekrany) L.push(`${e.ekran.padEnd(20)} ${String(e.kadrov).padStart(6)} ${String(e.minut).padStart(6)} ${String(e.k_s).padStart(5)} ${String(e.d36).padStart(7)} ${String(e.d50).padStart(7)} ${(e.rab_n ? e.rab_ser : '—').padStart(16)} ${(e.rab_n ? e.rab_p95 : '—').padStart(5)} ${String(e.max).padStart(8)}${e.derzhit30 ? '   телефон держит 30: режим энергосбережения или экран рисует через кадр' : ''}`);
  L.push('', 'Скорость по минутам захода (падение — след, не градусы):');
  const g = (t, x) => `  ${t}: ${x ? `${x.k_s} к/с, дольше 36 мс ${x.d36} % (минут ${x.minut}, кадров ${x.kadrov})` : 'нет данных'}`; L.push(g('первые 5 минут', S.nachalo), g('после 15-й минуты', S.pozdno));
  if (S.nachalo && S.pozdno) L.push(`  разница: ${okr(S.pozdno.k_s - S.nachalo.k_s)} к/с`);
  L.push('', 'Худшие рывки (секунда захода, экран, мс, мс от смены экрана):'); for (const r of S.ryvki.slice(0, 10)) L.push(`  ${String(r.s).padStart(5)} с  ${r.ekran.padEnd(20)} ${String(r.ms).padStart(5)} мс  ${String(r.ot).padStart(6)} мс от смены  (${r.id}, заход ${r.zahod})`); if (!S.ryvki.length) L.push('  нет');
  L.push('', S.medl ? `самый медленный экран: ${S.medl.ekran} — ${S.medl.k_s} к/с, дольше 36 мс ${S.medl.d36} %, дольше 50 мс ${S.medl.d50} %, самый долгий кадр ${S.medl.max} мс${S.medl.derzhit30 ? ' (телефон держит 30: режим энергосбережения или экран рисует через кадр)' : ''}` : 'самый медленный экран: мало данных');
  return L.join('\n');
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const a = process.argv.slice(2), op = k => { const i = a.indexOf(k); return i > 0 ? a[i + 1] : null; };
  if (!a[0]) { console.error('node proby/neon/zamer_razbor.mjs <папка logi> [--igrok id] [--s времяМс]'); process.exit(2); }
  const K = JSON.parse(fs.readFileSync(new URL('./svobodno/neon.json', import.meta.url))).zamer;
  console.log(pechat(svodka(bezPovtorov(prochitat(a[0], op('--igrok'), +(op('--s') || 0))), K)));
}
