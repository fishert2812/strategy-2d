// «Клещи» в браузере (18.12): уровень 2.2, палец шлёт два залпа с двух своих планет в одну чужую под широким углом.
// node kleshchi_brauzer.mjs [адрес] — без адреса свой сервер. Две партии: галочка sv_kleshchi включена и выключена; та же сцена, сравниваем урон. Кадр /tmp/kleshchi_1.png (миг смыкания).
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execSync } from 'node:child_process';
const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), PROBY = path.join(KOREN, 'proby'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
let srv = null, URL0 = process.argv[2];
if (!URL0) { srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }); await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`; }
const b = await pw.chromium.launch({ args: ['--no-sandbox'] }), plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
async function partiya(vkl) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  const zap = { neon_prolet: 1, neon_blok: { blok: 2, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, neon_partij: 30, sv_neon_opyty: vkl ? { sv_kleshchi: 'vkl' } : {} };
  await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap);
  await p.goto(URL0 + (URL0.includes('?') ? '&' : '?') + 'seed=5&test=1'); await p.waitForFunction(() => window.__neon && window.__sv && document.querySelector('#menu.on'), null, { timeout: 60000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 30); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t >= 0.5, null, { timeout: 30000 });
  // сцена: цель — планета (не Ядро) с 200 искрами; две планеты игрока, от которых к цели чистый путь и угол между путями самый широкий
  const sc = await p.evaluate(() => { const S = window.__neon.S, E = window.__sv.vEkran, L = window.__sv.luch; S.botT = 1e9; let l = null;
    for (const c of S.doma) { if (c.tip === 'hq') continue; const ist = S.doma.filter(d => { if (d === c || d.tip === 'hq') return false; const v0 = d.vlad; d.vlad = 1; const r = (L(d.id, c.x, c.y) || {}).dom === c.id; d.vlad = v0; return r; }); /* ничья планета не стреляет: путь меряем так, будто она уже игрока */
      for (let i = 0; i < ist.length; i++) for (let j = i + 1; j < ist.length; j++) { const a = ist[i], q = ist[j], da = Math.hypot(c.x - a.x, c.y - a.y), db = Math.hypot(c.x - q.x, c.y - q.y), cs = ((c.x - a.x) * (c.x - q.x) + (c.y - a.y) * (c.y - q.y)) / (da * db); if (!l || cs < l.cs) l = { c, a: da >= db ? a : q, q: da >= db ? q : a, cs, dd: Math.abs(da - db) }; } }
    if (!l) return null; l.c.vlad = 2; l.c.n = 200; for (const d of [l.a, l.q]) { d.vlad = 1; d.n = 40; } return { vkl: window.__neon.P.svob.kleshchi.vkl, ugol: Math.round(Math.acos(l.cs) * 180 / Math.PI), dd: l.dd, c: { id: l.c.id, e: E(l.c.x, l.c.y) }, a: { id: l.a.id, e: E(l.a.x, l.a.y) }, q: { id: l.q.id, e: E(l.q.x, l.q.y) } }; });
  if (!sc) { nado(false, 'сцена не собралась'); return null; }
  nado(sc.vkl === vkl, `галочка sv_kleshchi ${vkl ? 'включила' : 'не включала'} закон; угол между залпами ${sc.ugol}°`); await p.waitForTimeout(300);
  const zhest = async (a, c) => { await p.mouse.move(a[0], a[1]); await p.mouse.down(); await p.mouse.move(c[0], c[1], { steps: 5 }); await p.waitForTimeout(120); await p.mouse.up(); };
  await zhest(sc.a.e, sc.c.e); await zhest(sc.q.e, sc.c.e); // дальняя планета стреляет первой, ближняя сразу за ней
  let somk = null, kadr = false; for (let i = 0; i < 80; i++) { await p.waitForTimeout(60); const q = await p.evaluate(id => { const d = window.__neon.S.doma[id]; return { kl: window.__sv.klesh() > 0, n: d.n, let: window.__neon.S.voiny.filter(w => w.vlad === 1).length }; }, sc.c.id); if (q.kl && !kadr) { kadr = true; somk = q; if (vkl) await p.screenshot({ path: '/tmp/kleshchi_1.png' }); } if (i > 20 && !q.let) break; }
  const n = await p.evaluate(id => window.__neon.S.doma[id].n, sc.c.id); nado(!osh.length, 'ошибок страницы нет' + (osh.length ? ': ' + osh[0] : '')); await p.context().close(); return { uron: +(200 - n).toFixed(1), somk: !!somk, ugol: sc.ugol };
}
const s = await partiya(true), bez = await partiya(false);
if (s && bez) { nado(s.somk, 'с галочкой: клещи сомкнулись, вид сработал (зубцы и два тона)'); nado(!bez.somk, 'без галочки: смыканий нет'); nado(s.uron > bez.uron * 1.3, `та же сцена, те же два залпа: урон с законом ${s.uron}, без закона ${bez.uron}`); }
console.log('паспорт: заказано 2 партии уровня 2.2 (галочка вкл и выкл), по 2 жеста пальцем; провалов ' + plokho.length);
await b.close(); if (srv) srv.close(); process.exit(plokho.length ? 1 : 0);
