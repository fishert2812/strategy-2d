// test_svob_v_prilozhenii: всё, что игра просит при запуске, в бою, на паузе, на итоге и в четырёх других играх, лежит в сборке приложения (app/sobrat.sh).
// Сборку отдаёт свой сервер, как WKWebView: чего в папке нет, то 404. Два захода: галочки как в данных и те, что ждут включения (выключенные sv_…).
// 24.12 папки pauza2 и menyu в приложение не попали, игра стояла на «Нет связи», а поймал это только симулятор.
// Самопроверка: сборка без файла запуска и сборка без файла, который игра впервые просит уже после начала боя, обязаны дать красное.
// Запуск: node test_svob_v_prilozhenii.mjs <папка сборки>; PW — путь к playwright, CHROME — браузер.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), WWW = path.resolve(process.argv[2]), t0 = Date.now();
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
// Чего в приложении нет нарочно (app/sobrat.sh, LISHNIE_FAJLY): уровни двух проб, без них игра берёт urovni.json
const NAROCHNO = /^(urovni_[rk]\.json|favicon\.ico)$/;
let net = new Map(), prosili = new Map(), etap = '', bez = '';
const srv = http.createServer((q, r) => { let f = decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html'; const p = path.join(WWW, f);
  if (!prosili.has(f)) prosili.set(f, etap); const est = p.startsWith(WWW + path.sep) && f !== bez && fs.existsSync(p) && fs.statSync(p).isFile();
  if (!est) { if (!NAROCHNO.test(f) && !net.has(f)) net.set(f, etap); r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(k => srv.listen(0, '127.0.0.1', k)); const U = `http://127.0.0.1:${srv.address().port}/index.html?test=1&posylka=net`;
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const O = JSON.parse(fs.readFileSync(path.join(WWW, 'neon.json'))).opyty, ZHDUT = O.filter(o => o.vykl && o.k.startsWith('sv_')).map(o => o.k);

async function stranica(pamyat, galki) { const c = await b.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' });
  await c.addInitScript(([z, g]) => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: {} }; if (localStorage.getItem('uzhe')) return; const o = { uzhe: 1, sv__gotovo: '1', ...z, sv_neon_opyty: Object.fromEntries(g.map(k => [k, 'vkl'])) }; for (const k in o) localStorage.setItem(k, JSON.stringify(o[k])); }, [pamyat, galki]);
  await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); const p = await c.newPage(); // в приложении сети может не быть
  p.zhdat = (f, a, ms = 15000) => p.waitForFunction(f, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
  p.idet = (ms = 12000) => p.zhdat(() => { const S = window.__neon && window.__neon.S; return !!S && !S.itog && S.t > 0.3 && !document.querySelector('#menu.on'); }, null, ms);
  // первая видимая кнопка из списка, касанием
  p.kas = async sp => { for (const q of sp) for (const e of await p.locator(q).all()) { const r = await e.boundingBox().catch(() => null); if (!r || r.width < 5 || !(await e.isVisible())) continue; const x = r.x + r.width / 2, y = Math.min(r.y + r.height / 2, 868); if (!(await e.evaluate((e, [x, y]) => { const t = document.elementFromPoint(x, y); return !!t && (e.contains(t) || t.contains(e)); }, [x, y]))) continue; await p.touchscreen.tap(x, y); return q; } return ''; };
  return p; }
const IGRAT = ['.mn .gl.igrat', '.dv.gv:not([hidden]) [data-k=glav]', '#menu.on [data-m="dalshe"]', '#menu.on .gl'];
const zapusk = async p => { etap = 'запуск'; await p.goto(U); const da = await p.zhdat(() => !!window.__neon && !document.querySelector('#zagruzka'), null, 30000); await p.waitForTimeout(3500); return da; };
const vBoj = async p => { etap = 'бой'; if (await p.idet(1500)) return true; for (let i = 0; i < 3; i++) { await p.kas(IGRAT); if (await p.idet(8000)) return true; } return false; };
const pobeda = async p => { for (let i = 0; i < 16; i++) { const g = await p.evaluate(() => { const N = window.__neon, S = N.S; if (S.itog) return null; for (const d of S.doma) if (d.vlad === 2) d.n = 0; else if (d.vlad === 1) d.n = 40; const h = S.doma.find(q => q.tip === 'hq' && q.vlad === 2), a = S.doma.find(q => q.vlad === 1); return h && a ? [N.vPx(a.x, a.y), N.vPx(h.x, h.y)] : null; }); if (!g) break;
  const [a, z] = g; await p.mouse.move(a[0], a[1]); await p.mouse.down(); for (let k = 1; k <= 6; k++) await p.mouse.move(a[0] + (z[0] - a[0]) * k / 6, a[1] + (z[1] - a[1]) * k / 6); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(700); } return p.zhdat(() => !!window.__neon.S.itog, null, 8000); };
const PAUZA = ['#pauza', '[data-m="pauza"]', '#knp', 'button[aria-label="Пауза"]'];
const VETERAN = { sv_neon_zahodov: 30, sv_neon_partij: 60, sv_neon_prolet: 1, sv_neon_blok: { blok: 7, uroven: 1, boss: 0, proigr: 0, vBloke: 0 }, sv_neon_lestnica: { stupen: 31, podryad: 0, shchit: false, rekord: 31 }, sv_neon_zv_urovni: Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`${Math.floor(i / 5) + 1}.${i % 5 + 1}`, 2])) };

