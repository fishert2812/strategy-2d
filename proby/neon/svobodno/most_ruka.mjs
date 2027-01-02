// most_ruka — рука для тестов игры вдвоём: на экране «Вдвоём» (dvoih.js) жмёт за человека то, что экран зовёт нажать: «Играть» и поле проигравшего.
// Тесты боя и связи проверяют своё после экрана, а сам экран держит test_svob_dvoih. Жмёт настоящим событием по настоящей кнопке, в обход правил ничего не делает. Стоп: window.__ruka = 0.
export const EK = '.dv:not(.gv):not(.sk):not([hidden])'; // открытый экран «Вдвоём»
export const RUKA = () => { window.__ruka = 1; setInterval(() => { const L = window.__ruka && window.__onlajn && window.__onlajn.LB, q = L && L.sost().vid, k = q && (q.s === 'D6' || q.s === 'D8' ? '[data-k="glav"]' : q.s === 'P1' && !q.zamok ? '[data-k="vybor"]' : ''); if (!k) return;
  const b = document.querySelector('.dv:not(.gv):not(.sk):not([hidden]) ' + k); if (b) b.click(); }, 150); };
// «Вдвоём» с главного экрана настоящим касанием: в меню «вся сеть» (sv_menyu) — вкладка «Вдвоём», потом её большая кнопка; на новом главном (sv_glavnyj) — строка «Вдвоём»; на прежнем доме — кнопка шторки.
// Меню «вся сеть» стоит вместо вида главного: строки .dv.gv тогда на странице нет совсем, ждать её нельзя.
export const SET = '.mn .taby [data-t="vdvoem"]', SETV = '.mn[data-tab="vdvoem"] .vyzvat';
export const VDV = '.dv.gv:not([hidden]) [data-k="vdvoem"]', vdvoem = async p => { await p.waitForFunction(() => window.__onlajn && window.__onlajn.LB, null, { timeout: 60000 });
  for (let i = 0; i < 8 && !(await p.evaluate(() => window.__onlajn.LB.otkryt())); i++) { // новый главный встаёт позже прежнего дома: жмём то, что сейчас под пальцем, и повторяем, пока «Вдвоём» не открылся
    const k = await p.waitForFunction(([v, st, vs]) => { if (window.__onlajn.LB.otkryt()) return 'открыт'; const s = !document.body.classList.contains('glvk') ? 'button[data-m="drug"]' : !document.querySelector('.mn') ? v : document.querySelector(vs) ? vs : st, e = document.querySelector(s); if (!e || !e.getClientRects().length) return false; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!t && (t === e || e.contains(t)) && s; }, [VDV, SET, SETV], { timeout: 60000 }).then(h => h.jsonValue());
    if (k === 'открыт') break; await p.waitForTimeout(350); await p.click(k, { timeout: 6000 }).catch(() => {}); if (k === SET) continue; /* вкладка сама ничего не открывает */ await p.waitForFunction(() => window.__onlajn.LB.otkryt(), null, { timeout: 3000 }).catch(() => {}); } };
