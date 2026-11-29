// Сторож «у амёбы ничего не прыгает» «Капли» (урок L166): node proby/zaplyv/kaplya/test_ameba_plavno.cjs. Провал — код 1.
// Проверка 29.11 сыграла PR 628 пальцем и нашла четыре рывка: «Свобода!» переносит клетку на 41–61 за кадр; в пузырь втягивает рывком до 34;
// камера прыгает на 41–52, когда копия проснулась рядом; амёба, схватившая у кромки, втягивает в тихую воду и ест там при строке «тихая вода».
// Должно: живая игра 390×844, сдвиг клетки и камеры за один шаг мира мал; в тихой воде хватка отпускает. Самопроверки — старые флаги, сторож краснеет.
const http = require('http'), fs = require('fs'), path = require('path');
const KOREN = path.resolve(__dirname, '..'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const KAP = JSON.parse(fs.readFileSync(path.join(__dirname, 'kaplya.json')));
const { vstavit } = require('./scena.cjs'); let bad = 0; const check = (n, e) => { console.log((e ? '  ПРОВАЛ ' : '  ок ') + n + (e ? ': ' + e : '')); if (e) bad++; };
// vid: 'svoboda' | 'puzyr' | 'kamera' | 'kromka'; flag — имя старого поведения для самопроверки
async function scena(pw, port, vid, flag) { const b = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {}), p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); if (flag) await p.addInitScript(f => { window[f] = true; }, flag);
  await vstavit(p); await p.goto(`http://127.0.0.1:${port}/kaplya/`); await p.waitForFunction(() => window.zaplyvWorld && zaplyvWorld() && zaplyvWorld().me.length && zaplyvWorld().stats.time > 1, null, { timeout: 90000 });
  const R = await p.evaluate(async vid => { const w = zaplyvWorld(), a = w.me[0], V = kaplyaKadr(); a.m = 1.5;
    if (vid !== 'kromka') { let X = null; for (let r = 600; r < 9000 && X == null; r += 150) for (let u = 0; u < 6.283; u += 0.5) { const x = a.x + Math.cos(u) * r, y = a.y + Math.sin(u) * r; if ([[0, 0], [300, 0], [-300, 0], [0, 300], [0, -300]].every(([p, q]) => w.zonaGde(x + p, y + q) === 'zlaya')) { X = [x, y]; break; } } if (!X) return { net: 'злой воды нет' }; a.x = V.x = X[0]; a.y = V.y = X[1]; }
    const q = { x: a.x + 30, y: a.y, vx: 0, vy: 0, m: 30, id: ++w.ids, ohv: { faza: 'chasha', t: 0, kogo: a }, syt: 0 }; w.amoebas.push(q);
    const S = window.SC = { q, a, t: 0, mer: false, kl: 0, kam: 0, am: 0, slova: [], pin: true, ryv: false };
    kaplyaScena((dt, w) => { const b = w.me[0]; S.t += dt; if (!b) return;
      if (S.mer) { if (S.pb === b) S.kl = Math.max(S.kl, Math.hypot(b.x - S.px, b.y - S.py)); if (S.vx != null) S.kam = Math.max(S.kam, Math.hypot(V.x - S.vx, V.y - S.vy)); if (S.qx != null) S.am = Math.max(S.am, Math.hypot(q.x - S.qx, q.y - S.qy)); }
      S.pb = b; S.px = b.x; S.py = b.y; S.vx = V.x; S.vy = V.y; S.qx = q.x; S.qy = q.y;
      if (S.pin && b === a) { a.x = q.x + 30; a.y = q.y; a.vx = a.vy = 0; a.free = 0; a.tumble = 0; if (S.derzhi) { q.ohv.faza = 'chasha'; q.ohv.kogo = a; q.ohv.t = Math.min(q.ohv.t, 0.2); q.syt = 0; } } /* клетка в чаше, в 30 от центра амёбы */
      if (S.ryv && b === a) a.tumble = S.t % 0.5 < 0.1 ? 0.2 : 0; /* резкие развороты: три — вырвалась */
      const e = document.getElementById('toast'); if (e && e.textContent && S.slova[S.slova.length - 1] !== e.textContent) S.slova.push(e.textContent); }, { svoi: new Set([q]) });
    const zhdi = (f, s) => new Promise(r => { const t0 = w.stats.time, k = setInterval(() => { if (f() || w.stats.time - t0 > s) { clearInterval(k); r(); } }, 10); });
    const itog = () => { const b = w.me[0]; return { kl: Math.round(S.kl), kam: Math.round(S.kam), am: Math.round(S.am), zhiva: w.me.includes(a), faza: q.ohv && q.ohv.faza, d: b ? Math.round(Math.hypot(b.x - q.x, b.y - q.y)) : -1, derzhat: !!(b && w.derzhat && w.derzhat(b)), zona: w.zonaGde(a.x, a.y), slova: S.slova }; };
    if (vid === 'svoboda') { S.derzhi = true; await zhdi(() => false, 0.5); S.pin = false; S.ryv = true; S.mer = true; await zhdi(() => q.ohv.faza === 'otdyh', 6); const vyrv = q.ohv.faza === 'otdyh'; S.ryv = false; await zhdi(() => false, 1); return { ...itog(), vyrv }; }
    if (vid === 'puzyr') { await zhdi(() => q.ohv.faza === 'puzyr', 6); const byl = q.ohv.faza === 'puzyr'; S.pin = false; S.mer = true; await zhdi(() => w.me[0] !== a, 0.6); return { ...itog(), byl }; }
    if (vid === 'kamera') { await zhdi(() => q.ohv.faza === 'puzyr', 6); S.pin = false; const kop = { id: ++w.ids, x: q.x + 70, y: q.y, a: 0, m: 0.6, t: 0, sama: 0, T: 30, pok: 1, mut: null, mt: 0 }; w.staya = [kop]; S.kop = kop;
      S.mer = true; /* шаг камеры меряем через само пробуждение */ await zhdi(() => w.me[0] !== a, 6); const pros = !!w.me[0] && w.me[0] !== a; await zhdi(() => false, 1.5); return { ...itog(), pros, dKam: w.me[0] ? Math.round(Math.hypot(w.me[0].x - V.x, w.me[0].y - V.y)) : -1 }; }
    /* kromka: клетка в тихой воде у старта, амёба её уже держит */ S.pin = false; S.mer = true; await zhdi(() => w.me[0] !== a, 4); return itog(); }, vid);
  await b.close(); return { ...R, errs }; }
