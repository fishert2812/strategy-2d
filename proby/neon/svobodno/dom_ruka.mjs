// dom_ruka — рука для тестов, которые идут и по прежнему дому, и по новому главному экрану. Какой экран перед ней, узнаёт со страницы (класс glvk у body), а не из имени сборки.
// Жмёт только настоящим касанием и только то, что стоит на месте и лежит под пальцем сверху: закрытая или едущая кнопка касания не получит.
export const GV = '.dv.gv:not([hidden])', GL = GV + ' [data-k="glav"], .mn:not(.zanyat):not([style*="display: none"]) .gl.igrat', IT = '.dv.it.bere:not([hidden])', PB = '.dv.pb:not([hidden]):not(.vhod)', IG = '.dv.ig:not([hidden]):not(.vhod)', NS = '.dv.ns:not([hidden])';
export const zhd = (p, f, a, ms = 25000) => p.waitForFunction(f, a, { timeout: ms, polling: 40 }).then(() => true, () => false);
export const vidno = (p, s, ms) => zhd(p, q => !!document.querySelector(q), s, ms);
// Новый ли главный экран показывает эта сборка: открываем игру чистым телефоном с одним боем за плечами и смотрим
export async function novyj(b, U) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), p = await c.newPage(); await c.addInitScript(() => localStorage.setItem('sv_neon_blok', '{"blok":2,"uroven":1,"boss":0}')); await p.goto(new URL('?test=1', U).href); await zhd(p, () => window.__neon && document.querySelector('#menu.on'), null, 60000); const da = await p.evaluate(() => document.body.classList.contains('glvk')); await c.close(); return da; }
export const glavnyj = async (p, ms = 40000) => { const da = await zhd(p, q => window.__neon && document.querySelector(q) && !document.querySelector('#zagruzka'), GL, ms); await p.waitForTimeout(700); return da; };
// Место кнопки: ждём, пока она не едет 5 кадров подряд и лежит сверху. Не дождались — null
export const mesto = (p, s, ms = 9000) => p.waitForFunction(s => { const e = document.querySelector(s), M = window.__dr || (window.__dr = {}); if (!e || !e.getClientRects().length || e.disabled) { M[s] = null; return false; } const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, t = document.elementFromPoint(x, y), k = [x, y].join(), m = M[s]; M[s] = m && m.k === k && t && (t === e || e.contains(t)) ? { k, n: m.n + 1 } : { k, n: 0 }; return M[s].n >= 5 && [x, y, r.width, r.height]; }, s, { timeout: ms, polling: 'raf' }).then(h => h.jsonValue(), () => null);
export const zhat = async (p, s, ms) => { const m = await mesto(p, s, ms); if (m) await p.touchscreen.tap(m[0], m[1]); return !!m; };
// Бой идёт: ни меню, ни экрана поверх него
export const vBoyu = (p, ms = 12000) => zhd(p, () => !document.querySelector('#menu.on, .dv:not([hidden])') && window.__neon.S && !window.__neon.S.itog && window.__neon.S.t > 0.3, null, ms);
// Конец боя: тем же событием, каким его объявляет sim.js (без ?test=1 короткого пути игра не даёт)
export const konec = async (p, kto) => { await p.evaluate(k => { if (window.__neon.konec) return window.__neon.konec(k); const S = window.__neon.S; S.itog = k; S.sob.push({ tip: 'konec', kto: k }); }, kto); return vidno(p, IT + ' .gl', 30000); };
export const slova = (p, s) => p.evaluate(q => { let e = document.querySelector(q); if (e && e.matches('.mn .gl.igrat')) return e.firstElementChild.textContent.trim(); /* кнопка меню «вся сеть» в две строки: слово («Играть», «Продолжить») и под ним номер боя — берём слово */ return e ? e.innerText.replace(/\s*\n+\s*/g, ' | ').trim() : ''; }, s);
// Планеты поля одной строкой: по ней видно, то же это поле или другое
export const pole = p => p.evaluate(() => window.__neon.S.doma.map(d => [d.x, d.y, d.tip].join()).join(' '));
// Из боя домой через паузу: пауза, потом «Домой»
export const domoj = async p => { for (let i = 0; i < 3; i++) { if (!(await zhat(p, '#pz'))) return false; if (await zhat(p, '#menu.on [data-m="dom"]', 3000)) return glavnyj(p, 15000); } return false; }; // угол паузы в первый миг боя виден, но касание ещё не берёт (поле въезжает): игрок касается снова, рука теста тоже — до трёх раз
// Память игры до первого открытия (приставка sv_), один раз на телефон
export const pamyat = (c, P) => c.addInitScript(P => { if (localStorage.getItem('sv__s')) return; localStorage.setItem('sv__s', '1'); for (const k in P) localStorage.setItem('sv_' + k, typeof P[k] === 'object' ? JSON.stringify(P[k]) : String(P[k])); }, P);
// Сломать строку в файле игры: самопроверка. Нет строки — тест падает, а не зеленеет
export const slomat = (c, [f, a, z]) => c.route(q => q.pathname.endsWith('/' + f), async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(a)) throw Error('слом: нет строки в ' + f); await r.fulfill({ response: o, body: t.replace(a, () => z) }); });
