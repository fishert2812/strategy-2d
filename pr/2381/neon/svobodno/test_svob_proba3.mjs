// test_svob_proba3: вход «Проба 3.0» (proba3/) открывает последнюю пачку из ветки, не трогает основную игру и не оставляет игрока без игры.
// GitHub подменён своим сервером. Случаи: первая пачка; вышла новая; у api исчерпан лимит (номер берётся из nomer.json); молчит всё — прошлая пачка; файл новой замер навсегда — доезжает запасной;
// файла новой нет нигде — прошлая пачка; чистый телефон при лимите; чистый телефон без всего — слова и кнопка, связь вернулась — касание открывает игру.
// Самопроверка: без запасного запроса замерший файл обязан оставить чистый телефон без игры; без запасного номера чистый телефон при лимите обязан остаться без игры.
// Запуск: node proby/neon/svobodno/test_svob_proba3.mjs; PW — путь к playwright, CHROME — браузер.
import http from 'http'; import fs from 'fs'; import { fileURLToPath } from 'url';
const t0 = Date.now(), pw = await import(process.env.PW || 'playwright').then(m => m.default || m), D = fileURLToPath(new URL('./proba3/', import.meta.url)), sha = n => String(n).padStart(40, 'a');
const LOMY = { zamer: ['setTimeout(poshli, ZHDU)', '0'], zapas: ["'/proba3/nomer.json'", "'/net'"] };
let n = 1, api = 200, nom = 200, fajl = 200, zamer = 0, zaprosov = 0, lom = '';
const chuzhoj = { sha: 'c'.repeat(40), commit: { message: 'Вход в пробу (#1)' }, parents: [{ sha: 'd'.repeat(40) }] };
const pachka = n => ({ n, files: { 'version.txt': String(n), 'neon/svobodno/x.js': `export default '${n}'`, 'neon/svobodno/k.bin': { b: Buffer.from([255, n]).toString('base64') },
  'neon/svobodno/index.html': `<!doctype html><b id="p">${n}</b><script type="module">import x from './x.js'; const k = new Uint8Array(await (await fetch('k.bin')).arrayBuffer()); document.body.dataset.x = x + await (await fetch('../../version.txt?t=1')).text() + (k[0] === 255 ? k[1] : '?');</script>` } });
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), ot = (k, t, x) => { r.writeHead(k, { 'Content-Type': t, 'Access-Control-Allow-Origin': '*' }); r.end(x); }, js = (k, o) => ot(k, 'application/json', k === 200 ? JSON.stringify(o) : ''), m = u.match(/^\/(raw|net)\/.*[/@]([0-9a-f]{40})\/proba3\/pachka\.json$/);
  if (u.startsWith('/api/')) return js(api, [chuzhoj, { sha: 'e'.repeat(40), commit: { message: `Проба 3.0, пачка ${n}\n\nподпись` }, parents: [{ sha: sha(n) }] }]);
  if (u.endsWith('/proba3/nomer.json')) return js(nom, { n, sha: sha(n) });
  if (m) { zaprosov++; if (zamer) { zamer = 0; return; } /* молчит навсегда */ return js(m[2] === sha(n) ? fajl : 404, pachka(n)); }
  const f = u.replace('/igra/proba3/', '') || 'index.html'; if (!u.startsWith('/igra/proba3/') || !fs.existsSync(D + f)) return ot(404, 'text/plain', '');
  let s = fs.readFileSync(D + f, 'utf8'); if (f === 'sw.js') { s = s.replaceAll('https://api.github.com', URL0 + '/api').replaceAll('https://raw.githubusercontent.com', URL0 + '/raw').replaceAll('https://cdn.jsdelivr.net', URL0 + '/net');
    if (lom) { if (!s.includes(LOMY[lom][0])) throw new Error('самопроверку надо обновить: ' + lom); s = s.replace(...LOMY[lom]); } }
  ot(200, f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8', s); }).listen(0); await new Promise(k => srv.once('listening', k)); const URL0 = 'http://localhost:' + srv.address().port;
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), R = [];
const telefon = async () => { const c = await b.newContext(), p = await c.newPage(); return { c, p, vhod: () => p.goto(URL0 + '/igra/proba3/', { waitUntil: 'commit' }).catch(() => {}), chto: ms => p.waitForFunction(() => document.body && document.body.dataset.x && document.getElementById('p'), null, { timeout: ms || 15000 }).then(() => p.evaluate(() => document.getElementById('p').textContent + document.body.dataset.x), () => 'нет') }; };
const zhdali = async (chto, t, nado, ms) => { const v = await t.chto(ms); R.push([v === nado, `${chto}: ${v}, надо ${nado}`]); };
const A = await telefon(); await A.vhod(); await zhdali('первая пачка', A, '1111');
n = 2; zaprosov = 0; await A.p.reload(); await zhdali('вышла новая', A, '2222'); R.push([zaprosov === 1, `новая пачка — запросов игры ${zaprosov}, надо 1`]);
n = 3; api = 403; await A.vhod(); await zhdali('лимит api, номер из файла', A, '3333');
api = nom = fajl = 500; await A.vhod(); await zhdali('молчит всё — прошлая', A, '3333');
n = 4; api = nom = fajl = 200; zamer = 1; await A.vhod(); await zhdali('файл замер — запасной', A, '4444');
n = 5; fajl = 404; await A.vhod(); await zhdali('файла новой нет — прошлая', A, '4444'); fajl = 200; await A.vhod(); await zhdali('файл появился', A, '5555'); await A.c.close();
api = 403; const B = await telefon(); await B.vhod(); await zhdali('чистый телефон, лимит api', B, '5555'); await B.c.close();
nom = 500; const C = await telefon(); await C.vhod(); const slova = await C.p.waitForSelector('#b:not([hidden])', { timeout: 20000 }).then(() => C.p.textContent('#s'), () => 'нет'); R.push([slova === 'Игра не доехала. Попробуй ещё раз.', 'чистый телефон без всего: ' + slova]);
api = nom = 200; await C.p.click('#b'); await zhdali('связь вернулась, касание', C, '5555'); await C.c.close();
lom = 'zamer'; zamer = 1; const L1 = await telefon(); await L1.vhod(); const s1 = await L1.chto(9000); await L1.c.close(); R.push([s1 === 'нет', 'самопроверка, без запасного запроса: ' + s1]);
lom = 'zapas'; api = 403; const L2 = await telefon(); await L2.vhod(); const s2 = await L2.chto(4000); await L2.c.close(); R.push([s2 === 'нет', 'самопроверка, без запасного номера: ' + s2]);
await b.close(); srv.closeAllConnections(); srv.close(); const plokho = R.filter(r => !r[0]); for (const [ok, t] of R) console.log((ok ? '  ок  ' : '  ПРОВАЛ  ') + t);
console.log(`ПАСПОРТ proba3: заказано случаев 13, вышло ${R.length}, провалов ${plokho.length}; ${((Date.now() - t0) / 1000).toFixed(0)} с`); if (plokho.length || R.length !== 13) { console.log('ПРОВАЛ proba3'); process.exit(1); }
