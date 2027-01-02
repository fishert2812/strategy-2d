// Перенос прогресса на другой телефон (АРИЗ design/obertka/ariz_perenos_2312.md). Прогресс едет в самой ссылке, после «#»:
// браузер эту часть никуда не отправляет, сервера и чужого ящика нет. Прочесть ссылку может только тот, у кого она есть.
// В ссылке звёзды, времена, следы боёв, место в походе и счётчики. Имён, друзей, номера игрока, журналов и галочек в ней нет.
// Ссылка может быть чужой или обрезанной: чужое не разбираем как есть, а собираем заново из чисел в границах. Одно лишнее — не берём ничего.
import { tx } from './teksty.js';
import { osnova } from './ssylki.js';
import { BLOKOV, UROVNEJ } from './blok.js';

const STRAZHEJ = 5, VERS = '1', METKA = '#perenos=', CHASTEJ = 12, DLINA = 20000, POLEJ = 400;
export const KLYUCHI = [...Array.from({ length: BLOKOV * UROVNEJ }, (_, i) => `${Math.floor(i / UROVNEJ) + 1}.${i % UROVNEJ + 1}`), ...Array.from({ length: STRAZHEJ }, (_, i) => 'с' + (i + 1))];
const cel = (v, ot, d) => Number.isInteger(v) && v >= ot && v <= d, chislo = (v, ot, d) => typeof v === 'number' && Number.isFinite(v) && v >= ot && v <= d;
const v36 = (v, n) => Math.min(Math.max(0, Math.round(v)), 36 ** n - 1).toString(36).padStart(n, '0'), iz36 = s => /^[0-9a-z]+$/.test(s) ? parseInt(s, 36) : NaN;
const summa = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h.toString(36).padStart(7, '0'); }; // от обрыва и опечатки, не от подделки

// Столбцы: один бой — одинаковое число знаков, пустой бой — точки быть не может, поэтому «_».
// След боя — 12 долей от −1 до 1 с шагом 0,01, знак в знак: по три доли в четыре знака. Первый знак четвёрки не бывает «_», с пустым боем не спутать.
const Z64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', D3 = 201 ** 3, sotye = v => Math.round(v * 100) + 100;
const pisDoli = L => { let r = ''; for (let i = 0; i < L.length; i += 3) { const n = (sotye(L[i]) * 201 + sotye(L[i + 1])) * 201 + sotye(L[i + 2]); for (let j = 3; j >= 0; j--) r += Z64[Math.floor(n / 64 ** j) % 64]; } return r; };
const chtDoli = s => { const L = []; for (let i = 0; i < s.length; i += 4) { let n = 0; for (const z of s.slice(i, i + 4)) n = n * 64 + Z64.indexOf(z); if (!cel(n, 0, D3 - 1)) return null; for (const q of [40401, 201, 1]) L.push((Math.floor(n / q) % 201 - 100) / 100); } return L; };
const VREMYA_OT = 5; // победы быстрее 5 с не бывает: такое время в ссылке — подделка, а рекорды видят и друзья
const STOLB = {
  neon_zv_urovni: { n: 1, pis: v => cel(v, 1, 3) ? v36(v, 1) : '', cht: s => cel(iz36(s), 1, 3) ? iz36(s) : null, luchshe: Math.max },
  neon_vremya_urovni: { n: 3, pis: v => chislo(v, VREMYA_OT, 46655) ? v36(v, 3) : '', cht: s => cel(iz36(s), VREMYA_OT, 46655) ? iz36(s) : null, luchshe: Math.min },
  neon_oc_urovni: { n: 2, pis: v => cel(v, 1, 1295) ? v36(v, 2) : '', cht: s => cel(iz36(s), 1, 1295) ? iz36(s) : null, luchshe: Math.max },
  neon_sled_urovni: { n: CHASTEJ / 3 * 4 + 4, luchshe: a => a,
    pis: z => z && Array.isArray(z.s) && z.s.length === CHASTEJ && z.s.every(v => chislo(v, -1, 1)) ? pisDoli(z.s) + v36(cel(z.y, 0, 1295) ? z.y : 0, 2) + (chislo(z.d, -1, 1) ? v36(z.d * 100 + 100, 2) : 'zz') : '',
    cht: s => { const L = chtDoli(s.slice(0, -4)), y = iz36(s.slice(-4, -2)), d = s.slice(-2), g = iz36(d); if (!L || !cel(y, 0, 1295) || d !== 'zz' && !cel(g, 0, 200)) return null; return d === 'zz' ? { s: L, y } : { s: L, y, d: (g - 100) / 100 }; } },
};
const pisStolb = (S, o) => { const r = KLYUCHI.map(k => S.pis(o && o[k]) || '_'.repeat(S.n)); while (r.length && r[r.length - 1][0] === '_') r.pop(); return r.join(''); };
function chtStolb(S, s) { if (s.length % S.n || s.length / S.n > KLYUCHI.length) return null; const o = {}; for (let i = 0; i * S.n < s.length; i++) { const q = s.slice(i * S.n, (i + 1) * S.n); if (q === '_'.repeat(S.n)) continue; const v = S.cht(q); if (v == null) return null; o[KLYUCHI[i]] = v; } return o; }

