// test_svob_vecher: «Закон вечера» (галочка sv_vecher; АРИЗ design/neon_svobodno/ariz_vecher_1812.md; доска, строка 11).
// Часть 1 без браузера (vecher.js): с компьютером закон держится 5 боёв, на 6-м другой; проигравший меняет закон один раз; дуэль — карта колоды.
// Часть 2 в браузере, бой с компьютером (51-й бой телефона): знак закона тусклый у полосы сил, закон включён; закон «Волосок» срабатывает
// в бою — знак рождается в точке дела (крупный) и улетает на место ярким; на итоге поражения имя закона и «Сменить закон»; после касания
// следующий бой идёт с другим законом. В первых 10 боях закона нет. Дуэль в двух вкладках проверяет test_svob_dvoe (проверки vecher, vecher_smena).
// Самопроверка: vecher.js с нарочно сломанной сменой (smenit ничего не делает) обязан дать красное.
// Запуск: node proby/neon/svobodno/test_svob_vecher.mjs [адрес /neon/svobodno/]; PW — playwright, CHROME — браузер; BEZ_SAMO=1 — без самопроверки.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)), KOREN = path.resolve(DIR, '../../..'), t00 = Date.now();
const D = JSON.parse(fs.readFileSync(path.join(DIR, 'neon.json'), 'utf8')), N = D.svob.vecher.duelej;
const plokho = [], nado = (ok, t, sp = plokho) => { if (sp === plokho) console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) sp.push(t); };
const LOM = 'smenit() { const z = chit(); if (!z || z.sm) return false; pis({ ...z, sm: true }); return true; },';

// ---- часть 1: модуль
async function modul(kod, sp) {
  const url = 'data:text/javascript;base64,' + Buffer.from(kod).toString('base64'), { sozdat } = await import(url), { sozdat: sozdatKolodu } = await import(path.join(DIR, 'koloda.js'));
  const mem = new Map(), M = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) }; let chas = 1e12;
  const VC = sozdat({ V: () => D.svob.vecher }, { mem: M, prof: '', chas: () => chas, sozdatKolodu, tx: k => k, ik: () => '' });
  const boi = []; for (let i = 0; i < N + 1; i++) { boi.push(VC.solo.karta(1000 + i * 7919).z.k); VC.solo.sygral(); }
  nado(boi.slice(0, N).every(k => k === boi[0]) && boi[N] !== boi[0], `с компьютером закон держится ${N} боёв, потом другой: ${boi.join(' ')}`, sp);
  const z0 = VC.solo.karta(5).z.k; VC.solo.sygral(); const sm1 = VC.solo.smenit(), sm2 = VC.solo.smenit(), z1 = VC.solo.karta(9).z.k;
  nado(sm1 && !sm2 && z1 !== z0, `проигравший меняет закон один раз: «${z0}» → «${z1}», второе касание ${sm2}`, sp);
  chas += 13 * 3600e3; nado(VC.solo.sost() === null, 'через 13 часов закон вечера забыт (новый вечер)', sp);
  const h = [], H = VC; for (let i = 0; i < N + 1; i++) h.push(H.hod('42', 2000 + i * 104729)); const zk = h.map(c => H.poKarte(c[0]).k);
  nado(zk.slice(0, N).every(k => k === zk[0]) && zk[N] !== zk[0] && h[0][1] === N - 1, `дуэль: карта хозяина ${N} дуэлей один закон, потом другой: ${zk.join(' ')}`, sp);
  const VG = sozdat({ V: () => D.svob.vecher }, { mem: { getItem: () => null, setItem: () => {} }, prof: 'g', chas: () => chas, sozdatKolodu, tx: k => k, ik: () => '' });
  const g = VG.prinyat('42', h[N]); nado(g && VG.poKarte(g[0]).k === zk[N], `друг принял карту из письма — закон тот же: ${g && VG.poKarte(g[0]).k}`, sp);
  nado(D.svob.vecher.koloda.every(z => D.opyty.some(o => o.k === z.k && o.vyklyuchatel === 'svob.' + z.k.slice(3)) && fs.existsSync(path.join(DIR, 'ik', z.z[0] + '.svg')) && D.tekst.vecher[z.t.split('.')[1]]), `у всех ${D.svob.vecher.koloda.length} законов колоды есть галочка, значок и имя`, sp);
}
const KOD = fs.readFileSync(path.join(DIR, 'vecher.js'), 'utf8');
await modul(KOD, plokho);
if (!process.env.BEZ_SAMO) { if (!KOD.includes(LOM)) nado(false, 'в vecher.js нет строки смены закона — самопроверку надо обновить'); else { const sp = []; await modul(KOD.replace(LOM, 'smenit() { return true; },'), sp); nado(sp.length > 0, `самопроверка: сломанная смена закона даёт красное (${sp.length} провал)`); } }

