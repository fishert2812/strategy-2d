// zavtra.js — «Завтрашняя звезда» (галочка sv_zavtra; АРИЗ design/neon_dom/ariz_zavtra_2312.md): два самых горячих боя дня к утру сливаются в один новый.
// Правило: планеты — от одного боя, камни, порталы и закон — от другого; какой от какого, говорит таблица годных пар (zavtra.json, её посчитали роботы).
// Невзятая звезда ждёт сколько угодно. Сутки начинаются в granica_ch утра. Экрана модуль не касается.
// K: { V → числа neon.json → nebo_dom.zavtra, T → таблица zavtra.json, hran(ключ, значение?), chas() → мс, trudnye() → бои похода, самые трудные для игрока впереди }.
export const VSE = []; for (let b = 1; b < 16; b++) for (let u = 1; u < 6; u++) VSE.push(b + '.' + u); // порядок боёв в таблице
export const mesto = (i, j) => i * VSE.length - i * (i + 1) / 2 + j - i - 1; // место пары i < j в строке таблицы
export function sozdat(GS, K) {
  const KL = 'neon_zavtra', imya = p => p.join('+'), sut = t => Math.floor((t - new Date(t).getTimezoneOffset() * 60000 - K.V.granica_ch * 3600000) / 86400000);
  // Пара → [чьи планеты, чьи камни и закон]; негодная пара — null
  const sobrat = (a, b) => { let i = VSE.indexOf(a), j = VSE.indexOf(b); if (i < 0 || j < 0 || i === j) return null; if (i > j) [i, j] = [j, i]; const g = K.T.pary[mesto(i, j)]; return g === '1' ? [VSE[i], VSE[j]] : g === '2' ? [VSE[j], VSE[i]] : null; };
  // Два самых горячих боя, которые можно соединить: чем меньше сумма мест, тем пара горячее. Боёв дня не хватило — добавляем самые трудные бои похода
  function vybrat(s, vz) {
    const L = Object.keys(s).sort((a, b) => s[b] - s[a]), byli = new Set(vz.map(z => z.k)), g = L.length; for (const k of K.trudnye()) if (!L.includes(k)) L.push(k);
    let luch = null, ves = Infinity; const nedavno = new Set(vz.slice(-(K.V.svezhih || 0) || vz.length).flatMap(z => z.k.split('+'))); /* бои последних звёзд не повторяем: иначе новый бой с виду и по имени тот же */ for (let i = 0; i < L.length && i < ves; i++) for (let j = i + 1; j < L.length && i + j < ves; j++) { const p = sobrat(L[i], L[j]); if (p && !byli.has(imya(p)) && !p.some(k => nedavno.has(k))) { luch = p; ves = i + j; } }
    return luch && { p: luch, svoih: luch.filter(k => L.indexOf(k) < g).length };
  }
  const chit = () => { const o = K.hran(KL) || {}; return { d: o.d | 0, s: o.s || {}, p: Array.isArray(o.p) ? o.p : null, vz: Array.isArray(o.vz) ? o.vz : [] }; }, pisat = o => K.hran(KL, o);
  // Утро: вчерашние бои становятся звездой, если прошлая уже взята. Первый раз звезда приходит сразу
  function utro() { const o = chit(), d = sut(K.chas()); if (d === o.d) return o; if (o.d && d < o.d) return o; /* часы перевели назад — ждём */ if (!o.p) { const v = vybrat(o.s, o.vz); o.p = v && v.p; } o.s = {}; o.d = d; pisat(o); return o; }
  return {
    zvezda() { const o = utro(); return o.p && { pl: o.p[0], zak: o.p[1], k: 'з' + imya(o.p), n: o.vz.length }; }, // бой, который ждёт сейчас
    zavtra() { const o = utro(); if (o.p) return null; const v = vybrat(o.s, o.vz); return v && v.p; }, // пара, которая сойдётся к утру; пока звезда не взята, новой пары нет
    vzyatye: () => chit().vz,
    // Конец боя похода: накал — насколько близко было к другому исходу (победа: наименьшая доля сил, поражение: наибольшая)
    boj(k, pobeda, minDol, maxDol) { if (!VSE.includes(k)) return; const o = utro(), n = pobeda ? 1 - (minDol ?? 0.5) : maxDol ?? 0.5; o.s[k] = Math.max(o.s[k] || 0, Math.round(n * 100) / 100); pisat(o); },
    vzyal(z, t) { const o = utro(); if (!o.p || 'з' + imya(o.p) !== z.k) return false; o.vz.push({ k: imya(o.p), t: Math.round(t), d: o.d }); o.p = null; pisat(o); return true; },
    // Уровень для боя: всё от zak, планеты от pl; своей цели и урока у звезды нет
    uroven(uPl, uZak) { const { urok, varianty, et, nov, ...u } = uZak; return { ...u, doma: uPl.doma, chervo: uZak.chervo || uPl.chervo || null, cel: null }; },
    semya: k => 1000 + 37 * ([...k].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 9973, 7) % 10), // расклад постоянный и один из тех, что играл робот
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['9c5b822'] = 1;