const SUD = {
  svoboda: R => !R.vyrv ? 'рывками не вырвалась — сцена не та: ' + JSON.stringify(R) : R.kl > 15 ? 'при «Свободе!» клетку перенесло на ' + R.kl + ' за один шаг: ' + JSON.stringify(R) : !R.zhiva || R.derzhat || R.d < 40 ? 'после «Свободы!» клетка в амёбе: ' + JSON.stringify(R) : '',
  puzyr: R => !R.byl ? 'до пузыря не дошло — сцена не та: ' + JSON.stringify(R) : R.kl > 10 ? 'в пузырь клетку втянуло рывком на ' + R.kl + ' за один шаг: ' + JSON.stringify(R) : '',
  kamera: R => !R.pros ? 'копия не проснулась — сцена не та: ' + JSON.stringify(R) : R.kam > 15 ? 'камера прыгнула на ' + R.kam + ' за один шаг: ' + JSON.stringify(R) : R.dKam > 30 ? 'камера за 1,5 с не доехала до копии: ' + JSON.stringify(R) : '',
  kromka: R => R.zona === 'zlaya' ? 'клетка в злой воде — сцена не та: ' + JSON.stringify(R) : !R.zhiva ? 'в тихой воде амёба съела клетку: ' + JSON.stringify(R) : R.derzhat || ['prilip', 'chasha', 'puzyr'].includes(R.faza) ? 'в тихой воде амёба держит клетку: ' + JSON.stringify(R) : R.kl > 15 || R.am > 15 ? 'отпустила рывком: ' + JSON.stringify(R) : !R.slova.some(s => s === KAP.zona.slova.otpustila) ? 'строки «амёба отпустила» не было: ' + JSON.stringify(R) : '' };
(async () => {
  const srv = http.createServer((q, s) => { const f = path.join(KOREN, decodeURIComponent(q.url.split('?')[0])); const ff = fs.existsSync(f) && fs.statSync(f).isDirectory() ? path.join(f, 'index.html') : f;
    if (!ff.startsWith(KOREN) || !fs.existsSync(ff)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': TIP[path.extname(ff)] || 'application/octet-stream' }); fs.createReadStream(ff).pipe(s); }).listen(0);
  const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), port = srv.address().port;
  const ne = v => /сцена не та/.test(v) ? 'сцена не та: ' + v : v ? '' : 'не заметил'; /* самопроверка не зеленеет от «сцена не та» */
  const IMENA = { svoboda: ['«Свобода!»: амёба выталкивает клетку за край плавно', 'kaplyaStaryjSkachok'], puzyr: ['в пузырь клетку втягивает плавно', 'kaplyaStaryjPuzyr'], kamera: ['копия проснулась рядом — камера доезжает без скачка', 'kaplyaStarayaKamera'], kromka: ['в тихой воде амёба отпускает схваченную клетку, без рывка и со строкой', 'kaplyaStarayaKromka'] };
  for (const vid of (process.env.VID || 'svoboda,puzyr,kamera,kromka').split(',')) { const [imya, flag] = IMENA[vid], R = await scena(pw, port, vid), S = await scena(pw, port, vid, flag); console.log('  ' + vid + ': ' + JSON.stringify(R)); console.log('  старое: ' + JSON.stringify(S));
    check(`test_L166 test_ameba_plavno_${vid}: ${imya}`, R.errs.join(' | ') || R.net || SUD[vid](R)); check(`test_ameba_plavno_${vid}_samoproverka: ${flag} — сторож краснеет`, S.net || ne(SUD[vid](S))); }
  srv.close(); process.exit(bad ? 1 : 0); })().catch(e => { console.error(e); process.exit(1); });