// Четыре другие игры: вход на прежнем доме или вкладка «Игры» нового меню
const otkrytIgru = async (p, k, i) => { const est = q => p.evaluate(q => { const e = document.querySelector(q); if (e) e.click(); return !!e; }, q);
  if (!await est(`#menu [data-m="neb_${k}"]`)) { await p.kas(['.mn .taby [data-t=igry]']); await p.waitForTimeout(1200); await p.evaluate(i => { const e = document.querySelectorAll('.mn .igry .kart')[i]; if (e) e.click(); }, i); }
  return p.zhdat(() => !!(window.rz && window.rz.S), null, 15000); };
// kak: 'vse' — весь путь; 'boj' — запуск и начало боя; 'igra' — запуск и одна другая игра
async function obhod(galki, kak, bezFajla = '') { net = new Map(); prosili = new Map(); bez = bezFajla; const r = {}, IGRY = ['grozd', 'sverhnovaya', 'zagovor', 'brosok'];
  const s = async (pamyat, f) => { const p = await stranica(pamyat, galki); try { return await f(p); } finally { await p.context().close(); } };
  if (kak !== 'igra') await s({}, async p => { r.zapusk = await zapusk(p); r.boj = r.zapusk && await vBoj(p); if (r.boj && kak === 'vse') { r.itog = await pobeda(p); etap = 'итог'; await p.waitForTimeout(3000); } });
  if (kak === 'vse') await s(VETERAN, async p => { r.boj2 = await zapusk(p) && await vBoj(p); if (!r.boj2) return; etap = 'пауза'; await p.waitForTimeout(1200); await p.kas(PAUZA); r.pauza = await p.zhdat(() => document.querySelector('#menu.on') || [...document.querySelectorAll('.pz2, .pz, .dv, [class*="pauza"]')].some(e => e.offsetHeight > 200 && getComputedStyle(e).visibility !== 'hidden'), null, 5000); await p.waitForTimeout(1000); });
  if (kak !== 'boj') { r.igr = 0; for (const [i, k] of (kak === 'igra' ? IGRY.slice(0, 1) : IGRY).entries()) await s(VETERAN, async p => { await zapusk(p); etap = 'игра ' + k; if (await otkrytIgru(p, k, i)) { r.igr++; await p.waitForTimeout(1500); } }); }
  return { r, net: [...net], prosili: new Map(prosili) }; }

let provalov = 0; const ok = (da, t) => { if (!da) provalov++; console.log(`  ${da ? 'ок' : 'ПЛОХО'}: ${t}`); }, spisok = n => n.map(([f, e]) => `${f} (${e})`).join(', ');
const A = await obhod([], 'vse'); ok(!A.net.length, `галочки как в данных: игра попросила ${A.prosili.size} файлов${A.net.length ? ', в приложении НЕТ: ' + spisok(A.net) : ', все в приложении'}`);
ok(A.r.zapusk && A.r.boj && A.r.itog && A.r.boj2 && A.r.pauza && A.r.igr === 4, `путь пройден: запуск, бой, итог, пауза, другие игры — ${JSON.stringify(A.r)}`);
const B = await obhod(ZHDUT, 'boj'); ok(!B.net.length && B.r.zapusk, `включены и выключенные галочки (${ZHDUT.length}): запуск ${B.r.zapusk ? 'есть' : 'НЕТ'}, файлов ${B.prosili.size}${B.net.length ? ', в приложении НЕТ: ' + spisok(B.net) : ', все в приложении'}`);
// Самопроверка. Без найденной поломки: с ней красное и так есть
if (!provalov) { const pozzhe = [...A.prosili].find(([f]) => f === 'rezhimy/rezhim.js') /* ядро других игр: меню просит его заранее, в тишине (30.12), нужен он только им */, rano = [...A.prosili].find(([f, e]) => e === 'запуск' && f.startsWith('pauza') && f.endsWith('.js'));
  ok(!!pozzhe && !!rano, `самопроверке есть что убрать: ${rano && rano[0]}, ${pozzhe && pozzhe[0]}`);
  if (rano) { const q = await obhod([], 'boj', rano[0]); ok(q.net.some(([f]) => f === rano[0]), `самопроверка: без ${rano[0]} — красное`); }
  if (pozzhe) { const q = await obhod([], 'igra', pozzhe[0]); ok(q.net.some(([f]) => f === pozzhe[0]) && !q.r.igr, `самопроверка: без ${pozzhe[0]}, который нужен только другим играм, — красное`); } }
await b.close(); srv.close(); console.log(`ПАСПОРТ: сборка ${WWW}, файлов попросили ${new Set([...A.prosili.keys(), ...B.prosili.keys()]).size}, ${Math.round((Date.now() - t0) / 1000)} с, провалов ${provalov}`);
console.log(provalov ? 'ПРОВАЛ svob_v_prilozhenii' : 'svob_v_prilozhenii: ок'); process.exit(provalov ? 1 : 0);