// svoe — что остаётся от записи на телефоне, где уже играли: силу соперника чужая ссылка не меняет, иначе он надолго станет чужим.
// Остальное — короткие записи. Каждая собирается заново из названных полей; поле не того вида — вся ссылка негодна.
// god(v, m): m — своя запись при отправке, негодное поле пропускаем, остальное едет; без m — чужая ссылка, негодное поле бракует всё.
const pola = (o, F, m) => { if (!o || typeof o !== 'object' || Array.isArray(o)) return null; const r = {}; for (const [k, g] of Object.entries(F)) { if (o[k] == null) continue; if (!g(o[k])) { if (m) continue; return null; } r[k] = o[k]; } return r; };
const c = (a, b) => v => cel(v, a, b), d = (a, b) => v => chislo(v, a, b), MNOGO = 1e6, DEN = /^20\d\d-[01]\d-[0-3]\d$/;
const mesto = (b, m) => { const r = pola(b, { blok: c(1, BLOKOV + 1), uroven: c(0, UROVNEJ - 1), proigr: c(0, MNOGO), vBloke: c(0, MNOGO), boss: c(0, STRAZHEJ), faza: c(0, 1), podryad: c(0, MNOGO) }, m); return r && r.blok && r.uroven != null ? r : null; };
const dalshe = b => b ? b.blok * 10 + (b.boss ? -5 + (b.faza || 0) : b.uroven) : -1; // страж стоит перед первым боем своего блока
const spisok = (ot, d, n) => ({ god: (v, m) => { const q = m && Array.isArray(v) ? v.filter(c(ot, d)).slice(-n) : v; return Array.isArray(q) && q.length <= n && q.every(c(ot, d)) ? [...q] : null; }, luchshe: (a, b) => [...new Set([...a, ...b])] });
const boj = k => typeof k === 'string' && k[0] !== 'с' && KLYUCHI.includes(k), DNEJ = 46655;
const zavtra = (o, m) => { if (!o || typeof o !== 'object' || !cel(o.d, 0, DNEJ) || !Array.isArray(o.vz) || o.vz.length > 1000) return null; const s = m ? Object.fromEntries(Object.entries(o.s || {}).filter(([k, v]) => boj(k) && chislo(v, 0, 1))) : o.s || {}, p = o.p || null; if (typeof s !== 'object' || !Object.entries(s).every(([k, v]) => boj(k) && chislo(v, 0, 1)) || p && !(Array.isArray(p) && p.length === 2 && p.every(boj))) return null;
  const vz = o.vz.map(z => z && String(z.k).split('+').every(boj) && String(z.k).split('+').length === 2 && cel(z.t, VREMYA_OT, 46655) && cel(z.d, 0, DNEJ) ? { k: z.k, t: z.t, d: z.d } : null); return !m && vz.includes(null) ? null : { d: o.d, s: { ...s }, p: p && [...p], vz: vz.filter(Boolean) }; };
