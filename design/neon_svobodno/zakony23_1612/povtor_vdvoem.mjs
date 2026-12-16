// Повтор 16.12 (на основе vdvoem23.mjs): у гостя кипят планеты той же стороны партии? S.gost, kipenie по настоящим планетам вида. node povtor_vdvoem.mjs '<галочки хозяина>' '<галочки друга>' [ждать_с=26]
// E: две вкладки (?svyaz=vkladki), основа ../zakon_promah_1612/vdvoem2.mjs. node vdvoem23.mjs '<галочки хозяина>' '<галочки друга>' [ждать_с=20]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const { chromium } = await import(execSync('npm root -g').toString().trim() + '/playwright/index.mjs');
const PROBY = path.resolve(new URL('../../../proby', import.meta.url).pathname), GH = JSON.parse(process.argv[2]), GG = JSON.parse(process.argv[3]), ZHD = +(process.argv[4] || 26);
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/?svyaz=vkladki`;
const b = await chromium.launch({ args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU' });
const A = await ctx.newPage(), B = await ctx.newPage(), osh = [];
for (const [n, p] of [['хозяин', A], ['друг', B]]) p.on('pageerror', e => osh.push(n + ': ' + e.message));
const klad = g => { localStorage.setItem('sv_neon_opyty', JSON.stringify(g)); };
await A.addInitScript(klad, GH); await A.goto(URL0 + '&profil=a'); await A.waitForSelector('button[data-m="drug"]', { timeout: 20000 });
await A.click('button[data-m="drug"]'); await A.click('button[data-m="d_pozvat"]');
await A.waitForFunction(() => window.__onlajn.sost().kod, null, { timeout: 10000 }); const kod = await A.evaluate(() => window.__onlajn.sost().kod);
await B.addInitScript(klad, GG); await B.goto(URL0 + '&profil=b&drug=' + kod);
await Promise.all([A, B].map(p => p.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 15, null, { timeout: 30000 })));
const zak = p => p.evaluate(() => { const P = window.__neon.P, s = window.__onlajn.sost(), L = window.__otlov.spisok().filter(r => r[1] === 'законы сторон').map(r => r[2]); return { rol: s.rol, svob: !!P.svob, kom: P.kom ? P.kom.tolko : null, kipyatok: P.kipyatok ? P.kipyatok.tolko : null, promah: P.svob && P.svob.promah && P.svob.promah.vkl ? P.svob.promah.tolko : null, duel: !!(P.svob && P.svob.duel_zakonov && P.svob.duel_zakonov.vkl), mest: P.svob && P.svob.mest ? P.svob.mest.vkl : null, Smest: window.__neon.S.mest || null, stroka: L[L.length - 1] || null, t: +window.__neon.S.t.toFixed(1) }; });
const MON = () => { const R = window.__KV = { k: { 1: 0, 2: 0 }, kadrov: 0, max: { 1: 0, 2: 0 } }; (function f() { const N = window.__neon, S = N && N.S; if (S && !S.itog && N.kipenie) { R.kadrov++; R.gost = !!S.gost; for (const d of S.doma) if (d.vlad) { if (N.kipenie(d) > 0) R.k[d.vlad]++; R.max[d.vlad] = Math.max(R.max[d.vlad], +d.n.toFixed(1)); } } requestAnimationFrame(f); })(); };
await A.evaluate(MON); await B.evaluate(MON);
const r = { hozyain: await zak(A), drug: await zak(B) }; console.log('zakony', JSON.stringify(r));
// ходы: каждые ~2,5 с хозяин и друг тянут от своей планеты к ближайшей не своей (мышью по холсту; у друга поле повёрнуто — точка (−x,−y))
const hod = (p, vl, pov) => p.evaluate(([vl, pov]) => { const S = window.__neon.S; const moi = S.doma.filter(d => d.vlad === vl && d.n > 6); if (!moi.length) return null; const a = moi[Math.floor(Math.random() * moi.length)], c = S.doma.filter(d => d.vlad !== vl).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0]; return [window.__sv.vEkran(pov * a.x, pov * a.y), window.__sv.vEkran(pov * c.x, pov * c.y)]; }, [vl, pov]);
const tyani = async (p, q) => { if (!q) return; const [[ax, ay], [bx, by]] = q; await p.mouse.move(ax, ay); await p.mouse.down(); for (let i = 1; i <= 6; i++) { await p.mouse.move(ax + (bx - ax) * i / 6, ay + (by - ay) * i / 6); await p.waitForTimeout(15); } await p.waitForTimeout(300); await p.mouse.up(); };
const HODY = process.env.HODY === '1'; let hodov = 0;
const t0 = Date.now(); while (Date.now() - t0 < 150000) { const t = await A.evaluate(() => window.__neon.S.t); if (t >= ZHD) break; if (HODY) { await tyani(A, await hod(A, 1, 1)); await tyani(B, await hod(B, 2, -1)); hodov++; await A.waitForTimeout(1800); } else await A.waitForTimeout(200); }
console.log('hody', hodov, JSON.stringify(await A.evaluate(() => ({ posl: window.__neon.S.poslano, voiny1: window.__neon.S.voiny.filter(w => w.vlad === 1).length, voiny2: window.__neon.S.voiny.filter(w => w.vlad === 2).length })))); 
const sn = p => p.evaluate(() => { const S = window.__neon.S; return { t: +S.t.toFixed(2), tik: window.__onlajn.sost().tik, itog: S.itog, doma: S.doma.map(d => [d.id, d.vlad, +d.x.toFixed(2), +d.y.toFixed(2), +d.n.toFixed(1)]) }; });
const [a, g] = await Promise.all([sn(A), sn(B)]);
// у друга __neon.S — вид: поле повёрнуто на пол-оборота (x,y → −x,−y) и свои/чужие поменялись (vlad 1↔2), а считает он ту же партию
const sw = v => v ? 3 - v : 0, sv = a.doma.map(d => { const q = g.doma.find(e => Math.hypot(e[2] + d[2], e[3] + d[3]) < 0.05); return q ? { id: d[0], vlad: [d[1], sw(q[1])], n: [d[4], q[4]] } : { id: d[0], net: true }; });
const dn = sv.filter(x => !x.net).map(x => Math.abs(x.n[0] - x.n[1]));
console.log('sverka', JSON.stringify({ t: [a.t, g.t], tik: [a.tik, g.tik], itog: [a.itog, g.itog], sovpalo_mest: sv.filter(x => !x.net).length, iz: a.doma.length, vlad_raznye: sv.filter(x => !x.net && x.vlad[0] !== x.vlad[1]).length, max_dn: Math.max(...dn).toFixed(1), garn: sv.map(x => x.n && x.n.join('/')).join(' ') }));
// вид кипятка: одна и та же полная планета «своя» (vlad 1 в виде) — кипит ли у хозяина и у друга
const kipVid = p => p.evaluate(() => { const N = window.__neon, P = N.P; if (!P.kipyatok || !N.kipenie) return null; const cap = Math.min(P.doma.korzina.potolok, P.kipyatok.potolok); return { tolko: P.kipyatok.tolko, svoya_kipit: N.kipenie({ vlad: 1, tip: 'korzina', n: cap }) > 0, chuzhaya_kipit: N.kipenie({ vlad: 2, tip: 'korzina', n: cap }) > 0 }; });
console.log('kipenie_vid', JSON.stringify({ hozyain: await kipVid(A), drug: await kipVid(B) }));
const komVid = p => p.evaluate(() => { const P = window.__neon.P; return P.kom ? { tolko: P.kom.tolko } : null; }); console.log('kom', JSON.stringify({ hozyain: await komVid(A), drug: await komVid(B) }));
const kv = p => p.evaluate(() => ({ gost: !!window.__neon.S.gost, tolko: window.__neon.P.kipyatok ? window.__neon.P.kipyatok.tolko : null, ...window.__KV }));
console.log('kip_po_vidu', JSON.stringify({ hozyain: await kv(A), drug: await kv(B), _: 'k[v] — кадров, где kipenie(планета стороны v ЭТОГО экрана) > 0; max — наибольший гарнизон стороны вида' }));
console.log('oshibki', JSON.stringify(osh)); await b.close(); srv.close();
