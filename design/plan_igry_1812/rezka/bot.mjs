// Бот играет сам ?bot=1 N секунд: ошибки страницы и число кадров. node bot.mjs <корень proby> <порт> [секунд]
import { chromium } from 'playwright'; import { spawn } from 'node:child_process';
const [koren, port, sek = 20] = process.argv.slice(2);
const srv = spawn('python3', ['-m', 'http.server', port, '--bind', '127.0.0.1', '--directory', koren], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 800));
const b = await chromium.launch({ args: ['--no-sandbox'] }); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); const osh = [];
p.on('pageerror', e => osh.push(e.message)); p.on('console', m => { if (m.type() === 'error') osh.push(m.text()); });
await p.goto(`http://127.0.0.1:${port}/neon/svobodno/?v=bot&bot=1&opyty=vse`); await p.waitForTimeout(sek * 1000);
const t = await p.evaluate(() => (document.getElementById('oshibka') || {}).textContent || '');
console.log(koren, 'ошибок', osh.length, osh.slice(0, 3).join(' | ').slice(0, 300), '#oshibka:', t.slice(0, 200)); await b.close(); srv.kill();
