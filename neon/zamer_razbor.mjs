// Разбор замера экранов (svobodno/zamer_ekranov.js, design/neon_nagrev/ariz_zamer_iphone_2312.md): где игра тормозит на телефоне игрока.
// node proby/neon/zamer_razbor.mjs <папка logi> [--igrok id] [--s времяМс] [--proba имя]   — папка та же, что у zabrat_zhurnaly.mjs: <папка>/<игрок>/<время>.json и <время>_vyhod.json.
// Таблица — своя на каждую пробу и версию: у пробы 3.0 и основной игры один id игрока и один счёт заходов (proba.js копирует их), вместе их считать нельзя.
// Порцию замера несёт письмо партии, а ту же порцию без сброса — запись «выход»: из порций одной загрузки страницы (id + z) с одним номером k берём ту, где кадров больше (поровну — где больше секунда s, затем зависаний zv).
// Битое письмо (не JSON или поле zamer не той формы) разбор не роняет: в счёт не идёт, первой строкой печатается «битых порций N».
// Загрузка страницы — поле z порции: после перезагрузки в том же заходе k снова идёт с 1, и без z разбор выбросил бы целую порцию.
// Падение скорости к концу захода — след, не градусы: нагревом его не называем, пока нет второго признака. Кадры «30 в секунду» судим только внутри одной загрузки (vyvod30),
// а причину — по занятости главного потока в тех же минутах: больше 16 мс — не успевает наш код; мала и кадры ровно в корзине 28–36 мс — ограничение телефона или видеочип; иначе не отличить.
import fs from 'node:fs'; import path from 'node:path';

const korzina16 = (GR, ms) => { let i = 0; while (i < GR.length && GR[i] <= ms) i++; return i; }; // первая корзина занятости целиком дольше ms
const okr = (x, n = 1) => Math.round(x * 10 ** n) / 10 ** n, kadrovV = z => Object.values(z.e || {}).reduce((a, s) => a + s[0], 0);
export const NASH = 'не успевает наш код', OGR = 'похоже на ограничение телефона или видеочип', NEOT = 'не отличить';
const BEZ_METKI = 'без метки', M30 = [28, 37] /* средняя мс минуты на 30 к/с */, M60 = 22 /* средняя мс минуты не медленнее 45 к/с: «шла на 60» */, RANO = 5, POZDNO = 15 /* минуты захода: начало и «после 15-й» */;
export const zagruzka = p => `${p.proba}/${p.v}/${p.id}/${p.zahod}/${p.z.z || ''}`; // одна загрузка страницы
const chisla = (a, n) => Array.isArray(a) && a.length >= n && a.every(x => typeof x === 'number' && x >= 0 && isFinite(x)), spisok = (a, f) => a === undefined || (Array.isArray(a) && a.every(f));
// Порция той формы, что пишет zamer_ekranov.js: иначе письмо битое.
export const cela = z => !!z && typeof z === 'object' && !!z.e && typeof z.e === 'object' && !Array.isArray(z.e) && Object.values(z.e).every(s => Array.isArray(s) && chisla(s.slice(0, 3), 3) && chisla(s[3], 0) && chisla(s[4], 0) && chisla(s.slice(5), 0))
  && spisok(z.m, x => Array.isArray(x) && typeof x[1] === 'string' && chisla([x[0], ...x.slice(2)], 4)) && spisok(z.r, x => Array.isArray(x) && typeof x[1] === 'string' && chisla([x[0], x[2], x[3]], 3));
