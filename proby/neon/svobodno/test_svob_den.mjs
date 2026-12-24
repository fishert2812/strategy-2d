// test_svob_den: лучи дня и серия дней (den.js, доска строка 22). Часть 1 — правило суток на часах-подделке (без браузера).
// Часть 2 — настоящий браузер 390×844: серия из памяти видна лучами дома; новичок без лучей.
// Самопроверка: модуль с нарочно сломанным ростом серии обязан дать красное.
// Запуск: node proby/neon/svobodno/test_svob_den.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер.
import { pochemu } from './test_pom_galki.mjs';
import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url'; import { execSync } from 'node:child_process';
const tut = path.dirname(fileURLToPath(import.meta.url)), V = JSON.parse(fs.readFileSync(path.join(tut, 'galaktika.json'), 'utf8')).dom.den;
let n = 0, plohih = 0; const ok = (u, t) => { n++; console.log((u ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!u) plohih++; };
const kod = fs.readFileSync(path.join(tut, 'den.js'), 'utf8'), LOM = 'Math.min(V.max, s.n + 1) : 1';
const modul = async t => (await import('data:text/javascript;base64,' + Buffer.from(t).toString('base64'))).sozdat;
const T = (den, ch, min = 0) => new Date(2026, 11, den, ch, min).getTime(); // декабрь 2026, местное время
async function sutki(sozdat) { const pam = {}; let now = T(1, 21); const D = sozdat({}, { V, mem: { getItem: k => pam[k] || null, setItem: (k, v) => { pam[k] = v; } }, klyuch: 'd', chas: () => now }), v = [];
  v.push(D.sost().n === 0); /* 0 новичок без лучей */ D.boj(); v.push(D.sost().n === 1 && D.sost().segodnya); /* 1 первый бой — 1 луч */
  now = T(1, 23); v.push(D.boj() === false && D.sost().n === 1); /* 2 второй бой суток не растит */
  now = T(2, 2); v.push(D.boj() === false && D.sost().segodnya); /* 3 02:00 ночи — тот же вечер */
  now = T(2, 12); const s4 = D.sost(); v.push(s4.n === 1 && !s4.segodnya && !s4.led); /* 4 утро: лучи ждут */ D.boj(); v.push(D.sost().n === 2); /* 5 день 2 — 2 луча */
  now = T(4, 20); const s6 = D.sost(); v.push(s6.n === 2 && s6.led && !s6.segodnya); /* 6 пропуск дня: серия цела, лёд */ D.boj(); v.push(D.sost().n === 3 && !D.sost().led); /* 7 бой после льда +1 */
  now = T(7, 20); v.push(D.sost().n === 0); /* 8 два пропуска: лучей нет */ D.boj(); v.push(D.sost().n === 1); /* 9 серия с одного */
  for (let i = 8; i < 28; i++) { now = T(i, 20); D.boj(); } v.push(D.sost().n === V.max); /* 10 предел */
  now = T(28, 20); D.boj(); const a = D.sost(true); now += V.rost_ms / 2; const b = D.sost(true); now += V.rost_ms; v.push(a.novyj === 1 && b.novyj === 1); /* 11 на пределе новый луч не растёт заново */
  const p2 = {}; now = T(1, 21); const E = sozdat({}, { V, mem: { getItem: k => p2[k] || null, setItem: (k, x) => { p2[k] = x; } }, klyuch: 'd', chas: () => now }); E.boj(); const r0 = E.sost().novyj, r1 = E.sost(true).novyj; now += V.rost_ms / 2; const r2 = E.sost(true).novyj; now += V.rost_ms; v.push(r0 === 0 && r1 === 0 && r2 > 0.4 && r2 < 0.6 && E.sost(true).novyj === 1); /* 12 рост луча идёт с первого показа дома */
  const p3 = {}; let KV = null; now = T(1, 21); const F = sozdat({}, { get V() { return KV; }, mem: { getItem: k => p3[k] || null, setItem: (k, y) => { p3[k] = y; } }, klyuch: 'd', chas: () => now }); F.boj(); now = T(2, 21); F.boj(); KV = V; v.push(F.sost().n === 2 && F.sost().segodnya); /* 13 бои до загрузки чисел не теряются */
  return v; }
const IM = ['новичок без лучей', 'первый бой: 1 луч, «сегодня»', 'второй бой суток серию не растит', 'бой в 02:00 — тот же вечер', 'утром лучи ждут боя', 'день 2: 2 луча', 'пропуск дня: серия цела, лёд', 'бой после льда: +1', 'два пропуска: лучей нет', 'после обрыва серия с одного луча', `предел ${V.max} лучей`, 'на пределе луч заново не растёт', 'новый луч растёт с первого показа дома', 'бои до загрузки чисел карты не теряются'];
(await sutki(await modul(kod))).forEach((u, i) => ok(u, 'сутки: ' + IM[i]));
if (!process.env.BEZ_SAMO) { if (!kod.includes(LOM)) { ok(false, 'самопроверка: в den.js нет строки роста — обнови тест'); } else { const v = await sutki(await modul(kod.replace(LOM, 's.n : 1'))); ok(!v[5] && !v[7], `самопроверка: сломанный рост серии пойман (день 2: ${v[5]}, после льда: ${v[7]})`); } }
const NET = pochemu('лучи дня на доме-галактике', { zamena: ['sv_glavnyj'] }); if (NET) console.log('  ' + NET);
const URL0 = NET ? '' : process.argv[2]; let stranic = 0;
if (URL0) { const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
  const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
  const str = async (den) => { stranic++; const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU' }), osh = [];
    await ctx.addInitScript(([o, g]) => { try { localStorage.setItem('sv_neon_opyty', JSON.stringify({ sv_dom: 'vkl' })); if (o) { const t = Date.now(), d = Math.floor((t - new Date(t).getTimezoneOffset() * 60000 - g * 3600000) / 86400000); if (!localStorage.getItem('sv_neon_den')) localStorage.setItem('sv_neon_den', JSON.stringify({ d: d - o.nazad, n: o.n, ros: false, rt: 0 })); } } catch (_) {} }, [den, V.granica_ch]);
    const p = await ctx.newPage(); p.on('pageerror', e => osh.push(e.message)); await p.goto(URL0 + '?nebo=0'); await p.waitForFunction(() => window.__dom && window.__dom.da() && window.__dom.info() && window.__dom.info().den, null, { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(800);
    return { p, ctx, osh, den: () => p.evaluate(() => { const i = window.__dom.info(); return i && i.den; }) }; };
  { const s = await str(null), d = await s.den(); ok(!!d && d.n === 0, `дом новичка: лучей ${d && d.n}`); ok(!s.osh.length, 'новичок: ошибок страницы нет' + (s.osh[0] ? ': ' + s.osh[0] : '')); await s.ctx.close(); }
  { const s = await str({ n: 5, nazad: 1 }), d = await s.den(); ok(!!d && d.n === 5 && !d.segodnya && !d.led, `серия 5, вчера играл: лучей ${d && d.n}, ждут боя`);
    await s.p.evaluate(() => window.__den.boj()); await s.p.waitForTimeout(400); const e = await s.den(); await s.p.waitForTimeout(V.rost_ms + 400); const f = await s.den();
    ok(!!e && e.n === 6 && e.segodnya && e.novyj < 1 && !!f && f.novyj === 1, `после боя дня: лучей ${e && e.n}, «сегодня» ${e && e.segodnya}, новый луч вырос с ${e && e.novyj.toFixed(2)} до ${f && f.novyj}`);
    ok(!s.osh.length, 'серия: ошибок страницы нет' + (s.osh[0] ? ': ' + s.osh[0] : '')); await s.ctx.close(); }
  { const s = await str({ n: 4, nazad: 2 }), d = await s.den(); ok(!!d && d.n === 4 && d.led, `пропущен день: лучей ${d && d.n}, лёд ${d && d.led}`); await s.ctx.close(); }
  await b.close(); }
console.log(`ПАСПОРТ: заказано 14 правил суток, самопроверка и ${URL0 ? 3 : 0} страницы 390×844; вышло: проверок ${n}, страниц ${stranic}, провалов ${plohih}`);
console.log(plohih ? 'svob_den: ПРОВАЛ' : `svob_den: ок, проверок ${n}`); process.exit(plohih ? 1 : 0);
