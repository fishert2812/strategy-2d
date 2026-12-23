// Разбор замера экранов (svobodno/zamer_ekranov.js, design/neon_nagrev/ariz_zamer_iphone_2312.md): где игра тормозит на телефоне игрока.
// node proby/neon/zamer_razbor.mjs <папка logi> [--igrok id] [--s времяМс] [--proba имя]   — папка та же, что у zabrat_zhurnaly.mjs: <папка>/<игрок>/<время>.json и <время>_vyhod.json.
// Таблица — своя на каждую пробу и версию: у пробы 3.0 и основной игры один id игрока и один счёт заходов (proba.js копирует их), вместе их считать нельзя.
// Порцию замера несёт письмо партии, а ту же порцию без сброса — запись «выход»: из порций одной загрузки страницы (id + z) с одним номером k берём ту, где кадров больше.
// Загрузка страницы — поле z порции: после перезагрузки в том же заходе k снова идёт с 1, и без z разбор выбросил бы целую порцию.
// Падение скорости к концу захода — след, не градусы: нагревом его не называем, пока нет второго признака. Кадры «30 в секунду» судим только внутри одной загрузки (vyvod30).
import fs from 'node:fs'; import path from 'node:path';

const okr = (x, n = 1) => Math.round(x * 10 ** n) / 10 ** n, kadrovV = z => Object.values(z.e || {}).reduce((a, s) => a + s[0], 0);
const BEZ_METKI = 'без метки', M30 = [28, 37] /* средняя мс минуты на 30 к/с */, M60 = 22 /* средняя мс минуты не медленнее 45 к/с: «шла на 60» */, RANO = 5, POZDNO = 15 /* минуты захода: начало и «после 15-й» */;
export const zagruzka = p => `${p.proba}/${p.v}/${p.id}/${p.zahod}/${p.z.z || ''}`; // одна загрузка страницы
// Порции из папки журналов: [{ id, zahod, t, z, proba, v }]; у списка поле pisem — сколько писем прочитано всего.
export function prochitat(papka, igrok = null, s = 0, proba = null) {
  const vse = []; vse.pisem = 0;
  for (const id of fs.readdirSync(papka)) { const d = path.join(papka, id); if ((igrok && id !== igrok) || !fs.statSync(d).isDirectory()) continue;
    for (const f of fs.readdirSync(d)) { const q = /^(\d{13})(_vyhod)?\.json$/.exec(f); if (!q || +q[1] < s) continue; let m; try { m = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')); } catch (_) { continue; }
      if (!m || typeof m !== 'object') continue; const pr = m.proba ? String(m.proba) : BEZ_METKI; if (proba && pr !== proba) continue; vse.pisem++;
      if (m.zamer && m.zamer.e) vse.push({ id, zahod: (q[2] ? m.n : m.zahod) | 0, t: +q[1], z: m.zamer, proba: pr, v: m.v | 0 }); } }
  return vse;
}
// Одна порция на (проба, версия, игрок, заход, загрузка z, k): та, где кадров больше.
export function bezPovtorov(porcii) { const m = new Map(); for (const p of porcii) { const k = `${zagruzka(p)}/${p.z.k}`, b = m.get(k); if (!b || kadrovV(p.z) > kadrovV(b.z)) m.set(k, p); } return [...m.values()]; }
// Порции по пробам и версиям: [[{ proba, v }, порции]] — свежая версия первой.
export function poProbam(porcii) { const m = new Map(); for (const p of porcii) { const k = `${p.proba}/${p.v}`; if (!m.has(k)) m.set(k, [{ proba: p.proba, v: p.v }, []]); m.get(k)[1].push(p); } return [...m.values()].sort((a, b) => b[0].v - a[0].v || (a[0].proba < b[0].proba ? -1 : 1)); }
// Число, ниже которого лежит доля q счёта в корзинах: верхняя граница корзины (последняя корзина — «> последней границы»).
export function dolyaKorzin(kz, G, q) { const n = kz.reduce((a, b) => a + b, 0); if (!n) return null; let s = 0; for (let i = 0; i < kz.length; i++) { s += kz[i]; if (s >= q * n) return i; } return kz.length - 1; }
const granica = (G, i) => i == null ? '—' : i < G.length ? '≤' + G[i] : '>' + G[G.length - 1];
// Что значат кадры «30 в секунду» в одной загрузке страницы. ek: [{ ekran, derzhit30, bystro }] — полные экраны с заметным счётом; min: [{ m, glav, sr }] по порядку.
// Один экран на 30 при других на 60 — тормозит экран, телефон тут ни при чём. Все на 30 — телефон ограничил. Сначала 60, потом все 30 — ограничение включилось по ходу.
export function vyvod30(ek, min) {
  const m30 = x => x.sr > M30[0] && x.sr <= M30[1]; let i = min.length; while (i > 0 && m30(min[i - 1])) i--;
  if (i > 0 && i < min.length) { const pozd = new Set(min.slice(i).map(x => x.glav)), byl = min.slice(0, i).find(x => x.sr <= M60 && pozd.has(x.glav)); // тот же экран шёл на 60 и стал 30: не «другой экран медленнее»
    if (byl) return `ограничение включилось на минуте ${min[i].m}: экран ${byl.glav} до неё шёл на 60, с неё все минуты на 30 (телефон ограничил: энергосбережение или нагрев)`; }
  const s30 = ek.filter(e => e.derzhit30), s60 = ek.filter(e => e.bystro), im = a => a.map(e => e.ekran).join(', '); if (!s30.length) return null;
  if (s60.length) return `тормозит экран ${im(s30)}: держит 30 при 60 на других (${im(s60)})`;
  if (s30.length === ek.length && ek.length > 1) return `телефон ограничил до 30: энергосбережение или нагрев (все экраны держат 30: ${im(s30)})`;
  return `экран ${im(s30)} держит 30, а экрана на 60 в этой загрузке нет: ограничение телефона от тормоза экрана не отличить`;
}
// Сводка: K — neon.json → zamer; porcii — после bezPovtorov, одной пробы и версии.
export function svodka(porcii, K) {
  const G = K.korziny, GR = K.korziny_rab, E = new Map(), Z = new Map(), ryvki = [], porog = K.razbor_min_kadrov || 300; let razryvov = 0, zavis = 0, net = 0, slom = 0, minut = 0;
  const i36 = G.findIndex(g => g >= K.dolgij_ms) + 1, i50 = G.findIndex(g => g >= K.ryvok_ms) + 1, i30 = G.findIndex(g => g >= 36) /* корзина 29–36 мс: 30 кадров в секунду */, i20 = G.findIndex(g => g >= 20) /* не дольше 20 мс: 60 и быстрее */;
  const nov = () => ({ kadrov: 0, ms: 0, max: 0, kor: new Array(G.length + 1).fill(0), rab: new Array(GR.length + 1).fill(0), ris: 0, risMs: 0, risKad: 0 }), plus = (e, s) => { e.kadrov += s[0]; e.ms += s[1]; e.max = Math.max(e.max, s[2]); (s[3] || []).forEach((n, i) => { e.kor[i] += n; }); (s[4] || []).forEach((n, i) => { e.rab[i] += n; }); if (s[5]) { e.ris += s[5]; e.risMs += s[1]; e.risKad += s[0]; } };
  for (const p of porcii) { razryvov += p.z.rz || 0; zavis += p.z.zv || 0; net += p.z.net || 0; slom += p.z.osh ? 1 : 0; const zk = zagruzka(p), z = Z.get(zk) || { zk, id: p.id, zahod: p.zahod, z: p.z.z || '', E: new Map(), M: new Map() }; Z.set(zk, z);
    for (const [im, s] of Object.entries(p.z.e)) { for (const m of [E, z.E]) { if (!m.has(im)) m.set(im, nov()); plus(m.get(im), s); } }
    for (const [m, im, kad, sr, dolg] of p.z.m || []) { const x = z.M.get(m) || { m, ekr: {}, kadrov: 0, ms: 0, dolgih: 0 }; z.M.set(m, x); x.kadrov += kad; x.ms += sr * kad; x.dolgih += dolg; x.ekr[im] = (x.ekr[im] || 0) + kad; }
    for (const r of p.z.r || []) ryvki.push({ id: p.id, zahod: p.zahod, s: r[0], ekran: r[1], ms: r[2], ot: r[3] }); }
  const sum = (a, ot) => a.slice(ot).reduce((x, y) => x + y, 0), stroka = ([im, e]) => { const ser = dolyaKorzin(e.kor, G, 0.5);
    return { ekran: im, kadrov: e.kadrov, minut: okr(e.ms / 60000, 2), k_s: e.ms ? okr(e.kadrov * 1000 / e.ms) : 0, d36: okr(sum(e.kor, i36) / e.kadrov * 100), d50: okr(sum(e.kor, i50) / e.kadrov * 100),
      rab_ser: granica(GR, dolyaKorzin(e.rab, GR, 0.5)), rab_p95: granica(GR, dolyaKorzin(e.rab, GR, 0.95)), rab_n: sum(e.rab, 0), max: e.max, derzhit30: ser === i30, bystro: ser != null && ser <= i20, kor: e.kor,
      ...(e.ris ? { ris_s: okr(e.ris * 1000 / e.risMs), ris_k_s: okr(e.risKad * 1000 / e.risMs), ris_malo: e.ris / e.risKad < (K.ris_malo || 0.5) } : {}) }; };
  const ekrany = [...E].map(stroka).sort((a, b) => b.kadrov - a.kadrov), polnye = a => a.filter(e => !e.ekran.endsWith('>') && e.kadrov >= porog); // полные экраны с заметным счётом; строки «вход» — отдельно в таблице
  // По загрузкам: вывод о кадрах 30 в секунду и пары «начало против 15-й минуты» (одна загрузка, один главный экран минуты).
  const vyvody = [], pary = [], gr = () => ({ minut: 0, kadrov: 0, ms: 0, dolgih: 0 }), vGr = (g, x) => { g.minut++; g.kadrov += x.kadrov; g.ms += x.ms; g.dolgih += x.dolgih; }, itogGr = g => g.minut ? { minut: g.minut, kadrov: g.kadrov, k_s: okr(g.kadrov * 1000 / g.ms), d36: okr(g.dolgih / g.kadrov * 100) } : null, N = gr(), P = gr();
  for (const z of Z.values()) { const min = [...z.M.values()].sort((a, b) => a.m - b.m).map(x => ({ ...x, glav: Object.keys(x.ekr).sort((a, b) => x.ekr[b] - x.ekr[a])[0], sr: x.ms / x.kadrov })); minut += min.length;
    const v = vyvod30(polnye([...z.E].map(stroka)), min); if (v) vyvody.push({ zagr: `${z.id}, заход ${z.zahod}${z.z ? ', загрузка ' + z.z : ''}`, vyvod: v });
    const po = new Map(); for (const x of min) { const kuda = x.m < RANO ? 0 : x.m >= POZDNO ? 1 : -1; if (kuda < 0) continue; if (!po.has(x.glav)) po.set(x.glav, [[], []]); po.get(x.glav)[kuda].push(x); }
    for (const [ekran, [n, p]] of po) if (n.length && p.length) { const a = gr(), b = gr(); for (const x of n) { vGr(a, x); vGr(N, x); } for (const x of p) { vGr(b, x); vGr(P, x); } pary.push({ zagr: `${z.id}, заход ${z.zahod}`, ekran, n: itogGr(a), p: itogGr(b) }); } }
  const medl = polnye(ekrany).slice().sort((a, b) => a.k_s - b.k_s)[0] || null;
  return { porcij: porcii.length, zagruzok: Z.size, ekrany, pary, nachalo: itogGr(N), pozdno: itogGr(P), minut, ryvki: ryvki.sort((a, b) => b.ms - a.ms), razryvov, zavis, net, slom, medl, vyvody };
}
export function pechat(S, kto = null) {
  const L = [`Замер экранов${kto ? ` [проба ${kto.proba}, версия ${kto.v}]` : ''}: порций ${S.porcij}, загрузок страницы ${S.zagruzok}, минут ${S.minut}, разрывов (страница была скрыта) ${S.razryvov}, зависаний на виду дольше 1 с ${S.zavis}${S.net ? `, строк не влезло ${S.net}` : ''}${S.slom ? `, замер сломался и выключился в ${S.slom} порциях` : ''}`, '', 'экран                кадров  минут   к/с  >36мс%  >50мс%  поток: середина  95-я  самый долгий, мс'];
  for (const e of S.ekrany) L.push(`${e.ekran.padEnd(20)} ${String(e.kadrov).padStart(6)} ${String(e.minut).padStart(6)} ${String(e.k_s).padStart(5)} ${String(e.d36).padStart(7)} ${String(e.d50).padStart(7)} ${(e.rab_n ? e.rab_ser : '—').padStart(16)} ${(e.rab_n ? e.rab_p95 : '—').padStart(5)} ${String(e.max).padStart(8)}${e.derzhit30 ? '   середина кадров — 30 в секунду' : ''}`);
  const ris = S.ekrany.filter(e => e.ris_s != null); if (ris.length) { L.push('', 'Перерисовки (к/с в таблице — кадры браузера; рисовальщик экрана может рисовать реже):'); for (const e of ris) L.push(`  ${e.ekran}: рисует ${e.ris_s} в секунду при ${e.ris_k_s} кадрах браузера${e.ris_malo ? ' — МЕНЬШЕ ПОЛОВИНЫ: плавность этого экрана — перерисовки, а не к/с таблицы' : ''}`); }
  L.push('', 'Кадры 30 в секунду (сравнение внутри одной загрузки страницы):'); for (const v of S.vyvody) L.push(`  ${v.zagr}: ${v.vyvod}`); if (!S.vyvody.length) L.push('  ни в одной загрузке экран не держит 30');
  L.push('', `Скорость: первые ${RANO} минут против минут после ${POZDNO}-й — один и тот же главный экран в одной загрузке (падение — след, не градусы):`);
  const g = x => `${x.k_s} к/с, дольше 36 мс ${x.d36} % (минут ${x.minut}, кадров ${x.kadrov})`; for (const p of S.pary) L.push(`  ${p.ekran} (${p.zagr}): начало ${g(p.n)} → после ${POZDNO}-й ${g(p.p)}`);
  L.push(S.pary.length ? `  всего по парам: начало ${g(S.nachalo)} → после ${POZDNO}-й ${g(S.pozdno)}; разница ${okr(S.pozdno.k_s - S.nachalo.k_s)} к/с` : `  сравнить нечего: ни в одной загрузке нет экрана, который был главным и в первые ${RANO} минут, и после ${POZDNO}-й`);
  L.push('', 'Худшие рывки и зависания (секунда с загрузки, экран, мс, мс от смены экрана):'); for (const r of S.ryvki.slice(0, 10)) L.push(`  ${String(r.s).padStart(5)} с  ${r.ekran.padEnd(20)} ${String(r.ms).padStart(5)} мс  ${String(r.ot).padStart(6)} мс от смены  (${r.id}, заход ${r.zahod})`); if (!S.ryvki.length) L.push('  нет');
  L.push('', S.medl ? `самый медленный экран: ${S.medl.ekran} — ${S.medl.k_s} к/с, дольше 36 мс ${S.medl.d36} %, дольше 50 мс ${S.medl.d50} %, самый долгий кадр ${S.medl.max} мс` : 'самый медленный экран: мало данных');
  return L.join('\n');
}
// Весь отчёт по папке: без замера — одна строка; иначе таблица на каждую пробу и версию.
export function otchet(papka, K, o = {}) {
  const vse = prochitat(papka, o.igrok || null, o.s || 0, o.proba || null); if (!vse.length) return `Замера нет: писем ${vse.pisem}, с полем zamer 0`;
  return poProbam(bezPovtorov(vse)).map(([kto, p]) => pechat(svodka(p, K), kto)).join('\n\n' + '═'.repeat(60) + '\n\n');
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const a = process.argv.slice(2), op = k => { const i = a.indexOf(k); return i > 0 ? a[i + 1] : null; };
  if (!a[0]) { console.error('node proby/neon/zamer_razbor.mjs <папка logi> [--igrok id] [--s времяМс] [--proba имя]'); process.exit(2); }
  const K = JSON.parse(fs.readFileSync(new URL('./svobodno/neon.json', import.meta.url))).zamer;
  console.log(otchet(a[0], K, { igrok: op('--igrok'), s: +(op('--s') || 0), proba: op('--proba') }));
}