// ---- часть 2: браузер, бой с компьютером
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
let srv = null, URL0 = process.argv[2];
if (!URL0) { const PROBY = path.join(KOREN, 'proby'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
  srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`; }
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), osh = [];
const VOL = D.svob.vecher.koloda.findIndex(z => z.k === 'sv_volosok');
async function boj(partij, karta) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(); p.on('pageerror', e => osh.push(e.message));
  const zap = { neon_prolet: 1, neon_blok: { blok: 1, uroven: 3, proigr: 0, vBloke: 0, boss: 0 }, neon_partij: partij, neon_sv_znachki: { korzina: 1, korobok: 1, katushka: 1 }, ...(karta != null ? { neon_vecher_k: { n: karta, sygr: 0, sm: false, t: Date.now() } } : {}) };
  await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap);
  await p.goto(URL0 + '?test=1'); await p.waitForFunction(() => window.__neon && window.__sv && window.__vecher && document.querySelector('#menu.on'), null, { timeout: 30000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 30); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t >= 1, null, { timeout: 30000 }); await p.waitForTimeout(300);
  return p; }
const znak = p => p.evaluate(() => { const e = document.querySelector('.sv.vch'), P = window.__neon.P; return e ? { k: e.dataset.zakon, op: +getComputedStyle(e).opacity, vk: !!(P.svob[e.dataset.zakon.slice(3)] || {}).vkl, sc: getComputedStyle(e).scale === 'none' ? '1' : getComputedStyle(e).scale, sr: window.__vecher.konec()[1] } : null; });
{ const p = await boj(5, null), z = await znak(p); nado(!z, `в первых 10 боях закона вечера нет (бой 6): ${JSON.stringify(z)}`); await p.close(); }
const p = await boj(50, VOL), z0 = await znak(p);
nado(z0 && z0.k === 'sv_volosok' && z0.vk && z0.op < 0.6, `бой 51: знак «Волоска» тусклый у полосы сил, закон включён: ${JSON.stringify(z0)}`);
let rod = null; const t0 = Date.now(); // рука игрока бьёт в Ядро компьютера: первый пробой Ядра — «Волосок» срабатывает
while (Date.now() - t0 < 90000) { const z = await znak(p); if (z && z.sr > 0) { rod = z; break; } if (await p.evaluate(() => !!window.__neon.S.itog)) break;
  const xy = await p.evaluate(() => { const S = window.__neon.S, m = S.doma.filter(d => d.vlad === 1).sort((a, b) => b.n - a.n)[0], c = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); return m && c ? [window.__sv.vEkran(m.x, m.y), window.__sv.vEkran(c.x, c.y)] : null; });
  if (xy) { await p.mouse.move(...xy[0]); await p.mouse.down(); await p.mouse.move(...xy[1], { steps: 4 }); await p.mouse.up(); } for (let i = 0; i < 12 && !rod; i++) { await p.waitForTimeout(100); const z = await znak(p); if (z && z.sr > 0) rod = z; } if (rod) break; }
nado(rod && +rod.sc > 1.5, `закон сработал в бою — знак родился в точке дела крупным (масштаб ${rod && rod.sc}, срабатываний ${rod && rod.sr})`);
if (rod) { await p.waitForTimeout(1900); const z = await znak(p); nado(z && z.op > 0.9 && +z.sc === 1, `знак улетел на место и горит: яркость ${z && z.op}, масштаб ${z && z.sc}`); }
await p.evaluate(() => { if (!window.__neon.S.itog) window.__neon.konec(2); }); await p.waitForTimeout(2500);
const it = await p.evaluate(() => ({ imya: [...document.querySelectorAll('.vchi')].map(e => e.textContent.trim()).join(' | '), sm: !!document.querySelector('.vzsm'), itog: window.__neon.S.itog }));
if (it.itog === 2) { nado(/Волосок/.test(it.imya) && it.sm, `итог поражения: имя закона «${it.imya}», «Сменить закон» ${it.sm}`);
  await p.evaluate(() => document.querySelector('.vzsm').click()); await p.click('#esche'); await p.waitForTimeout(1500); await p.mouse.click(195, 30); await p.waitForFunction(() => window.__neon.S && !window.__neon.S.itog && window.__neon.S.t >= 1, null, { timeout: 30000 }); await p.waitForTimeout(300);
  const z = await znak(p); nado(z && z.k !== 'sv_volosok' && z.vk, `после смены следующий бой с другим законом: «${z && z.k}», включён ${z && z.vk}`); }
else nado(/Волосок/.test(it.imya), `итог победы: имя закона «${it.imya}» (бой выигран рукой — смену не проверить)`);
nado(osh.length === 0, `ошибок страниц нет${osh.length ? ': ' + osh.slice(0, 3).join(' / ') : ''}`);
await b.close(); if (srv) srv.close();
console.log(`ПАСПОРТ: заказано — модуль (бои с компьютером ${N + 1}, дуэли ${N + 1}), браузер: бой 6 и бой 51 с «Волоском», итог, смена; вышло — срабатываний закона ${rod ? rod.sr : 0}, провалов ${plokho.length}; ${Math.round((Date.now() - t00) / 1000)} с`);
console.log(plokho.length ? `svob_vecher: ПРОВАЛ (${plokho.length})` : 'svob_vecher: ок');
process.exit(plokho.length ? 1 : 0);