const REZHIMY = ['grozd', 'sverhnovaya', 'zagovor', 'brosok', 'roj', 'obychnyj'];
const PROCHEE = {
  neon_blok: { god: mesto, luchshe: (a, b) => dalshe(b) > dalshe(a) ? b : a },
  neon_lestnica: { god: (o, m) => { const r = pola(o, { stupen: c(1, MNOGO), podryad: c(0, MNOGO), shchit: v => typeof v === 'boolean' || cel(v, 0, 9), rekord: c(1, MNOGO) }, m); return r && r.stupen && r.rekord ? r : null; }, luchshe: (a, b) => (b.rekord || 1) > (a.rekord || 1) ? b : a },
  neon_merka: { god: o => { const r = pola(o, { th: d(-20, 20), n: c(0, MNOGO), temp: d(0, 60) }); return r && r.th != null && r.n != null && r.temp != null ? r : null; }, luchshe: (a, b) => b, svoe: () => null },
  neon_rezhimy: { god: (o, m) => { if (!o || typeof o !== 'object') return null; const r = {}; for (const k of REZHIMY) if (o[k]) { const z = pola(o[k], { sila: d(0, 1), partij: c(0, MNOGO), pobed: c(0, MNOGO), luchshee: d(0, MNOGO), uroki: c(0, 99) }, m); if (!z && m) continue; if (m) { if (z.sila == null) z.sila = Math.min(1, Math.max(0, +o[k].sila || 0)); if (z.partij == null) z.partij = z.pobed || 0; } else if (!z || z.sila == null || z.partij == null) return null; r[k] = { luchshee: null, ...z }; } return r; },
    luchshe: (a, b) => { const r = { ...a }; for (const k in b) { const x = a[k], y = b[k]; if (!x) { r[k] = y; continue; } r[k] = { ...x }; for (const q of ['partij', 'pobed', 'uroki', 'luchshee']) if (y[q] != null) r[k][q] = x[q] == null ? y[q] : (q === 'luchshee' ? Math.min : Math.max)(x[q], y[q]); } return r; },
    svoe: v => Object.fromEntries(Object.entries(v).map(([k, z]) => [k, { ...z, sila: 0 }])) },
  neon_rekordy: { god: (o, m) => pola(o, { vremya: d(VREMYA_OT, MNOGO), seriya: c(0, MNOGO), podryad: c(0, MNOGO) }, m), luchshe: (a, b) => { const r = { ...a }; for (const k in b) r[k] = a[k] == null ? b[k] : (k === 'vremya' ? Math.min : Math.max)(a[k], b[k]); return r; } },
  neon_trofei: spisok(1, 999, 200), neon_zoloto: spisok(0, BLOKOV, BLOKOV + 1), // трофеи и блоки без потерь
  neon_nebo: { god: spisok(1, 99999, 400).god, luchshe: (a, b) => [...new Set([...a, ...b])].sort((x, y) => x - y).slice(-400) }, // дни кометы
  neon_zvezdy: { god: (o, m) => { if (!o || typeof o !== 'object' || Array.isArray(o)) return null; if (m) o = Object.fromEntries(Object.entries(o).filter(([k, v]) => /^[1-9]\d{0,2}$/.test(k) && cel(v, 0, 9))); const K = Object.keys(o); return K.length <= 400 && K.every(k => /^[1-9]\d{0,2}$/.test(k) && cel(o[k], 0, 9)) ? { ...o } : null; }, luchshe: (a, b) => { const r = { ...a }; for (const k in b) r[k] = Math.max(r[k] || 0, b[k]); return r; } }, // ★ старой карты
  // «Завтрашняя звезда»: взятые едут десятью знаками каждая, иначе за год ссылка выросла бы вдвое. Своя ждущая звезда остаётся, взятые складываются.
  neon_zavtra: { god: zavtra, vSsylku: o => ({ ...o, vz: o.vz.map(z => z.k.split('+').map(k => v36(KLYUCHI.indexOf(k), 2)).join('') + v36(z.t, 3) + v36(z.d, 3)).join('') }), izSsylki: o => ({ ...o, vz: String(o.vz).match(/.{10}/g)?.map(z => ({ k: [KLYUCHI[iz36(z.slice(0, 2))], KLYUCHI[iz36(z.slice(2, 4))]].join('+'), t: iz36(z.slice(4, 7)), d: iz36(z.slice(7)) })) || [] }),
    luchshe: (a, b) => { const M = new Map(a.vz.map(z => [z.k, z])); for (const z of b.vz) { const x = M.get(z.k); if (!x || z.t < x.t) M.set(z.k, z); } const p = a.p || (a.d ? null : b.p); return { d: a.d, s: a.s, p: p && M.has(p.join('+')) ? null : p, vz: [...M.values()] }; } },
  neon_bez: { god: (o, m) => { const r = pola(o, { vkl: v => typeof v === 'boolean', seriya: c(0, MNOGO), rekord: c(0, MNOGO), partij: c(0, MNOGO), pobed: c(0, MNOGO) }, m); return m && r && !r.partij ? null : r; }, luchshe: (a, b) => { const r = { ...a }; for (const k in b) r[k] = k === 'vkl' ? a.vkl ?? b.vkl : Math.max(a[k] || 0, b[k]); return r; }, svoe: v => ({ ...v, vkl: false }) /* здесь уже играли поход: чужая ссылка режим не переключает */ }, // «Без прицела»: серия побед; выбранный режим у телефона свой, на пустой едет вместе со счётом. Ни одного боя — нести нечего: ссылка читается и прежней сборкой
  // Поля после похода: лучшее время и непобитая цель, 15 знаков на поле (зерно, время ×10, цель ×10; 0 — цель побита). Очередь полей и темп у каждого телефона свои. Ни одного поля — нести нечего: ссылка читается и прежней сборкой
  neon_dalshe: { god: (o, m) => { if (!o || typeof o !== 'object' || !o.L || typeof o.L !== 'object' || Array.isArray(o.L)) return null; const vr = d(0.1, MNOGO), zer = z => /^\d{1,9}$/.test(z), L = Object.entries(o.L), da = ([z, t]) => zer(z) && vr(t); if (!m && (L.length > POLEJ || !L.every(da))) return null; const r = { ...(o.b && cel(o.b, 0, MNOGO) ? { b: o.b } : {}), L: {}, g: {} }; for (const [z, t] of L.filter(da).slice(0, POLEJ)) { r.L[z] = t; const g = o.g && o.g[z]; if (vr(g)) r.g[z] = g; } return Object.keys(r.L).length ? r : null; },
    vSsylku: o => ({ b: o.b || 0, L: Object.entries(o.L).map(([z, t]) => v36(+z, 7) + v36(t * 10, 4) + v36((o.g[z] || 0) * 10, 4)).join('') }), izSsylki: o => { const r = { b: +o.b || 0, L: {}, g: {} }; for (const q of String(o.L).match(/.{15}/g) || []) { const z = iz36(q.slice(0, 7)), g = iz36(q.slice(11)) / 10; r.L[z] = iz36(q.slice(7, 11)) / 10; if (g) r.g[z] = g; } return r; },
    luchshe: (a, b) => { const r = { ...a, L: { ...a.L }, g: { ...a.g }, b: Math.max(a.b || 0, b.b || 0) }; for (const z in b.L) { if (!(z in a.L)) { if (b.g[z]) r.g[z] = b.g[z]; } else if (!b.g[z]) delete r.g[z]; r.L[z] = Math.min(a.L[z] ?? Infinity, b.L[z]); } return r; } },
  neon_final: { god: v => typeof v === 'string' && DEN.test(v) ? v : null, luchshe: (a, b) => a < b ? a : b },
  ...Object.fromEntries(['neon_partij', 'neon_nv_sygrano', 'neon_final_vid', 'neon_prolet', 'neon_seriya'].map(k => [k, { god: v => cel(+v, 0, MNOGO) ? +v : null, luchshe: Math.max }])),
};
export const KLYUCHI_PAMYATI = [...Object.keys(STOLB), ...Object.keys(PROCHEE)]; // всё, что едет; новый ключ прогресса дописать сюда
const b64 = s => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), iz64 = s => atob(s.replace(/-/g, '+').replace(/_/g, '/'));
const chitat = (ls, k) => { try { return JSON.parse(ls.getItem(k) || 'null'); } catch (_) { return null; } };

