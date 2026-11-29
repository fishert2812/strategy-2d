// Сторож кнопки «Рывок» «Капли» (pravki_po_blokam.md Н.3, Н.7 п. 3): node proby/zaplyv/kaplya/test_ryvok.cjs. Провал — код 1.
// 390×844, палец ведёт клетку вправо. Нажал «Рывок» вторым пальцем: за время рывка клетка проходит в 1,6 раза и больше дальше, чем без него;
// кнопка не меньше 56 точек и не лежит на кнопке «Яд»; на перезарядке второе нажатие рывка не даёт; нажатие кнопки без ведущего пальца клетку пальцем не ведёт.
// Самопроверка: window.kaplyaBezRyvka — кнопки нет, сторож краснеет.
const http = require('http'), fs = require('fs'), path = require('path');
const KOREN = path.resolve(__dirname, '..'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const { vstavit } = require('./scena.cjs'); let bad = 0; const check = (n, e) => { console.log((e ? '  ПРОВАЛ ' : '  ок ') + n + (e ? ': ' + e : '')); if (e) bad++; };
const KAP = JSON.parse(fs.readFileSync(path.join(__dirname, 'kaplya.json'))), K = KAP.knopki.ryvok;
async function scena(pw, port, staroe) { const b = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {});
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); if (staroe) await p.addInitScript(() => { window.kaplyaBezRyvka = true; });
  await vstavit(p); await p.goto(`http://127.0.0.1:${port}/kaplya/`); await p.waitForFunction(() => window.zaplyvWorld && zaplyvWorld() && zaplyvWorld().me.length && zaplyvWorld().stats.time > 1, null, { timeout: 90000 });
  const c = await ctx.newCDPSession(p), T = (type, touchPoints) => c.send('Input.dispatchTouchEvent', { type, touchPoints });
  await p.evaluate(() => { const w = zaplyvWorld(); for (const k of ['amoebas', 'bells', 'slippers', 'rotis', 'bdellos', 'phages', 'bodos', 'prey', 'pseudos']) if (w[k]) w[k].length = 0; w.bezZahvata = true; });
  const G = await p.evaluate(() => { const r = e => { const b = document.getElementById(e); if (!b || b.style.display === 'none') return null; const q = b.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; }; return { ryv: r('kryv'), yad: r('kyad') }; });
  if (!G.ryv) { await b.close(); return { net: true, errs }; }
  const put = async ms => { const a = await p.evaluate(() => { const A = zaplyvWorld().me[0]; return [A.x, A.y, zaplyvWorld().stats.time]; }); await p.waitForFunction(([t, d]) => zaplyvWorld().stats.time >= t + d, [a[2], ms / 1000]); const z = await p.evaluate(() => { const A = zaplyvWorld().me[0]; return [A.x, A.y]; }); return Math.hypot(z[0] - a[0], z[1] - a[1]); };
  const bx = (G.ryv[0] + G.ryv[2]) / 2, by = (G.ryv[1] + G.ryv[3]) / 2, P1 = { x: 160, y: 600, id: 1 }, P1b = { x: 250, y: 600, id: 1 };
  await T('touchStart', [P1]); await T('touchMove', [P1b]); await p.waitForFunction(t => zaplyvWorld().stats.time > t, await p.evaluate(() => zaplyvWorld().stats.time + 1.5));
  const s0 = await put(K.dlit * 1000);
  await T('touchStart', [P1b, { x: bx, y: by, id: 2 }]); const n1 = await p.evaluate(() => kaplyaRyvok().n); const s1 = await put(K.dlit * 1000); await T('touchEnd', [P1b]);
  await T('touchStart', [P1b, { x: bx, y: by, id: 3 }]); await T('touchEnd', [P1b]); const n2 = await p.evaluate(() => kaplyaRyvok().n), rano = await p.evaluate(() => document.getElementById('kryv').classList.contains('rano'));
  await T('touchEnd', []); await p.evaluate(() => { kaplyaRyvok().pere = 0; kaplyaRyvok().t = 0; }); await p.waitForTimeout(600);
  await T('touchStart', [{ x: bx, y: by, id: 4 }]); await T('touchEnd', []); const n3 = await p.evaluate(() => kaplyaRyvok().n); await p.waitForFunction(t => zaplyvWorld().stats.time > t, await p.evaluate(() => zaplyvWorld().stats.time + 1.2)); const s3 = await put(400);
  await b.close(); return { ...G, s0: +s0.toFixed(1), s1: +s1.toFixed(1), n1, n2, n3, rano, s3: +s3.toFixed(1), errs }; }
const sud = R => R.net ? 'кнопки «Рывок» нет' : (R.ryv[2] - R.ryv[0] < 56 || R.ryv[3] - R.ryv[1] < 56) ? 'кнопка меньше 56 точек' : R.yad && R.ryv[3] > R.yad[1] - 20 ? `кнопка «Рывок» лежит на кнопке «Яд» или её слове (низ ${R.ryv[3]}, верх «Яда» ${R.yad[1]})` : R.n1 !== 1 ? 'нажатие не дало рывка' : R.s1 < R.s0 * 1.6 ? `рывок не чувствуется: ${R.s1} против ${R.s0} без него` : R.n2 !== 1 ? 'на перезарядке дала второй рывок' : !R.rano ? 'на перезарядке кнопка не дрогнула' : R.n3 !== 2 ? 'после перезарядки рывка нет' : R.s3 > R.s0 * 0.5 ? `нажатие кнопки повело клетку пальцем: ${R.s3}` : '';
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(KOREN, decodeURIComponent(q.url.split('?')[0])); const ff = fs.existsSync(f) && fs.statSync(f).isDirectory() ? path.join(f, 'index.html') : f;
    if (!ff.startsWith(KOREN) || !fs.existsSync(ff)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': TIP[path.extname(ff)] || 'application/octet-stream' }); fs.createReadStream(ff).pipe(s); }).listen(0);
  const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), port = srv.address().port;
  const R = await scena(pw, port, false); console.log('  ' + JSON.stringify(R));
  check('test_knopka_ryvok test_knopka_ne_meshaet: «Рывок» бросает клетку вперёд, копится, не лежит на «Яде» и не ведёт клетку', R.errs.join(' | ') || sud(R));
  if (!process.env.BEZ_SAMOPROVERKI) { const S = await scena(pw, port, true); console.log('  без рывка: ' + JSON.stringify(S)); check('test_knopka_ryvok_samoproverka: без кнопки сторож краснеет', sud(S) ? '' : 'не заметил'); }
  srv.close(); process.exit(bad ? 1 : 0); })();
