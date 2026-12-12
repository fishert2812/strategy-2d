// Кадр «Неона» в размере iPhone одной командой (для исполнителей: README_DLYA_ISPOLNITELYA.md, раздел «Кадр»).
// Сам поднимает сервер на папке proby/ (three.js берётся из ../zaplyv/), кладёт в телефон нужное состояние, снимает PNG.
//   node proby/neon/kadr.mjs                                   — главный экран (карта), 390×844, out/kadr.png
//   node proby/neon/kadr.mjs --ekran pole --sek 4               — партия: жмёт «Играть», ждёт 4 с игрового времени
//   node proby/neon/kadr.mjs --blok '{"blok":5,"uroven":2,"proigr":0,"vBloke":0,"boss":0}' --ekran pole
//   node proby/neon/kadr.mjs --stupen 10 --opyty '{"bezslov":"vykl"}' --w 375 --h 667 --out out/kadr_375.png
// --ekran dom|pole|pobeda|porazh|zastavka (pobeda и porazh кончают партию через 1 с окном __neon.konec, --zv 1..3 — сколько ★; --posle мс — когда снять);
// --kasanie "x,y" | --kasanie_kl "с3" (звезда «1.1», страж «с1»…«с5», serdce) | --kasanie_tx "Карта" (кнопка с этим текстом) — коснуться и снять через --posle мс;
// --prolet 1 — снять первый пролёт камеры новичка (вместе с --kadry); --centr KL — поставить предмет карты в середину окна;
// адрес всегда с ?test=1 (окна konec и sozv.tochka); --bez_testa 1 — без него (самопроверка).
// --stupen N — узел (neon_lestnica); --blok — состояние neon_blok; --opyty — ручные галочки (neon_opyty);
// --masht N — масштаб камеры карты (галочка kamera): 1 — вся сеть, 8 — крупно; своя точка остаётся на месте по правилу 1;
// --vid set — Вся сеть; --sektor K — сектор K после касания его подписи во Всей сети; --kadry "100,500,1200" — серия кадров; --kometa vid|kasanie|net — комета дня;
// --zapis '{"ключ":значение}' — любые другие ключи localStorage; --seed (по умолчанию 5); --dpr 2 для кадра Роману, 1 для себя.
// Печатает паспорт: что заказано и что вышло (экран, узел, блок, игровое время). Код игры не трогает.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
const pwPut = process.env.PW || (() => { try { const g = path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs'); return fs.existsSync(g) ? g : 'playwright'; } catch (_) { return 'playwright'; } })(); // как в шагах проверки: PW, иначе глобальный
const pw = await import(pwPut).then(m => m.default || m);
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const ekran = A.ekran || 'dom', W = +(A.w || 390), H = +(A.h || 844), sek = +(A.sek || 3), out = A.out || 'out/kadr.png';
const PROBY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
let url = A.url, srv = null;
if (!url) {
  srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(PROBY)) { r.writeHead(403); return r.end(); }
    if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); url = `http://127.0.0.1:${srv.address().port}/${A.put || 'neon'}/`; /* --put neon/galaktika — копия с картой-галактикой */
}
const zapis = { ...(A.zapis ? JSON.parse(A.zapis) : {}) };
if (A.stupen) zapis.neon_lestnica = { stupen: +A.stupen, podryad: 0, shchit: false, rekord: +A.stupen };
if (A.blok) zapis.neon_blok = JSON.parse(A.blok);
if (A.opyty) zapis.neon_opyty = JSON.parse(A.opyty);
if (!A.prolet && zapis.neon_prolet == null) zapis.neon_prolet = 1; // первый пролёт камеры снимается только с --prolet 1
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +(A.dpr || 2), hasTouch: true, isMobile: true, locale: A.yazyk || 'ru-RU' }); // --yazyk en-US — кадр на английском
const p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
if (A.slova) await p.addInitScript(() => { const f = CanvasRenderingContext2D.prototype.fillText; window.__slovaH = new Map(); CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { if (/[A-Za-zА-Яа-яЁё0-9★☆]/.test(String(t))) window.__slovaH.set(String(t), performance.now()); return f.call(this, t, ...r); }; }); // --slova файл.json — какие слова видит игрок: текст страницы и надписи холстов (последние 0,5 с)
await p.addInitScript(z => { if (sessionStorage.getItem('kadr')) return; sessionStorage.setItem('kadr', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zapis);
await p.goto(url + '?seed=' + (A.seed || 5) + (A.bez_testa ? '' : '&test=1') + (A.prolet ? '&prolet=1' : '') + (A.proba ? '&proba=' + A.proba : '')); await p.waitForFunction(pr => window.__neon && (pr || document.querySelector('#menu.on')), !!A.proba, { timeout: 20000 }); // --proba koren — партия-проба режима сразу, без меню
if (ekran === 'pole') {
  if (!A.proba) await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(W / 2, H * 0.6); // заставка перед боем ждёт касания
  await p.waitForFunction(s => window.__neon.S.t >= s || window.__neon.S.itog, sek, { timeout: 60000 }).catch(() => {});
  if (A.zhdat) await p.waitForFunction(A.zhdat, null, { polling: 'raf', timeout: 30000 }).catch(() => osh.push('не дождался: ' + A.zhdat)); // --zhdat 'выражение' — снять в миг, когда оно истинно (например, вспышка пути корня)
} else if (ekran === 'zastavka') { await p.click('[data-m="dalshe"]'); await p.waitForSelector('#sop.on', { timeout: 5000 }).catch(() => {}); await p.waitForTimeout(500); // заставка партии до первого касания
} else if (ekran === 'pobeda' || ekran === 'porazh') { // партия идёт 1 с и кончается окном konec (только при ?test=1)
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1000);
  const ok = await p.evaluate(([kto, zv]) => !!(window.__neon.konec && window.__neon.konec(kto, zv)), [ekran === 'pobeda' ? 1 : 2, +(A.zv || 3)]); if (!ok) osh.push('партия не кончилась: окна konec нет (нужен ?test=1)');
  if (!A.kadry) await p.waitForTimeout(+(A.posle || 3000));
}
if (ekran === 'pole' || ekran === 'zastavka') { /* серия кадров --kadry — ниже, для остальных экранов */ } else if (A.kadry) { // --kadry "100,500,1200": несколько кадров через столько мс после того, как карта встала (out_100.png …)
  await p.waitForFunction(() => window.__neon.sozv, null, { polling: 'raf' }); const t0 = Date.now(); for (const ms of A.kadry.split(',').map(Number)) { const zamer = await p.evaluate(m => !!(window.__neon.sozv.vstrechaNa && window.__neon.sozv.vstrechaNa(m)), ms); if (zamer) await p.waitForTimeout(400); else await p.waitForTimeout(Math.max(0, ms - (Date.now() - t0))); /* встреча при возврате замирает на миге ms: в облаке кадры идут не в такт */ await p.screenshot({ path: out.replace(/\.png$/, '_' + ms + '.png') }); }
} else if (ekran === 'dom') await p.waitForTimeout(1500);
const kanva = () => p.evaluate(() => { const r = document.querySelector('.kv.sozv canvas').getBoundingClientRect(); return { x: r.left, y: r.top }; });
if (A.vid === 'set' || A.sektor) { await p.click('#menu [data-m="obzor"]'); await p.waitForTimeout(700); } // --vid set — Вся сеть
if (A.sektor) { const r = await kanva(), q = await p.evaluate(n => window.__neon.sozv.zamery().ramki[n - 1], +A.sektor), kk = W / 390; await p.mouse.click(r.x + q.x * kk, r.y + q.y * kk); await p.waitForTimeout(1200); } // --sektor K — касание подписи сектора K во Всей сети
if (A.masht) { await p.evaluate(m => window.__neon.sozv.kamera && window.__neon.sozv.kamera({ masht: m }), +A.masht); await p.waitForTimeout(400); } // --masht N — масштаб камеры карты (1 = вся сеть, 4 = как при запуске, 8 = крупно)
if (A.kometa) { const r = await kanva(), xy = await p.evaluate(async () => { for (let i = 0; i < 400; i++) { const q = window.__neon.sozv.V.kometaXY; if (q && q.x > 80 && q.x < 300) return q; await new Promise(ok => setTimeout(ok, 50)); } return null; }); // --kometa vid|kasanie|net: ждёт пролёта кометы дня (net — два периода, кометы быть не должно)
  if (A.kometa === 'net') { if (xy) osh.push('комета есть, а заказано без кометы'); } else if (!xy) osh.push('комета не пролетела'); else if (A.kometa === 'kasanie') { await p.mouse.click(r.x + xy.x, r.y + xy.y); await p.waitForTimeout(900); } }
let kas = '';
if (A.kasanie) { const [x, y] = A.kasanie.split(',').map(Number); await p.mouse.click(x, y); kas = `точка ${x},${y}`; }
if (A.centr) { await p.evaluate(kl => { const a = window.__neon.sozv, s = kl === 'serdce' ? a.M.serdce : a.M.po(kl); if (s && a.kamera) a.kamera({ masht: a.kam().masht, x: s.x, y: s.y }); }, A.centr); await p.waitForTimeout(300); } // --centr KL — предмет карты в середину окна, масштаб прежний
if (A.kasanie_kl) { const r = await kanva(), q = await p.evaluate(kl => window.__neon.sozv && window.__neon.sozv.tochka ? window.__neon.sozv.tochka(kl) : null, A.kasanie_kl); if (!q) osh.push('предмета карты ' + A.kasanie_kl + ' нет в окне'); else { await p.mouse.click(r.x + q.x, r.y + q.y); kas = `${A.kasanie_kl} в ${Math.round(r.x + q.x)},${Math.round(r.y + q.y)}`; } }
if (A.kasanie_tx) { if (kas) await p.waitForTimeout(700); /* два касания подряд: сначала предмет карты, потом кнопка его шторки */ const q = await p.evaluate(tx => { for (const e of document.querySelectorAll('button, [data-m], [data-z]')) { const r = e.getBoundingClientRect(); if (r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && e.textContent.trim().includes(tx)) return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; } return null; }, A.kasanie_tx); if (!q) osh.push('кнопки «' + A.kasanie_tx + '» на экране нет'); else { await p.mouse.click(q.x, q.y); kas = `«${A.kasanie_tx}» в ${Math.round(q.x)},${Math.round(q.y)}`; } }
if (kas && !A.zhest) await p.waitForTimeout(+(A.posle || 600));
if (A.zhest) { for (const g of A.zhest.split(',')) { const q = await p.evaluate(g => { const n = window.__neon, S = n.S, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), id = k => k === 'moya' ? (S.doma.filter(d => d.vlad === 1 && d.tip !== 'hq').sort((a, b) => b.n - a.n)[0] || hq).id : k === 'bl' ? S.doma.filter(d => d.vlad !== 1).sort((a, b) => Math.hypot(a.x - hq.x, a.y - hq.y) - Math.hypot(b.x - hq.x, b.y - hq.y))[0].id : +k, [a, b] = g.split('>').map(id); return [n.vPx(S.doma[a].x, S.doma[a].y), n.vPx(S.doma[b].x, S.doma[b].y)]; }, g); /* --zhest "0>bl,moya>bl" — жесты пальцем: откуда>куда (id планеты, bl — ближняя чужая к своему Ядру, moya — своя не-Ядро с большим гарнизоном) */
  await p.mouse.move(q[0][0], q[0][1]); await p.mouse.down(); await p.mouse.move(q[1][0], q[1][1], { steps: 6 }); await p.mouse.up(); kas = (kas ? kas + '; ' : '') + 'жест ' + g; await p.waitForTimeout(+(A.mezhdu || 250)); } await p.waitForTimeout(+(A.posle || 150)); }