// Прогресс телефона → строка ссылки. Запись не того вида у себя на телефоне просто не едет: остальное едет.
export function sobrat(ls) {
  const p = {}; for (const [k, q] of Object.entries(PROCHEE)) { const v = chitat(ls, k), g = v == null ? null : q.god(v, true); if (g != null) p[k.slice(5)] = q.vSsylku ? q.vSsylku(g) : g; }
  const s = [VERS, ...Object.entries(STOLB).map(([k, S]) => pisStolb(S, chitat(ls, k))), b64(JSON.stringify(p))].join('.'); return s + '.' + summa(s);
}
// Строка ссылки → { ключ памяти: значение } или null: обрезана, испорчена или в ней не прогресс.
export function razobrat(t) {
  const s = String(t || '').trim(); if (s.length > DLINA) return null; const i = s.lastIndexOf('.'); if (i < 0 || summa(s.slice(0, i)) !== s.slice(i + 1)) return null;
  const q = s.slice(0, i).split('.'), K = Object.keys(STOLB); if (q[0] !== VERS || q.length !== K.length + 2) return null;
  const o = {}; for (let j = 0; j < K.length; j++) { const v = chtStolb(STOLB[K[j]], q[j + 1]); if (!v) return null; if (Object.keys(v).length) o[K[j]] = v; }
  let p; try { p = JSON.parse(iz64(q[q.length - 1])); } catch (_) { return null; } if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
  for (const k in p) { const z = Object.prototype.hasOwnProperty.call(PROCHEE, 'neon_' + k) && PROCHEE['neon_' + k], v = z && p[k] != null ? z.god(z.izSsylki ? z.izSsylki(p[k]) : p[k]) : null; if (v == null || v === false) return null; o['neon_' + k] = v; }
  return o.neon_blok || o.neon_zv_urovni ? o : null;
}
// Свести с тем, что на телефоне: по каждому бою и счётчику остаётся лучшее, убавить прогресс ссылка не может.
export function svesti(ls, o) {
  const r = {}, pust = pusto(ls); for (const [k, v] of Object.entries(o)) { const S = STOLB[k], a = chitat(ls, k);
    if (S) { const m = a && typeof a === 'object' && !Array.isArray(a) ? { ...a } : {}; if (a != null && !Object.keys(m).length && JSON.stringify(a) !== '{}') continue; for (const b in v) m[b] = !m[b] ? v[b] : S.pis(m[b]) ? S.luchshe(m[b], v[b]) : m[b]; r[k] = m; }
    else { const g = a == null ? null : PROCHEE[k].god(a); if (a != null && g == null && !(k === 'neon_dalshe' && a && typeof a === 'object' && a.L && !Object.keys(a.L).length) /* бой 81 начат, но ещё не взят: терять нечего, поля из ссылки берём (круг 3) */) continue; /* свою запись не прочли — она остаётся */ const w = pust || !PROCHEE[k].svoe ? v : PROCHEE[k].svoe(v), z = w == null ? g : g == null ? w : PROCHEE[k].luchshe(g, w); if (z !== g) r[k] = k === 'neon_dalshe' && a ? { ...Object.fromEntries(['s', 'p', 't', 'i'].filter(q => a[q] !== undefined).map(q => [q, a[q]])), ...z } : z; /* ждущее поле и темп после похода у каждого телефона свои: перенос их не стирает (круг 2) */ } } // своя запись осталась — её не переписываем
  return r;
}
export const pusto = ls => !Object.keys(chitat(ls, 'neon_zv_urovni') || {}).length;
// Ссылка из версии игры новее этой: первое число больше нашего. Разобрать её нечем, а совет «скопируй целиком» был бы неправдой — зовём обновить игру.
export const novee = t => { const m = /^(\d{1,6})\./.exec(izSsylki(t)); return !!m && +m[1] > +VERS; };
// Начатый свой бой похода (neon_sohr — стоит на паузе, neon_otlozh — отложен перед уроком или переигровкой) помнит место, с которого начат (partiya.ub), а продолжает его игра
// по месту из neon_blok. Перенос сдвинул место — бой 8 открывался под кнопкой «бой 41», и победа записывала бой 41 (приёмка 26.12, находка 3).
// nachatye(ls, m) — какие начатые бои не с места m. Такой бой за чужой не засчитываем и молча не стираем: вопрос говорит о нём до согласия, а взяв прогресс, убираем.
// Место не сдвинулось (ссылка позади или с того же места) — m нет, бой остаётся. Переигровка, вызов и случайная карта места не двигают: их не трогаем.
export const NACHATYE = ['neon_sohr', 'neon_otlozh'];
export const neTam = (p, m) => { const u = p && !p.pere && !p.vyzov && p.karta == null && p.ub; return !!m && !!u && (u.blok !== m.blok || u.uroven !== m.uroven || (u.boss || 0) !== (m.boss || 0)); }; // бой похода p начат не с места m
export const nachatye = (ls, m) => NACHATYE.filter(k => neTam((chitat(ls, k) || {}).partiya, m));
export const izSsylki = t => { const s = String(t || '').replace(/%23perenos=/i, METKA) /* мессенджер заменил «#» на «%23» */, i = s.indexOf(METKA), q = (i < 0 ? s : s.slice(i + METKA.length)).trim().slice(0, DLINA + 100), m = /^1(?:\.[\w-]*){5}\.[0-9a-z]{7}/.exec(q); return m ? m[0] : q; }; // вставить можно и письмо со ссылкой: лишнее до и после отрезаем
// Записать всё или ничего: память телефона кончилась — прежний прогресс возвращается целым.
export function zapisat(ls, o) { const n = Object.entries(svesti(ls, o)), b = n.map(([k]) => [k, ls.getItem(k)]);
  try { for (const [k, v] of n) ls.setItem(k, JSON.stringify(v)); if (typeof window !== 'undefined' && window.__neLeglo && n.some(([k]) => window.__neLeglo(k))) throw Error('память полна'); /* proba.js при полной памяти держит запись до закрытия вкладки и не бросает: такой перенос пропал бы молча (проверка 25.12) */ return true; } catch (_) { for (const [k] of b) ls.removeItem(k); for (const [k, v] of b) if (v != null) ls.setItem(k, v); return false; } }