// Позвать по ссылке с главного экрана: ждём код игры и отдаём его.
export const pozvat = async p => { await p.waitForFunction(() => window.__onlajn && document.querySelector('button[data-m="drug"]'), null, { timeout: 60000 }); await p.evaluate(() => { navigator.share = async o => { window.__slal = o; }; }); await vdvoem(p); await p.waitForFunction(() => { const v = window.__onlajn.LB.sost().vid; return v && 'D1 D2 D5'.includes(v.s); }, null, { timeout: 15000 }); await p.waitForTimeout(400); await p.click(EK + ' [data-k="glav"]'); await p.waitForFunction(() => window.__slal && window.__onlajn.sost().kod, null, { timeout: 15000 }); return p.evaluate(() => window.__onlajn.sost().kod); };
// Хвост адреса ссылки друга: метка звонка (drug, пять цифр) и номер приглашения (z, десять цифр) — как в ссылке, которую шлёт сама игра (onlajn.js → ssylka).
export const hvost = p => p.evaluate(() => { const s = window.__onlajn.sost(); return `drug=${s.zv}&z=${s.kod}`; });
export const gruppy = k => String(k).replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3'); // номер, как его видит игрок
export const rukaV = b => { const n = b.newContext.bind(b); b.newContext = async o => { const c = await n(o); await c.addInitScript(RUKA); return c; }; return b; };
// Опасные кнопки меню («Сдаться», «Домой») срабатывают удержанием 0,55 с (pauza.js): держим настоящим нажатием.
export const derzhat = async (p, k, ms = 750) => { const q = await (await p.waitForSelector(`#menu [data-m="${k}"]`)).boundingBox(); await p.mouse.move(q.x + q.width / 2, q.y + q.height / 2); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); };
// Меню «вся сеть» (sv_menyu): «Вдвоём» открывают два касания — раздел «Вдвоём», потом его главная кнопка. Вернёт true, если экран «Вдвоём» открыт через меню,
// и false, если меню на странице нет (тогда тест жмёт строку прежнего главного сам).
const MN = '.mn:not(.zanyat):not([style*="display: none"])';
export const vMenyu = async p => { const est = await p.waitForFunction(q => { if (!window.__onlajn || !window.__onlajn.LB || document.querySelector('#zagruzka')) return false; if (document.querySelector(q)) return 'mn'; if (document.querySelector('.mn')) return false; /* меню на странице, но занято (темнота первого входа, полёт): ждём его, прежний главный под ним не в счёт */ const e = document.querySelector('.dv.gv:not([hidden]) [data-k="vdvoem"]') || document.querySelector('button[data-m="drug"]'); return !!e && e.getClientRects().length > 0 && 'net'; }, MN, { timeout: 180000 } /* вспышка запуска идёт кадрами (около 80, шаг не больше 0,05 с): на машине CI с двумя окнами это больше минуты */).then(h => h.jsonValue()); if (est !== 'mn') return false;
  for (let i = 0; i < 10 && !(await p.evaluate(() => window.__onlajn.LB.otkryt())); i++) { const k = await p.evaluate(q => { const m = document.querySelector(q); return m ? (m.dataset.tab === 'vdvoem' ? '.mn .gl.vyzvat' : '.mn .taby [data-t="vdvoem"]') : ''; }, MN); if (k) await p.click(k, { timeout: 3000 }).catch(() => {}); await p.waitForFunction(() => window.__onlajn.LB.otkryt(), null, { timeout: /taby/.test(k) ? 500 : 2500 }).catch(() => {}); }
  return true; };

// Каждой странице контекста своё окно браузера. Задней вкладке того же окна браузер даёт кадр раз в секунду и реже, а бой вдвоём идёт кадрами (за кадр не больше 15 тактов):
// окно отстаёт, и тест видит «заминку», которой у игрока нет (svob_bystryj и svob_obryv_dvoih на CI, 01.01). Зови сразу после launch. ODNO=1 — по-старому, вкладки одного окна.
// В каждом окне идёт счёт кадров window.__kd: печатай его в строке проверки темпа.
export const svoiOkna = b => { if (process.env.ODNO) return b; const n = b.newContext.bind(b); b.newContext = async o => { const c = await n(o), np = c.newPage.bind(c); let id = '', s = null;
  await c.addInitScript(() => { window.__kd = 0; const f = () => { window.__kd++; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  c.newPage = async () => { if (!s) { const p = await np(), q = await c.newCDPSession(p); id = (await q.send('Target.getTargetInfo')).targetInfo.browserContextId; await q.detach(); s = await b.newBrowserCDPSession(); return p; }
    const [p] = await Promise.all([c.waitForEvent('page'), s.send('Target.createTarget', { url: 'about:blank', browserContextId: id, newWindow: true })]); if (o && o.viewport) await p.setViewportSize(o.viewport); return p; };
  return c; }; return b; };
// Закрытие без падения: подменённый файл ещё качается (route.fetch), а тест уже закрыл страницу — Node падал после зелёных проверок (svob_perehody на CI, 02.01).
// Перед закрытием контекста снимаем подмены: их хвосты больше не ошибка. Ошибки самой игры и проверок это не прячет. Зови сразу после launch.
export const tihoZakryt = b => { const n = b.newContext.bind(b); b.newContext = async o => { const c = await n(o), z = c.close.bind(c); c.close = async q => { for (const p of c.pages()) await p.unrouteAll({ behavior: 'ignoreErrors' }).catch(() => {}); await c.unrouteAll({ behavior: 'ignoreErrors' }).catch(() => {}); return z(q); }; return c; }; return b; };