// Порции из папки журналов: [{ id, zahod, t, z, proba, v }]; у списка поле pisem — сколько писем прочитано всего, bityh — сколько писем битых (не JSON или zamer не той формы).
export function prochitat(papka, igrok = null, s = 0, proba = null) {
  const vse = []; vse.pisem = 0; vse.bityh = 0;
  for (const id of fs.readdirSync(papka)) { const d = path.join(papka, id); if ((igrok && id !== igrok) || !fs.statSync(d).isDirectory()) continue;
    for (const f of fs.readdirSync(d)) { const q = /^(\d{13})(_vyhod)?\.json$/.exec(f); if (!q || +q[1] < s) continue; let m; try { m = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')); } catch (_) { vse.bityh++; continue; }
      if (!m || typeof m !== 'object') continue; const pr = m.proba ? String(m.proba) : BEZ_METKI; if (proba && pr !== proba) continue; vse.pisem++;
      if (m.zamer && !cela(m.zamer)) vse.bityh++; else if (m.zamer) vse.push({ id, zahod: (q[2] ? m.n : m.zahod) | 0, t: +q[1], z: m.zamer, proba: pr, v: m.v | 0 }); } }
  return vse;
}
// Одна порция на (проба, версия, игрок, заход, загрузка z, k): та, где кадров больше; поровну — где больше секунда s, затем зависаний zv (зависание кадров не прибавляет).
export function bezPovtorov(porcii) { const m = new Map(), luchshe = (a, b) => kadrovV(a) - kadrovV(b) || (a.s | 0) - (b.s | 0) || (a.zv | 0) - (b.zv | 0); for (const p of porcii) { const k = `${zagruzka(p)}/${p.z.k}`, b = m.get(k); if (!b || luchshe(p.z, b.z) > 0) m.set(k, p); } return [...m.values()]; }
// Порции по пробам и версиям: [[{ proba, v }, порции]] — свежая версия первой.
export function poProbam(porcii) { const m = new Map(); for (const p of porcii) { const k = `${p.proba}/${p.v}`; if (!m.has(k)) m.set(k, [{ proba: p.proba, v: p.v }, []]); m.get(k)[1].push(p); } return [...m.values()].sort((a, b) => b[0].v - a[0].v || (a[0].proba < b[0].proba ? -1 : 1)); }
// Число, ниже которого лежит доля q счёта в корзинах: верхняя граница корзины (последняя корзина — «> последней границы»).
export function dolyaKorzin(kz, G, q) { const n = kz.reduce((a, b) => a + b, 0); if (!n) return null; let s = 0; for (let i = 0; i < kz.length; i++) { s += kz[i]; if (s >= q * n) return i; } return kz.length - 1; }
const granica = (G, i) => i == null ? '—' : i < G.length ? '≤' + G[i] : '>' + G[G.length - 1];
// Что значат кадры «30 в секунду» в одной загрузке страницы. ek: [{ ekran, derzhit30, bystro, kadrov, k30, rabN, rab16 }] — полные экраны не короче sud_min_s;
// min: [{ m, glav, sr, ms, kadrov, k30, rabN, rab16 }] по порядку; минуты короче sud_min_s не судим (хвост захода в 3 секунды — не «ограничение включилось»).
// Причина — по занятости главного потока тех же минут или экранов: середина больше 16 мс — наш код; мала и dolya30 кадров в корзине 28–36 мс — телефон или видеочип; иначе не отличить.
export function prichina(xs, dolya = 0.9) { let R = 0, R16 = 0, k = 0, k30 = 0; for (const x of xs) { R += x.rabN || 0; R16 += x.rab16 || 0; k += x.kadrov; k30 += x.k30 || 0; } const p = k ? Math.round(k30 / k * 100) : 0;
  if (!R) return `${NEOT}: занятость главного потока не мерена`; if (R16 * 2 > R) return `${NASH} (занятость главного потока больше 16 мс в ${R16} замерах из ${R})`;
  return k30 >= dolya * k ? `${OGR} (поток свободен: больше 16 мс ${R16} замеров из ${R}; ${p} % кадров в корзине 28–36 мс)` : `${NEOT}: поток свободен, но в корзине 28–36 мс только ${p} % кадров`; }
export function vyvod30(ek, min, K = {}) {
  const dolya = K.dolya30 || 0.9, sud = min.filter(x => x.ms >= (K.sud_min_s || 20) * 1000), m30 = x => x.sr > M30[0] && x.sr <= M30[1] && (x.k30 || 0) * 2 >= x.kadrov /* средняя 33 мс из смеси 60 и 10 к/с — не «30» */; let i = sud.length; while (i > 0 && m30(sud[i - 1])) i--;
  if (i > 0 && i < sud.length) { const pozd = sud.slice(i), imP = new Set(pozd.map(x => x.glav)), byl = sud.slice(0, i).find(x => x.sr <= M60 && imP.has(x.glav)); // тот же экран шёл на 60 и стал 30: не «другой экран медленнее»
    if (byl) { const pr = prichina(pozd, dolya); return pr.startsWith(OGR) ? `ограничение включилось на минуте ${pozd[0].m}: экран ${byl.glav} до неё шёл на 60, с неё все минуты на 30 — ${pr}` : `с минуты ${pozd[0].m} экран ${byl.glav} идёт на 30, до неё шёл на 60: ${pr}`; } }
  const s30 = ek.filter(e => e.derzhit30), s60 = ek.filter(e => e.bystro), im = a => a.map(e => e.ekran).join(', '); if (!s30.length) return null; const pr = prichina(s30, dolya), nash = pr.startsWith(NASH);
  if (s60.length) { const im30 = new Set(s30.map(e => e.ekran)), j = sud.findIndex(x => m30(x) && im30.has(x.glav)), vernulas = j >= 0 && sud.slice(j + 1).some(x => x.sr <= M60); // после медленного экрана игра снова шла на 60: телефон кадры не ограничивал
    if (nash || vernulas) return `тормозит экран ${im(s30)}: держит 30 при 60 на других (${im(s60)})${vernulas ? ', после него игра снова шла на 60 — телефон кадры не ограничивал' : ''}: ${nash ? pr : pr.startsWith(OGR) ? `поток свободен — похоже на видеочип этого экрана` : pr}`;
    return `экран ${im(s30)} держит 30 после 60 на других (${im(s60)}), и к 60 игра потом не вернулась: ${pr}${pr.startsWith(OGR) ? ' — тормоз экрана от ограничения телефона тут не отличить' : ''}`; }
  if (s30.length === ek.length && ek.length > 1) return `все экраны держат 30 (${im(s30)}): ${pr.startsWith(OGR) ? pr + ' — энергосбережение или нагрев' : pr}`;
  return `экран ${im(s30)} держит 30, а экрана на 60 в этой загрузке нет: ${nash ? pr : `ограничение телефона от тормоза экрана ${NEOT}`}`;
}
// Сводка: K — neon.json → zamer; porcii — после bezPovtorov, одной пробы и версии.
export function svodka(porcii, K) {
  const G = K.korziny, GR = K.korziny_rab, E = new Map(), Z = new Map(), ryvki = [], minS = (K.razbor_min_s || 5) * 1000, sudS = (K.sud_min_s || 20) * 1000, iz = korzina16(GR, K.zanyat_ms || 16); let razryvov = 0, zavis = 0, son = 0, net = 0, slom = 0, minut = 0;
  const i36 = G.findIndex(g => g >= K.dolgij_ms) + 1, i50 = G.findIndex(g => g >= K.ryvok_ms) + 1, i30 = G.findIndex(g => g >= 36) /* корзина 29–36 мс: 30 кадров в секунду */, i20 = G.findIndex(g => g >= 20) /* не дольше 20 мс: 60 и быстрее */;
  const nov = () => ({ kadrov: 0, ms: 0, max: 0, kor: new Array(G.length + 1).fill(0), rab: new Array(GR.length + 1).fill(0), ris: 0, risMs: 0, risKad: 0, palK: 0, palR: 0, palP: 0, zv: 0, zvMs: 0 }), plus = (e, s) => { e.palK += s[6] || 0; e.palR += s[7] || 0; e.palP += s[8] || 0; e.zv += s[9] || 0; e.zvMs += s[10] || 0; e.kadrov += s[0]; e.ms += s[1]; e.max = Math.max(e.max, s[2]); (s[3] || []).forEach((n, i) => { e.kor[i] += n; }); (s[4] || []).forEach((n, i) => { e.rab[i] += n; }); if (s[5]) { e.ris += s[5]; e.risMs += s[1]; e.risKad += s[0]; } };
  for (const p of porcii) { razryvov += p.z.rz || 0; zavis += p.z.zv || 0; son += p.z.sn || 0; net += p.z.net || 0; slom += p.z.osh ? 1 : 0; const zk = zagruzka(p), z = Z.get(zk) || { zk, id: p.id, zahod: p.zahod, z: p.z.z || '', E: new Map(), M: new Map() }; Z.set(zk, z);
    for (const [im, s] of Object.entries(p.z.e)) { for (const m of [E, z.E]) { if (!m.has(im)) m.set(im, nov()); plus(m.get(im), s); } }
    for (const [m, im, kad, sr, dolg, rn = 0, r16 = 0, k30 = 0] of p.z.m || []) { const x = z.M.get(m) || { m, ekr: {}, kadrov: 0, ms: 0, dolgih: 0, rabN: 0, rab16: 0, k30: 0 }; z.M.set(m, x); x.kadrov += kad; x.ms += sr * kad; x.dolgih += dolg; x.rabN += rn; x.rab16 += r16; x.k30 += k30; x.ekr[im] = (x.ekr[im] || 0) + kad; }
    for (const r of p.z.r || []) ryvki.push({ id: p.id, zahod: p.zahod, s: r[0], ekran: r[1], ms: r[2], ot: r[3] }); }
  const sum = (a, ot) => a.slice(ot).reduce((x, y) => x + y, 0), stroka = ([im, e]) => { const ser = dolyaKorzin(e.kor, G, 0.5);
    return { ekran: im, kadrov: e.kadrov, ms: e.ms, minut: okr(e.ms / 60000, 2), k_s: e.ms ? okr(e.kadrov * 1000 / e.ms) : 0, d36: e.kadrov ? okr(sum(e.kor, i36) / e.kadrov * 100) : 0, d50: e.kadrov ? okr(sum(e.kor, i50) / e.kadrov * 100) : 0, zv: e.zv, zv_s: okr(e.zvMs / 1000), k30: e.kor[i30], rabN: sum(e.rab, 0), rab16: sum(e.rab, iz),
      rab_ser: granica(GR, dolyaKorzin(e.rab, GR, 0.5)), rab_p95: granica(GR, dolyaKorzin(e.rab, GR, 0.95)), rab_n: sum(e.rab, 0), max: e.max, derzhit30: ser === i30, bystro: ser != null && ser <= i20, kor: e.kor,
      ...(e.ris ? { ris_s: okr(e.ris * 1000 / e.risMs), ris_k_s: okr(e.risKad * 1000 / e.risMs), palK: e.palK, palR: e.palR, palP: e.palP, pal_dolya: e.palK ? e.palR / e.palK : null, ris_malo: e.palK >= (K.palec_min || 60) && e.palR / e.palK < (K.ris_malo || 0.5) } : {}) }; }; // тревога — только по кадрам с пальцем на холсте: в покое рисовать реже кадров браузера задумано
  const ekrany = [...E].map(stroka).sort((a, b) => b.kadrov - a.kadrov), polnye = (a, ms) => a.filter(e => !e.ekran.endsWith('>') && e.ms >= ms); // полные экраны с заметным временем (не числом кадров: медленный экран даёт мало кадров); строки «вход» — отдельно в таблице
  // По загрузкам: вывод о кадрах 30 в секунду и пары «начало против 15-й минуты» (одна загрузка, один главный экран минуты).
  const vyvody = [], pary = [], gr = () => ({ minut: 0, kadrov: 0, ms: 0, dolgih: 0 }), vGr = (g, x) => { g.minut++; g.kadrov += x.kadrov; g.ms += x.ms; g.dolgih += x.dolgih; }, itogGr = g => g.minut ? { minut: g.minut, kadrov: g.kadrov, k_s: okr(g.kadrov * 1000 / g.ms), d36: okr(g.dolgih / g.kadrov * 100) } : null, N = gr(), P = gr();
  for (const z of Z.values()) { const min = [...z.M.values()].sort((a, b) => a.m - b.m).map(x => ({ ...x, glav: Object.keys(x.ekr).sort((a, b) => x.ekr[b] - x.ekr[a])[0], sr: x.ms / x.kadrov })); minut += min.length;
    const v = vyvod30(polnye([...z.E].map(stroka), sudS), min, K); if (v) vyvody.push({ zagr: `${z.id}, заход ${z.zahod}${z.z ? ', загрузка ' + z.z : ''}`, vyvod: v });
    const po = new Map(); for (const x of min) { const kuda = x.m < RANO ? 0 : x.m >= POZDNO ? 1 : -1; if (kuda < 0) continue; if (!po.has(x.glav)) po.set(x.glav, [[], []]); po.get(x.glav)[kuda].push(x); }
    for (const [ekran, [n, p]] of po) if (n.length && p.length) { const a = gr(), b = gr(); for (const x of n) { vGr(a, x); vGr(N, x); } for (const x of p) { vGr(b, x); vGr(P, x); } pary.push({ zagr: `${z.id}, заход ${z.zahod}`, ekran, n: itogGr(a), p: itogGr(b) }); } }
  const medl = polnye(ekrany, minS).slice().sort((a, b) => a.k_s - b.k_s)[0] || null, visyat = ekrany.filter(e => e.zv).sort((a, b) => b.zv_s - a.zv_s);
  const palec = ekrany.filter(e => e.palK >= (K.palec_min || 60)).sort((a, b) => a.pal_dolya - b.pal_dolya)[0] || null; // реже всех рисует, пока палец на холсте
  return { porcij: porcii.length, zagruzok: Z.size, ekrany, pary, nachalo: itogGr(N), pozdno: itogGr(P), minut, ryvki: ryvki.sort((a, b) => b.ms - a.ms), razryvov, zavis, son, net, slom, medl, visyat, palec, vyvody };
}
export function pechat(S, kto = null) {
  const L = [`Замер экранов${kto ? ` [проба ${kto.proba}, версия ${kto.v}]` : ''}: порций ${S.porcij}, загрузок страницы ${S.zagruzok}, минут ${S.minut}, разрывов (страница была скрыта) ${S.razryvov}, зависаний на виду дольше 1 с ${S.zavis}${S.son ? `, пауз дольше 30 с на виду (вероятный сон телефона, не зависание) ${S.son}` : ''}${S.net ? `, строк не влезло ${S.net}` : ''}${S.slom ? `, замер сломался и выключился в ${S.slom} порциях` : ''}`, '', 'экран                кадров  минут   к/с  >36мс%  >50мс%  поток: середина  95-я  самый долгий, мс'];
  for (const e of S.ekrany) L.push(`${e.ekran.padEnd(20)} ${String(e.kadrov).padStart(6)} ${String(e.minut).padStart(6)} ${String(e.k_s).padStart(5)} ${String(e.d36).padStart(7)} ${String(e.d50).padStart(7)} ${(e.rab_n ? e.rab_ser : '—').padStart(16)} ${(e.rab_n ? e.rab_p95 : '—').padStart(5)} ${String(e.max).padStart(8)}${e.derzhit30 ? '   середина кадров — 30 в секунду' : ''}`);
  const ris = S.ekrany.filter(e => e.ris_s != null); if (ris.length) { L.push('', 'Перерисовки (к/с в таблице — кадры браузера; рисовальщик экрана может рисовать реже):'); for (const e of ris) L.push(`  ${e.ekran}: рисует ${e.ris_s} в секунду при ${e.ris_k_s} кадрах браузера (покой и движение вместе: в покое реже — задумано)${e.palK ? `; с пальцем на холсте ${e.palR} перерисовок на ${e.palK} кадров браузера${e.palP ? `, из них ${e.palP} рисовальщик считал покоем` : ''}${e.ris_malo ? ' — МЕНЬШЕ ПОЛОВИНЫ: под пальцем экран рисует рывками' : ''}` : ''}`); }
  L.push('', 'Кадры 30 в секунду (сравнение внутри одной загрузки страницы):'); for (const v of S.vyvody) L.push(`  ${v.zagr}: ${v.vyvod}`); if (!S.vyvody.length) L.push('  ни в одной загрузке экран не держит 30');
  L.push('', `Скорость: первые ${RANO} минут против минут после ${POZDNO}-й — один и тот же главный экран в одной загрузке (падение — след, не градусы):`);
  const g = x => `${x.k_s} к/с, дольше 36 мс ${x.d36} % (минут ${x.minut}, кадров ${x.kadrov})`; for (const p of S.pary) L.push(`  ${p.ekran} (${p.zagr}): начало ${g(p.n)} → после ${POZDNO}-й ${g(p.p)}`);
  L.push(S.pary.length ? `  всего по парам: начало ${g(S.nachalo)} → после ${POZDNO}-й ${g(S.pozdno)}; разница ${okr(S.pozdno.k_s - S.nachalo.k_s)} к/с` : `  сравнить нечего: ни в одной загрузке нет экрана, который был главным и в первые ${RANO} минут, и после ${POZDNO}-й`);
  L.push('', 'Худшие рывки и зависания (секунда с загрузки, экран, мс, мс от смены экрана):'); for (const r of S.ryvki.slice(0, 10)) L.push(`  ${String(r.s).padStart(5)} с  ${r.ekran.padEnd(20)} ${String(r.ms).padStart(5)} мс  ${String(r.ot).padStart(6)} мс от смены  (${r.id}, заход ${r.zahod})`); if (!S.ryvki.length) L.push('  нет');
  L.push('', 'зависания по экранам: ' + (S.visyat.length ? S.visyat.map(e => `${e.ekran} — ${e.zv} на ${e.zv_s} с${e.kadrov ? '' : ' (кадров нет: одни зависания)'}`).join('; ') : 'нет'));
  L.push(S.palec ? `реже всех рисует, пока палец на экране: ${S.palec.ekran} — ${S.palec.palR} перерисовок на ${S.palec.palK} кадров браузера (${Math.round(S.palec.pal_dolya * 100)} %)${S.palec.ris_malo ? ' — РЫВКИ ПОД ПАЛЬЦЕМ' : ''}` : 'реже всех рисует, пока палец на экране: мало данных (пальца на холсте экрана с рисовальщиком меньше секунды)');
  L.push(S.medl ? `самый медленный экран: ${S.medl.ekran} — ${S.medl.k_s} к/с за ${okr(S.medl.ms / 1000)} с, дольше 36 мс ${S.medl.d36} %, дольше 50 мс ${S.medl.d50} %, самый долгий кадр ${S.medl.max} мс, зависаний ${S.medl.zv}${S.medl.zv ? ` на ${S.medl.zv_s} с` : ''}` : 'самый медленный экран: мало данных');
  return L.join('\n');
}
// Весь отчёт по папке: без замера — одна строка; иначе таблица на каждую пробу и версию.
export function otchet(papka, K, o = {}) {
  const vse = prochitat(papka, o.igrok || null, o.s || 0, o.proba || null), bit = vse.bityh ? `битых порций ${vse.bityh} (в разбор не пошли)` : ''; if (!vse.length) return `Замера нет: писем ${vse.pisem}, с полем zamer 0${bit ? ', ' + bit : ''}`;
  return (bit ? bit[0].toUpperCase() + bit.slice(1) + '\n\n' : '') + poProbam(bezPovtorov(vse)).map(([kto, p]) => pechat(svodka(p, K), kto)).join('\n\n' + '═'.repeat(60) + '\n\n');
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const a = process.argv.slice(2), op = k => { const i = a.indexOf(k); return i > 0 ? a[i + 1] : null; };
  if (!a[0]) { console.error('node proby/neon/zamer_razbor.mjs <папка logi> [--igrok id] [--s времяМс] [--proba имя]'); process.exit(2); }
  const K = JSON.parse(fs.readFileSync(new URL('./svobodno/neon.json', import.meta.url))).zamer;
  console.log(otchet(a[0], K, { igrok: op('--igrok'), s: +(op('--s') || 0), proba: op('--proba') }));
}