export function sozdat({ D, vkl }) { // D — neon.json; vkl() — включена ли галочка sv_perenos
  const ls = localStorage, T = k => tx(D.tekst, 'perenos.' + k);
  const chto = o => { const z = Object.keys((o ? o.neon_zv_urovni : chitat(ls, 'neon_zv_urovni')) || {}).length; return tx(D.tekst, 'perenos.boev', { n: z, iz: KLYUCHI.length }); };
  const ssylka = () => osnova(D.ssylki) + '?perenos=1' + METKA + sobrat(ls); // «?perenos=1» перед «#»: мессенджер заменит «#» на «%23» — адрес всё равно ведёт на игру (без «?» он вёл бы на страницу «не найдено»), и prinyat достанет прогресс из адреса
  const okno = (stroki, knopki) => new Promise(r => { const e = document.createElement('div'); e.id = 'perenos'; const v = e.appendChild(document.createElement('div')), el = (t, s) => { const q = v.appendChild(document.createElement(t)); q.textContent = s; return q; }; stroki.forEach(s => { if (Array.isArray(s)) el('p', s[0]).className = s[1]; else el('p', s); }); /* [слова, класс]: tih — пояснение, vazh — о чём игрок должен знать до согласия */ knopki.forEach(([k, t]) => { const q = el('button', t); q.dataset.p = k; if (k === 'da') q.className = 'gl'; }); e.addEventListener('click', q => { const b = q.target.closest('[data-p]'); if (b) { e.remove(); r(b.dataset.p); } }); document.body.appendChild(e); });
  async function vzyat(t) { // 'ok' | 'net' — передумал | 'ploho' — не прочлась | 'novee' — ссылка из версии новее | 'polna' — в памяти телефона нет места
    const o = razobrat(izSsylki(t)); if (!o) return novee(t) ? 'novee' : 'ploho';
    const nach = nachatye(ls, svesti(ls, o).neon_blok); // место в походе сдвинется, а здесь начат бой с прежнего места: спрашиваем и на телефоне без побед
    if ((!pusto(ls) || nach.length) && await okno([`${T('v_ssylke')} ${chto(o)}`, `${T('zdes')} ${chto()}`, [T('luchshee'), 'tih'], ...(nach.length ? [[T('nachatyj'), 'vazh']] : [])], [['da', T('vzyat')], ['net', T('net')]]) !== 'da') return 'net';
    if (!zapisat(ls, o)) return 'polna'; for (const k of nach) ls.removeItem(k); api.vzyato = true; /* main.js: уходя со страницы, начатый бой обратно не пишем */ return 'ok';
  }
  const api = { vkl, sobrat: () => sobrat(ls), ssylka, vzyat, vzyato: false,
    // Поход с другой нашей ссылки (hranit.js): здесь уже играли, поэтому решает игрок. rezhimy — боёв похода там не больше, больше сыграно в других режимах
    sosed: async ({ boev, rezhimy, nach }) => await okno([T('sosed'), ...(rezhimy ? [T('sosed_rezhimy')] : [`${T('tam')} ${tx(D.tekst, 'perenos.boev', { n: boev, iz: KLYUCHI.length })}`, `${T('zdes')} ${chto()}`]), [T('luchshee'), 'tih'], ...(nach ? [[T('nachatyj'), 'vazh']] : [])], [['da', T('vzyat')], ['net', T('net')]]) === 'da',
    async prinyat() { // при запуске, до первого чтения прогресса; ссылка из строки адреса убирается сразу
      addEventListener('hashchange', () => { if (vkl() && location.hash.startsWith(METKA)) location.reload(); });
      const adres = (q, hash = '') => { const s = q.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + hash); }; // q.size есть не в каждом Safari
      const q = new URLSearchParams(location.search); if (q.has('kopiya')) { q.delete('kopiya'); adres(q, location.hash); await okno([T('ustarel'), ...(vkl() ? [T('ustarel_kak')] : [])], [['da', T('ponyatno')]]); } // ссылка с кодом из старой игры: копий под кодом больше нет, говорим об этом
      const kod = /%23perenos=([^&#]*)/i.exec(location.search); // мессенджер заменил «#» на «%23»: прогресс приехал в самом адресе и с каждой загрузкой уходил бы на сайт — из адреса убираем его всегда
      if (kod) adres(new URLSearchParams(location.search.replace(/%23perenos=[^&#]*/i, '')), location.hash);
      const t = location.hash.startsWith(METKA) ? location.hash : kod ? METKA + kod[1] : ''; if (!vkl() || !t) return '';
      { const q = new URLSearchParams(location.search); q.delete('perenos'); adres(q); } const r = await vzyat(t); if (r === 'ploho' || r === 'novee' || r === 'polna') await okno([T(r)], [['da', T('ponyatno')]]); return r;
    },
    okno: kn => `<h1>${T('zagolovok')}</h1><div class="kblok"><p>${T('kak')}</p>` + kn('per_ssylka', T('otpravit'), true) + `<p class="tih">${T('bez_imen')}</p></div><div class="kblok"><p>${T('est')}</p><input id="perpole" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${T('vstav')}">` + kn('per_vzyat', T('zabrat')) + '<p id="persost"></p></div>' + kn('kop_nazad', T('nazad')),
    nazhal(k, b) { // кнопки окна; true — наша
      const skop = u => navigator.clipboard.writeText(u).then(() => { b.textContent = T('skopirovana'); }, () => { const p = document.getElementById('perpole'); p.value = u; p.select(); });
      if (k === 'per_ssylka') { const u = ssylka(); if (navigator.share) navigator.share({ url: u }).catch(e => { if (e.name !== 'AbortError') skop(u); }); else skop(u); }
      else if (k === 'per_vzyat') vzyat(document.getElementById('perpole').value).then(r => { if (r === 'ok') location.reload(); else if (r !== 'net') document.getElementById('persost').textContent = T(r); });
      else return false; return true;
    } }; return api;
}
