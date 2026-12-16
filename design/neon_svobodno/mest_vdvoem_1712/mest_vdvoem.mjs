// «Месть» в игре вдвоём (17.12): две вкладки (?svyaz=vkladki). Партия 1: мести нет. Боты доводят партию до конца (хозяин сильнее).
// Реванш: у обоих в поле одна и та же сторона мести (проигравший); победитель коснулся поля — ничего; проигравший коснулся — предмет
// встал у обоих в одном месте, поле после этого совпадает такт в такт. node mest_vdvoem.mjs [галочки хозяина JSON]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const { chromium } = await import(execSync('npm root -g').toString().trim() + '/playwright/index.mjs');
const PROBY = path.resolve(new URL('../../../proby', import.meta.url).pathname), GH = JSON.parse(process.argv[2] || '{"sv_mest":"vkl"}');
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/?svyaz=vkladki`;
const b = await chromium.launch({ args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU' });
const A = await ctx.newPage(), B = await ctx.newPage(), osh = [], plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
for (const [n, p] of [['хозяин', A], ['друг', B]]) p.on('pageerror', e => osh.push(n + ': ' + e.message));
const klad = g => { localStorage.setItem('sv_neon_opyty', JSON.stringify(g)); };
await A.addInitScript(klad, GH); await A.goto(URL0 + '&profil=a'); await A.waitForSelector('button[data-m="drug"]', { timeout: 20000 });
await A.click('button[data-m="drug"]'); await A.click('button[data-m="d_pozvat"]');
await A.waitForFunction(() => window.__onlajn.sost().kod, null, { timeout: 10000 }); const kod = await A.evaluate(() => window.__onlajn.sost().kod);
await B.addInitScript(klad, {}); await B.goto(URL0 + '&profil=b&drug=' + kod);
const idet = () => Promise.all([A, B].map(p => p.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 8 && !document.querySelector('#konec').classList.contains('on'), null, { timeout: 30000 })));
await idet();
const sn = p => p.evaluate(() => { const s = window.__onlajn.sost(), K = s.K, P = window.__neon.P; return { rol: s.rol, vkl: !!(P.svob && P.svob.mest && P.svob.mest.vkl), mest: K.mest || null, t: +K.t.toFixed(2), kamni: (K.kamni || []).map(k => [+k.cx.toFixed(2), +k.cy.toFixed(2), k.mest ? 1 : 0]), zerk: (K.zerkala || []).filter(z => z.mest).length }; });
let [a, g] = await Promise.all([sn(A), sn(B)]);
nado(a.vkl && g.vkl, `галочка хозяина дошла другу: «Месть» включена у хозяина ${a.vkl}, у друга ${g.vkl}`);
nado(!a.mest && !g.mest, 'партия 1: мести нет ни у кого');
const bot = (p, sil, kazhdye) => p.evaluate(([sil, kazhdye]) => { window.__bot = setInterval(() => { const s = window.__onlajn.sost(); if (!s.igra) return; const S = s.rol === 'g' ? s.V : s.K, moi = S.doma.filter(d => d.vlad === 1); if (!moi.length) return;
  const cely = S.doma.filter(d => d.vlad !== 1).map(c => ({ c, L: Math.min(...moi.map(m => Math.hypot(m.x - c.x, m.y - c.y))) })).sort((p, q) => p.c.n + p.L * 2 - (q.c.n + q.L * 2));
  for (const { c } of cely.slice(0, 2)) { let k = 0; for (const d of moi.slice().sort((p, q) => Math.hypot(p.x - c.x, p.y - c.y) - Math.hypot(q.x - c.x, q.y - c.y)).slice(0, sil)) if (d.n >= 4) k += window.__onlajn.ON.poslat(S, null, d.id, -1, false, { x: c.x, y: c.y, cel: -1 }); if (k) break; } }, kazhdye); }, [sil, kazhdye]);
if (process.env.SLAB === 'A') { await bot(A, 1, 4000); await bot(B, 4, 500); } else { await bot(A, 4, 500); await bot(B, 1, 4000); } // SLAB=A — проигрывает хозяин
const t0 = Date.now(); let kon = null;
while (Date.now() - t0 < 300000) { await A.waitForTimeout(1000); const r = await Promise.all([A, B].map(p => p.evaluate(() => ({ on: document.querySelector('#konec').classList.contains('on'), t: document.querySelector('#ktitul').textContent })))); if (r[0].on && r[1].on) { kon = r; break; } }
nado(!!kon, kon ? `партия 1 кончилась за ${Math.round((Date.now() - t0) / 1000)} с: хозяин «${kon[0].t}», друг «${kon[1].t}»` : 'партия 1 не кончилась за 300 с');
await Promise.all([A, B].map(p => p.evaluate(() => clearInterval(window.__bot))));
const proigral = kon && /ПОБЕДА/.test(kon[0].t) ? 2 : 1, L = proigral === 2 ? B : A, W = proigral === 2 ? A : B;
await B.evaluate(() => document.getElementById('esche').click()); await A.waitForTimeout(600); await A.evaluate(() => document.getElementById('esche').click());
await idet(); [a, g] = await Promise.all([sn(A), sn(B)]);
nado(a.mest && g.mest && a.mest.kto === proigral && g.mest.kto === proigral, `реванш: сторона мести у обоих одна — проигравший (${proigral}): хозяин ${JSON.stringify(a.mest)}, друг ${JSON.stringify(g.mest)}, t ${a.t}/${g.t}`);
// точка касания: призрак камня — половина пути от центра к своему Ядру (в виде игрока своё Ядро внизу)
// точка касания: свободное место на своей половине (дальше 1,6 клетки от любой планеты), ближайшее к призраку камня
const mesto = p => p.evaluate(() => { const S = window.__neon.S, hq = S.doma.find(d => d.vlad === 1 && d.tip === 'hq') || S.doma.find(d => d.vlad === 1), g = [hq.x * 0.5, hq.y * 0.45]; let luch = null;
  for (let x = -2.5; x <= 2.5; x += 0.25) for (let y = hq.y * 0.9; Math.abs(y) >= 0.5 && Math.abs(y) <= Math.abs(hq.y); y -= Math.sign(hq.y) * 0.25) { if (S.doma.some(d => Math.hypot(d.x - x, d.y - y) < 1.6) || (S.kamni || []).some(k => Math.hypot(k.cx - x, k.cy - y) < 1.2)) continue; const L = Math.hypot(x - g[0], y - g[1]); if (!luch || L < luch.L) luch = { x, y, L }; }
  return luch && { x: luch.x, y: luch.y, e: window.__sv.vEkran(luch.x, luch.y) }; });
const tochka = async p => (await mesto(p)).e;
const do0 = a.kamni.length + a.zerk;
const pw = await tochka(W); await W.mouse.click(pw[0], pw[1]); await A.waitForTimeout(900); [a, g] = await Promise.all([sn(A), sn(B)]);
nado(a.kamni.length + a.zerk === do0 && g.kamni.length + g.zerk === do0, `победитель коснулся поля — предмет не встал (было ${do0}, у хозяина ${a.kamni.length + a.zerk}, у друга ${g.kamni.length + g.zerk})`);
const mL = await mesto(L), pl = mL.e; await L.mouse.click(pl[0], pl[1]); await A.waitForTimeout(1500); [a, g] = await Promise.all([sn(A), sn(B)]);
const ka = a.kamni.filter(k => k[2]), kg = g.kamni.filter(k => k[2]);
nado(a.kamni.length + a.zerk === do0 + 1 && g.kamni.length + g.zerk === do0 + 1 && JSON.stringify(ka) === JSON.stringify(kg), `проигравший коснулся поля на ${a.t} с — предмет встал у обоих в одном месте: хозяин ${JSON.stringify(ka)} зеркал ${a.zerk}, друг ${JSON.stringify(kg)} зеркал ${g.zerk}; готово ${a.mest && a.mest.gotovo}/${g.mest && g.mest.gotovo}`);
const vidL = await L.evaluate(() => { const S = window.__neon.S; return (S.kamni || []).filter(k => k.mest).map(k => [+k.cx.toFixed(2), +k.cy.toFixed(2)]); }), hqL = [mL.x, mL.y];
nado(vidL.length === 1 && Math.hypot(vidL[0][0] - hqL[0], vidL[0][1] - hqL[1]) < 0.6, `на экране проигравшего камень стоит там, куда он коснулся: ${JSON.stringify(vidL)} при касании ${JSON.stringify(hqL)}`);
await L.mouse.click(pl[0] + 40, pl[1] - 60); await bot(A, 2, 900); await bot(B, 2, 900); await A.waitForTimeout(6000); [a, g] = await Promise.all([sn(A), sn(B)]);
nado(a.kamni.length + a.zerk === do0 + 1 && g.kamni.length + g.zerk === do0 + 1, `второй раз за партию отомстить нельзя: предметов ${a.kamni.length + a.zerk}/${g.kamni.length + g.zerk}`);
const [sa, sg] = await Promise.all([A, B].map(p => p.evaluate(() => window.__onlajn.sost().sled))); let vse = 0, raz = 0; for (const k in sa) if (sg[k]) { vse++; if (sa[k] !== sg[k]) raz++; }
nado(vse > 40 && raz === 0, `поле реванша у обоих одно: ${vse - raz} из ${vse} тактов совпали`);
await L.screenshot({ path: '/tmp/mest_vdvoem_proigravshij.png' }); await W.screenshot({ path: '/tmp/mest_vdvoem_pobeditel.png' });
nado(!osh.length, 'ошибок страницы нет' + (osh.length ? ': ' + [...new Set(osh)].slice(0, 3).join(' | ') : ''));
await b.close(); srv.close(); console.log(`паспорт: заказано 2 партии вдвоём (партия и реванш); вышло проверок ${9 - 0}, провалов ${plokho.length}`); process.exit(plokho.length ? 1 : 0);
