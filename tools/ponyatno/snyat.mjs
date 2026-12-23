// Лента для паспорта понятности (урок L170): неумелый палец играет режим или бой, из всей записи берётся самая горячая секунда,
// три кадра подряд. Рядом кладётся заготовка паспорта: правду впиши до того, как спросишь чужих.
//   node tools/ponyatno/snyat.mjs <режим | sv_галочка> <папка design/…> [сид]
// Финал этим не снять: сними три кадра сам и возьми отпечаток командой ponyatno.py otpechatok.
import { execFileSync, spawn } from 'child_process';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const [chto, papka, sid = '5'] = process.argv.slice(2);
if (!chto || !papka || chto === 'final') { console.log('  snyat.mjs <режим | sv_галочка> <папка> [сид]'); process.exit(1); }
const koren = join(dirname(fileURLToPath(import.meta.url)), '../..'), boj = chto.startsWith('sv_');
const SHAG_MS = 450, KADROV = 64, NACHALO = 6, SHIRE = 2; // запись 29 с; первые 3 с — вход, их не берём; кадры ленты через 0,9 с
const pw = process.env.PW ? await import(process.env.PW) : createRequire('/')('playwright'), chromium = pw.chromium || pw.default.chromium;
const port = 20000 + process.pid % 20000, srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', join(koren, 'proby')], { stdio: 'ignore' });
let kod = 1;
try {
  for (let i = 0; i < 50; i++) { if (await fetch(`http://127.0.0.1:${port}/`).then(() => true, () => false)) break; await new Promise(r => setTimeout(r, 100)); }
  const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' });
  await c.addInitScript(k => { let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    if (sessionStorage.snyat) return; sessionStorage.snyat = 1; localStorage.setItem('sv_neon_blok', JSON.stringify({ blok: 3, uroven: 1, boss: 0 })); localStorage.setItem('sv_neon_partij', '40'); if (k) localStorage.setItem('sv_neon_opyty', JSON.stringify({ [k]: true })); }, boj ? chto : '');
  const p = await c.newPage(), igra = `http://127.0.0.1:${port}/neon/svobodno/`;
  if (boj) { await p.goto(igra + '?test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on > .gl')); await p.waitForTimeout(900); await p.locator('#menu > .gl').first().tap(); await p.waitForFunction(() => __neon.S.t > 0.3); } else { await p.goto(`${igra}rezhimy/?seed=${sid}&r=${chto}`); await p.waitForFunction(() => window.rz && rz.S); }
  // Планеты на экране: своя, чужая, любая
  const planety = () => p.evaluate(() => { const m = window.rz && rz.S ? rz.S.pl || rz.S.doma || [] : __neon.S.doma; return m.map(d => { const q = window.rz && rz.S ? rz.V.naEkran(d.x, d.y) : (([x, y]) => ({ x, y }))(__neon.vPx(d.x, d.y)); return { x: q.x, y: q.y, moya: d.vlad === 1 }; }); });
  const cdp = await c.newCDPSession(p), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  let s = +sid, igraet = true; const luboj = m => m[(s = (s * 16807) % 2147483647) % m.length];
  const palec = (async () => { while (igraet) { await p.waitForTimeout(700); const m = await planety().catch(() => []), moi = m.filter(d => d.moya); if (!moi.length) continue; const a = luboj(moi), z = luboj(m);
    await T('touchStart', a.x, a.y); if (s % 3) for (let i = 1; i <= 5; i++) { await T('touchMove', a.x + (z.x - a.x) * i / 5, a.y + (z.y - a.y) * i / 5); await p.waitForTimeout(25); } await T('touchEnd'); } })().catch(() => {});
  const kadry = []; for (let i = 0; i < KADROV; i++) { const t = Date.now(); if (await p.evaluate(() => !!((window.rz ? rz.S || {} : __neon.S).itog))) break; // после конца делать уже нечего
    kadry.push((await p.screenshot({ type: 'jpeg', quality: 85 })).toString('base64')); await p.waitForTimeout(Math.max(0, SHAG_MS - (Date.now() - t))); } igraet = false; await palec;
  // Горячесть кадра: сколько клеток 24×52 изменилось против прошлого кадра
  const stol = await b.newPage({ viewport: { width: 1194, height: 844 } }), zhar = await stol.evaluate(async k => { const kl = async u => { const im = new Image(); im.src = 'data:image/jpeg;base64,' + u; await im.decode(); const q = document.createElement('canvas'); q.width = 24; q.height = 52; const x = q.getContext('2d'); x.drawImage(im, 0, 0, 24, 52); return x.getImageData(0, 0, 24, 52).data; }; let bylo = null; const o = []; for (const u of k) { const d = await kl(u); o.push(bylo ? d.reduce((n, v, i) => n + (Math.abs(v - bylo[i]) > 20 ? 1 : 0), 0) : 0); bylo = d; } return o; }, kadry);
  if (kadry.length < NACHALO + SHIRE + 6) throw Error('бой кончился слишком рано, возьми другой сид');
  let i = NACHALO; for (let k = NACHALO; k < kadry.length - SHIRE; k++) if (zhar[k] > zhar[i]) i = k;
  await stol.setContent(`<body style="margin:0;background:#444;display:flex;gap:12px">${[i - SHIRE, i, i + SHIRE].map(k => `<img src="data:image/jpeg;base64,${kadry[k]}">`).join('')}`);
  mkdirSync(papka, { recursive: true }); const lenta = join(papka, `ponyatno_${chto}.jpg`), put = join(papka, `ponyatno_${chto}.json`); await stol.screenshot({ path: lenta, type: 'jpeg', quality: 85 }); await b.close();
  const otpechatok = execFileSync('python3', [join(koren, 'tools/ponyatno/ponyatno.py'), 'otpechatok', join(koren, 'proby/neon/svobodno'), chto, lenta]).toString().trim();
  writeFileSync(put, JSON.stringify({ novoe: chto, lenta: `ponyatno_${chto}.jpg`, otpechatok, pravda: { proishodit: [], delat: [] }, otvety: [] }, null, 2) + '\n');
  console.log(`  лента: ${lenta}, самая горячая секунда — ${(i * SHAG_MS / 1000).toFixed(1)} с записи. Заготовка: ${put}. Дальше tools/ponyatno/README.md`); kod = 0;
} finally { srv.kill(); }
process.exit(kod);
