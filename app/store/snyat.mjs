// Снимки «Неона» для витрины App Store: iPhone 6,9″, 1320 × 2868 (окно 440 × 956, плотность 3), по 5 кадров на язык.
// Запуск из корня: node app/store/snyat.mjs <папка> [partiya — только кадры партии]  → <папка>/en/1_glavnyj.png … <папка>/ru/5_strazh.png и кадры-кандидаты партии <папка>/<язык>/p/*.png.
// Кадры 1, 4, 5 снимает proby/neon/kadr.mjs; партию и победу — этот файл: палец-робот играет уровень, кадр берётся в миг сшибки.
// Кадр партии выбирает человек: лучший из <папка>/<язык>/p/ скопировать в 2_partiya.png. Отладочных надписей в игре при ?test=1 нет.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync, execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), PROBY = path.join(KOREN, 'proby'), KUDA = path.resolve(process.argv[2] || 'out/store'), W = 440, H = 956, DPR = 3;
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const zv3 = b => Object.fromEntries([1, 2, 3, 4, 5].map(u => [b + '.' + u, (b + u) % 4 ? 3 : 2])), ZV1 = { ...zv3(1), ...zv3(2), ...zv3(3) }, ZV2 = { ...ZV1, 'с1': 3, ...zv3(4), '5.1': 3, '5.2': 2 }; // прогресс для карты: сектор 1 пройден, идёт блок 5
const BL = { blok: 5, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, STRAZH = { blok: 4, uroven: 0, proigr: 0, vBloke: 0, boss: 1, faza: 0 }, POLE = { blok: 3, uroven: 3, proigr: 0, vBloke: 0, boss: 0 };
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const URL0 = `http://127.0.0.1:${srv.address().port}/neon/?seed=5&test=1`;
const kadr = (yaz, imya, blok, zv, ...dop) => execFileSync('node', [path.join(PROBY, 'neon/kadr.mjs'), '--w', W, '--h', H, '--dpr', DPR, '--blok', JSON.stringify(blok), '--zapis', JSON.stringify({ neon_zv_urovni: zv, neon_yazyk: yaz }), '--out', path.join(KUDA, yaz, imya), ...dop].map(String), { stdio: 'inherit' });
const b = await (await import(path.join(PROBY, 'neon/rus.mjs'))).rus(pw.chromium).launch({ args: ['--no-sandbox'] });
const okno = async (yaz, blok, zv, skorost = 0) => { const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, hasTouch: true, isMobile: true })).newPage();
  await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, { neon_blok: blok, neon_zv_urovni: zv, neon_yazyk: yaz });
  await p.goto(URL0 + (skorost ? '&skorost=' + skorost : '')); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on [data-m="dalshe"]'), null, { timeout: 20000 }); await p.waitForTimeout(800);
  await p.click('#menu [data-m="dalshe"]'); await p.waitForFunction(() => window.__neon.S.t > 0.3 && !window.__neon.S.itog && !document.querySelector('#menu.on'), null, { timeout: 20000 }); return p; };
const hod = p => p.evaluate(() => { const { S, vPx } = window.__neon; if (S.itog) return null; const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 6); if (!moi.length) return {}; // палец-робот: от самой полной своей планеты к ближней чужой
  const iz = moi.sort((a, q) => q.n - a.n)[0], c = S.doma.filter(d => d.vlad !== 1 && d.n * (d.tip === 'hq' ? 2 : 1) + 1 < iz.n / 2).map(c => ({ c, s: c.n + Math.hypot(iz.x - c.x, iz.y - c.y) * 3 })).sort((a, q) => a.s - q.s)[0]; return c ? { a: vPx(iz.x, iz.y), b: vPx(c.c.x, c.c.y) } : {}; }); // бьёт только туда, где половины искр хватит на захват
for (const yaz of ['en', 'ru']) {
  fs.mkdirSync(path.join(KUDA, yaz, 'p'), { recursive: true });
  if (process.argv[3] !== 'partiya') kadr(yaz, '1_glavnyj.png', BL, ZV2); if (process.argv[3] !== 'partiya') { kadr(yaz, '4_vsya_set.png', BL, ZV2, '--vid', 'set'); kadr(yaz, '5_strazh.png', STRAZH, ZV1, '--ekran', 'zastavka'); }
  { const p = await okno(yaz, POLE, ZV1, 2), t0 = Date.now(); let n = 0, posl = 0; // партия: кадр в миг сшибки (тряска и кольца) и раз в 4 с
    while (Date.now() - t0 < 240000 && n < 16) { const r = await hod(p); if (!r) break; if (r.a) { await p.mouse.move(...r.a); await p.mouse.down(); await p.mouse.move(...r.b, { steps: 4 }); await p.mouse.up(); }
      for (let i = 0; i < 8; i++) { await p.waitForTimeout(110); const v = await p.evaluate(() => { const N = window.__neon, v = N.vidSshibki(); return { t: N.S.t, sh: v.tryaska > 0.04 && v.kolec > 0, itog: N.S.itog }; }); if (v.itog) break;
        if (v.t > 12 && (v.sh && v.t - posl > 1.5 || v.t - posl > 3)) { posl = v.t; /* счёт по времени партии: в облаке кадры идут медленно */ await p.screenshot({ path: path.join(KUDA, yaz, 'p', `${String(++n).padStart(2, '0')}_${v.sh ? 'sshibka' : 'pole'}_${Math.round(v.t)}s.png`) }); } } }
    console.log(`паспорт партии ${yaz}: кадров-кандидатов ${n}`); await p.context().close(); }
  if (process.argv[3] !== 'partiya') { const p = await okno(yaz, BL, ZV2); await p.evaluate(() => { window.__neon.S.t = 47.4; window.__neon.konec(1, 3); }); await p.waitForSelector('#menu.on', { timeout: 15000 }); await p.waitForTimeout(5000); // победа с ★★★ за 0:47
    await p.screenshot({ path: path.join(KUDA, yaz, '3_pobeda.png') }); await p.context().close(); }
}
await b.close(); srv.close();