fs.mkdirSync(path.dirname(out), { recursive: true }); await p.screenshot({ path: out });
if (A.slova) { const sl = await p.evaluate(() => { const dom = [], vid = e => { for (let x = e; x && x !== document.body; x = x.parentElement) { const c = getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.05) return false; } const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) { const t = n.textContent.replace(/\s+/g, ' ').trim(); if (t && /[A-Za-zА-Яа-яЁё0-9★☆]/.test(t) && n.parentElement && !/SCRIPT|STYLE/.test(n.parentElement.tagName) && vid(n.parentElement)) dom.push(t); }
  const now = performance.now(), holst = [...(window.__slovaH || new Map())].filter(([, t]) => now - t < 500).map(([k]) => k); return { dom, holst }; });
  fs.writeFileSync(A.slova, JSON.stringify({ ekran, ...sl }, null, 1)); }
const v = await p.evaluate(() => { const n = window.__neon; return { t: Math.round(n.S.t * 10) / 10, uzel: n.lest && n.lest.stupen, blok: n.blk ? JSON.stringify(n.blk) : '—', menu: !!document.querySelector('#menu.on'), versiya: n.D.versiya, ekran: n.S.itog ? (n.S.itog === 1 ? 'pobeda' : 'porazh') : document.querySelector('#menu.on') ? 'dom' : document.querySelector('#sop.on') ? 'zastavka' : 'pole' }; });
console.log(`ПАСПОРТ кадра: заказано экран ${ekran}, ${W}×${H}${A.stupen ? ', узел ' + A.stupen : ''}${A.blok ? ', блок ' + A.blok : ''}; вышло: экран ${v.ekran}, ${v.menu ? 'меню открыто' : 'поле'},${kas ? ' касание ' + kas + ',' : ''} узел ${v.uzel}, блок ${v.blok}, игровое время ${v.t} с, Неон ${v.versiya}; файл ${out}${osh.length ? '; ОШИБКИ: ' + osh.join(' | ') : ''}`);
await b.close(); if (srv) srv.close(); if (osh.length || (ekran === 'pole' && v.menu) || (!kas && !A.vid && !A.sektor && !A.kometa && v.ekran !== ekran)) process.exit(1); // заказанный экран обязан выйти
