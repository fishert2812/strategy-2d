// Телефон для проверки игры пальцем (навык verify). Настоящий браузер с касаниями; между командами время игры стоит.
//   node tel.cjs serve <папка> <адрес> [ширина высота]      node tel.cjs <папка> <команда> ...
const http = require('http'), fs = require('fs'), path = require('path');
const [, , A, ...R] = process.argv;

if (A !== 'serve') { // команда уже включённому телефону
  if (!A || !fs.existsSync(A + '/port')) { console.log('телефон не включён: node tel.cjs serve <папка> <адрес> &'); process.exit(1); }
  const q = http.request({ port: +fs.readFileSync(A + '/port', 'utf8'), host: '127.0.0.1', method: 'POST' }, r => {
    let s = ''; r.on('data', d => s += d); r.on('end', () => { console.log(s); process.exit(r.statusCode === 200 ? 0 : 1); });
  });
  q.on('error', e => { console.log('телефон не отвечает:', e.message); process.exit(1); });
  q.end(JSON.stringify(R));
} else (async () => {
  const [D, adres, W = '440', H = '956'] = R;
  if (!D || !adres) throw new Error('нужны папка и адрес');
  fs.mkdirSync(D, { recursive: true }); fs.rmSync(D + '/port', { force: true });
  const { chromium } = require('playwright');
  const b = await chromium.launch({ args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
  const c = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: true, isMobile: true, locale: 'ru-RU', deviceScaleFactor: +process.env.PLOTNO || 1 });
  await c.clock.install();
  const p = await c.newPage(), cdp = await c.newCDPSession(p);
  // Время касания берём из часов игры, иначе после остановки жест выглядит давним.
  await p.addInitScript(() => { const m = new WeakMap(); Object.defineProperty(Event.prototype, 'timeStamp', { configurable: true, get() { if (!m.has(this)) m.set(this, performance.now()); return m.get(this); } }); });
  p.on('pageerror', e => fs.appendFileSync(D + '/oshibki.txt', e.message + '\n'));

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  // Стоять: часы и анимации CSS вместе. Анимации ставим на паузу: при скорости 0 пропадает экран итога.
  const stop = async () => {
    const t = await p.evaluate(() => { window.__pz = document.getAnimations().filter(a => a.playState === 'running'); window.__pz.forEach(a => a.pause()); return Date.now(); });
    await p.clock.pauseAt(t + 1).catch(() => {});
  };
  const go = async () => { await p.clock.resume(); await p.evaluate(() => { (window.__pz || []).forEach(a => { try { if (a.playState === 'paused') a.play(); } catch (_) {} }); window.__pz = []; }).catch(() => {}); };
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y })) });
  let n = 0;
  const shot = async () => { const f = path.join(D, String(++n).padStart(4, '0') + '.jpg'); await p.screenshot({ path: f, type: 'jpeg', quality: 80 }); return f; };
  const zhit = async (s, k = 1) => { const f = []; for (let i = 0; i < k; i++) { await sleep(s * 1000 / k); f.push(await shot()); } return f; };

  const run = {
    kadr: async () => [await shot()],
    zhdat: async ([s = 1, k = 1]) => zhit(Math.min(+s, 15), Math.min(+k, 6)),
    kosnutsya: async ([x, y, s = 1]) => { await touch('touchStart', [[+x, +y]]); await sleep(70); await touch('touchEnd', []); return zhit(+s); },
    tyanut: async ([put, s = 0.6, posle = 1]) => { // первый кадр — перед самым отпусканием
      const P = put.trim().split(/\s+/).map(q => q.split(',').map(Number)), N = Math.max(6, Math.round(+s * 30));
      await touch('touchStart', [P[0]]);
      for (let i = 1; i <= N; i++) {
        const u = i / N * (P.length - 1), j = Math.min(P.length - 2, Math.floor(u)), v = u - j;
        await touch('touchMove', [[P[j][0] + (P[j + 1][0] - P[j][0]) * v, P[j][1] + (P[j + 1][1] - P[j][1]) * v]]); await sleep(+s * 1000 / N);
      }
      const f = [await shot()]; await touch('touchEnd', []); return [...f, ...await zhit(+posle)];
    },
    zanovo: async () => { await p.reload(); return zhit(5); },
    boj: async ([blok, uroven]) => { // сохранение игрока, который дошёл до этого боя; приставка у каждого адреса своя (proba.js)
      const u = new URL(p.url()), pr = u.pathname.match(/\/pr\/(\d+)\//), pre = process.env.SOHR || (u.pathname.includes('/proba3/') ? 'sv_proba3_' : pr ? `sv_pr${pr[1]}_` : 'sv_');
      const zv = {}; for (let i = 1; i <= +blok; i++) for (let j = 1; j <= (i < +blok ? 5 : +uroven - 1); j++) zv[i + '.' + j] = 1;
      const z = { neon_zahodov: 30, neon_partij: 30, neon_prolet: 1, neon_blok: { blok: +blok, uroven: +uroven - 1, boss: 0 }, neon_zv_urovni: zv }, id = 'boj' + Date.now();
      await p.addInitScript(([z, pre, id]) => { // до загрузки: потом игра сама дописывает приставку
        if (location.protocol === 'about:' || sessionStorage.getItem(id)) return; sessionStorage.setItem(id, 1);
        for (const k of Object.keys(localStorage)) if (!/__galki|_opyty|__gotovo/.test(k)) localStorage.removeItem(k);
        for (const k in z) localStorage.setItem(pre + k, JSON.stringify(z[k]));
      }, [z, pre, id]);
      await p.reload(); return zhit(5);
    },
    konec: async () => { setTimeout(async () => { await b.close(); process.exit(); }, 50); return []; },
  };

  const u = new URL(adres); u.searchParams.set('posylka', 'net'); // журнал проверки не уходит в журналы игроков
  await p.goto(u.href, { timeout: 60000 });
  if (u.pathname.endsWith('/proba3/')) await p.waitForURL(/svobodno\/index\.html/, { timeout: 90000 }); // вход пробы сам переводит на пачку
  await p.waitForLoadState('load'); await sleep(5000);
  const f0 = await shot(); await stop();
  let ochered = Promise.resolve();
  const s = http.createServer((q, r) => {
    let d = ''; q.on('data', x => d += x);
    q.on('end', () => { ochered = ochered.then(async () => {
      const [k, ...a] = JSON.parse(d); let o;
      try {
        if (!run[k]) throw new Error('нет команды ' + k + '; есть: ' + Object.keys(run).join(', '));
        if (k !== 'kadr' && k !== 'konec') await go();
        o = (await run[k](a)).join('\n'); if (k !== 'kadr' && k !== 'konec') await stop();
      } catch (e) { r.statusCode = 500; o = 'не вышло: ' + e.message.slice(0, 300); }
      fs.appendFileSync(D + '/zhurnal.txt', [k, ...a].join(' ') + ' -> ' + o.replace(/\n/g, ' ') + '\n'); r.end(o);
    }); });
  });
  s.listen(0, '127.0.0.1', () => { fs.writeFileSync(D + '/port', '' + s.address().port); console.log('готов', f0); });
})().catch(e => { console.log('телефон не включился:', e.message); process.exit(1); });
