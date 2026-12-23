// test_svob_proba3: вход «Проба 3.0» (proba3/) открывает последнюю пачку из ветки и не трогает основную игру.
// GitHub подменён своим сервером: две пачки, вторая выходит посреди проверки.
// 1. Вход открывает игру из свежей пачки. 2. Вышла новая — перезагрузка открывает её, файлы одной страницы из одной пачки. 3. Чужой коммит в ветке пачкой не считается.
// 4. GitHub молчит — открывается прошлая пачка. Самопроверка: воркер, который берёт первый коммит ветки не глядя, обязан дать красное.
// Запуск: node proby/neon/svobodno/test_svob_proba3.mjs; PW — путь к playwright, CHROME — браузер.
import http from 'http'; import fs from 'fs'; import { fileURLToPath } from 'url';
const t0 = Date.now(), pw = await import(process.env.PW || 'playwright').then(m => m.default || m), D = fileURLToPath(new URL('./proba3/', import.meta.url)), A = 'a'.repeat(40), B = 'b'.repeat(40), C = 'c'.repeat(40);
const CEL = "c.commit.message.startsWith('Проба 3.0, пачка ')";
let vetka = [], molchit = false, slomat = false;
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), ot = (k, t, x) => { r.writeHead(k, { 'Content-Type': t, 'Access-Control-Allow-Origin': '*' }); r.end(x); }, m = u.match(/^\/raw\/.*\/([0-9a-f]{40})\/proba3\/igra\/(.*)$/);
  if (u.startsWith('/api/')) return molchit ? ot(403, 'text/plain', '') : ot(200, 'application/json', JSON.stringify(vetka.map(([sha, message]) => ({ sha, commit: { message } }))));
  if (m) return m[1] === C ? ot(404, 'text/plain', '') : m[2] === 'neon/svobodno/index.html' ? ot(200, 'text/plain', `<!doctype html><b id="p">${m[1][0]}</b><script type="module">import x from './x.js'; document.body.dataset.x = x + await (await fetch('../../version.txt?t=1')).text();</script>`) : ot(200, 'text/plain', m[2].endsWith('.js') ? `export default '${m[1][0]}'` : m[1][0]);
  const f = u.replace('/igra/proba3/', ''); if (!u.startsWith('/igra/proba3/') || !fs.existsSync(D + (f || 'index.html'))) return ot(404, 'text/plain', '');
  let s = fs.readFileSync(D + (f || 'index.html'), 'utf8'); if (f === 'sw.js') { s = s.replaceAll('https://api.github.com', URL0 + '/api').replaceAll('https://raw.githubusercontent.com', URL0 + '/raw').replaceAll('https://cdn.jsdelivr.net', URL0 + '/net'); if (slomat) { if (!s.includes(CEL)) throw new Error('самопроверку надо обновить: в sw.js нет отбора пачек'); s = s.replace(CEL, 'true'); } }
  ot(200, f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8', s); }).listen(0); await new Promise(k => srv.once('listening', k)); const URL0 = 'http://localhost:' + srv.address().port;
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
async function progon(lom) { slomat = lom; molchit = false; const p1 = [A, 'Проба 3.0, пачка 1'], p2 = [B, 'Проба 3.0, пачка 2'], chuzhoj = [C, 'Вход в пробу (#1)']; vetka = [chuzhoj, p1];
  const c = await b.newContext(), p = await c.newPage(), chto = () => p.waitForFunction(() => document.body && document.body.dataset.x && document.getElementById('p'), null, { timeout: lom ? 4000 : 15000 }).then(() => p.evaluate(() => document.getElementById('p').textContent + document.body.dataset.x), () => 'нет'), r = [];
  await p.goto(URL0 + '/igra/proba3/'); r.push(await chto()); if (!lom) { vetka = [chuzhoj, p2, p1]; await p.reload(); r.push(await chto()); molchit = true; await p.reload(); r.push(await chto()); } await c.close(); return r.join(' '); }
const vyshlo = await progon(false), lom = await progon(true); await b.close(); srv.close();
console.log(`ПАСПОРТ proba3: заказано — aaa bbb bbb (пачка 1, пачка 2, GitHub молчит), сломанный воркер — нет; вышло — ${vyshlo}, сломанный — ${lom}; ${((Date.now() - t0) / 1000).toFixed(0)} с`);
if (vyshlo !== 'aaa bbb bbb' || lom !== 'нет') { console.log('ПРОВАЛ proba3'); process.exit(1); }
