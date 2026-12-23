// Пульт: агент играет в живую игру по шагам, часы страницы стоят между командами. Правил игры пульт не рассказывает.
// node pult.mjs start <порт> <адресная строка, напр. zakon_novyj=otbiv> <папка кадров>     — держит браузер (запускать в фоне)
// node pult.mjs <порт> <команда>…   команды подряд: nazhmi:x,y  vedi:x,y  otpusti  kasanie:x,y  zhdi:мс  kadr   → один jpg: кадры команд kadr слева направо
import { createRequire } from 'node:module'; import http from 'node:http'; import { readFile, writeFile } from 'node:fs/promises'; import { mkdirSync } from 'node:fs';
const A = process.argv.slice(2);
if (A[0] !== 'start') { const r = await fetch(`http://localhost:${+A[0] + 1000}/`, { method: 'POST', body: JSON.stringify(A.slice(1)) }); console.log(await r.text()); process.exit(0); }
const [, port, stroka, out] = A; mkdirSync(out, { recursive: true });
const { chromium } = createRequire(process.env.PW || '/opt/node22/lib/node_modules/')('playwright'), KOR = new URL('../../../proby', import.meta.url).pathname;
const T = { js: 'text/javascript', json: 'application/json', html: 'text/html', css: 'text/css', svg: 'image/svg+xml', png: 'image/png' };
http.createServer(async (q, r) => { try { const p = decodeURIComponent(q.url.split('?')[0]), f = KOR + (p.endsWith('/') ? p + 'index.html' : p), b = await readFile(f); r.setHeader('content-type', T[f.split('.').pop()] || 'application/octet-stream'); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(+port);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), c = await b.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, locale: 'ru-RU' }), p = await c.newPage(), osh = [];
p.on('pageerror', e => osh.push(e.message)); await p.clock.install(); await p.goto(`http://localhost:${port}/neon/svobodno/?${stroka}&test=1`); await p.waitForFunction(() => window.__neon, null, { timeout: 60000 }); await p.waitForTimeout(1500);
await p.clock.pauseAt(new Date(Date.now() + 5000)); let n = 0; const xy = s => s.split(',').map(Number);
const list = await c.newPage(); await list.setViewportSize({ width: 1572, height: 852 });
http.createServer((q, r) => { let t = ''; q.on('data', d => t += d); q.on('end', async () => { try { const K = []; let schet = '';
  for (const k of JSON.parse(t)) { const [i, v] = k.split(':'); if (i === 'nazhmi') { await p.mouse.move(...xy(v)); await p.mouse.down(); } else if (i === 'vedi') await p.mouse.move(...xy(v), { steps: 3 }); else if (i === 'otpusti') await p.mouse.up(); else if (i === 'kasanie') { await p.mouse.click(...xy(v)); } else if (i === 'zhdi') await p.clock.runFor(+v); else if (i === 'kadr') { await p.clock.runFor(17); K.push(await p.screenshot({ type: 'jpeg', quality: 80 })); } else throw new Error('нет команды ' + i); if (i !== 'zhdi' && i !== 'kadr') await p.clock.runFor(34); }
  schet = await p.evaluate(() => { const S = window.__neon.S; return `время боя ${S.t.toFixed(1)} с, итог: ${['идёт', 'ты победил', 'ты проиграл'][S.itog]}`; });
  if (!K.length) K.push(await p.screenshot({ type: 'jpeg', quality: 80 })); const f = `${out}/${String(++n).padStart(3, '0')}.jpg`; await list.setViewportSize({ width: 393 * Math.min(6, K.length), height: 852 }); await list.setContent('<body style="margin:0;display:flex">' + K.slice(0, 6).map(k => `<img width=393 src="data:image/jpeg;base64,${k.toString('base64')}">`).join('')); await list.screenshot({ path: f, type: 'jpeg', quality: 80 });
  r.end(`${f}\n${schet}${osh.length ? '\nошибки страницы: ' + osh.join('; ') : ''}`); } catch (e) { r.statusCode = 500; r.end('ошибка: ' + e.message); } }); }).listen(+port + 1000);
console.log('готов');
