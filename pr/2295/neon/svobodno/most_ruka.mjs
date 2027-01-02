// most_ruka — рука для тестов игры вдвоём: на мосту (lobbi.js) жмёт за человека туда, куда мост зовёт: выбрать карту, «готов», новая серия.
// Тесты боя, связи и сета проверяют своё после моста, а сам мост держит test_svob_most. Жмёт настоящим событием по настоящему месту, в обход правил ничего не делает. Стоп: window.__ruka = 0.
export const RUKA = () => { window.__ruka = 1; setInterval(() => { const L = window.__ruka && window.__onlajn && window.__onlajn.LB, q = L && L.sost(); if (!q || !q.est || !q.st || !q.st.drug.est || q.st.ya.gotov || q.st.slit) return;
  const s = q.st, moj = q.L && (q.L.vybor === 3 || q.L.vybor === (window.__onlajn.sost().rol === 'h' ? 1 : 2)), vybor = !s.pobeda && s.karty.length > 1 && s.vybral < 0; if (vybor && !moj) return;
  document.querySelector('#most').dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: innerWidth / 2, clientY: vybor ? innerHeight / 2 : innerHeight * 0.83 })); }, 150); };
export const rukaV = b => { const n = b.newContext.bind(b); b.newContext = async o => { const c = await n(o); await c.addInitScript(RUKA); return c; }; return b; };
// Опасные кнопки меню («Сдаться», «Домой») срабатывают удержанием 0,55 с (pauza.js): держим настоящим нажатием.
export const derzhat = async (p, k, ms = 750) => { const q = await (await p.waitForSelector(`#menu [data-m="${k}"]`)).boundingBox(); await p.mouse.move(q.x + q.width / 2, q.y + q.height / 2); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); };
