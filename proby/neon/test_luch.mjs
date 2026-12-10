// test_luch: луч Пушки — тонкий светлый луч маяка, а не серая «доска» поперёк поля (было до Неона 71: плоская полоса
// толщиной 0,5 клетки под связями поля). Окно iPhone 390×844, узел 13, часы страницы остановлены. Меряем кадр на луче с лучом
// и без: луч не темнит поле ни у ничьей, ни у твоей Пушки, у твоей он виден; он не толще 0,35 клетки и рисуется поверх связей.
// Самопроверка: прежний луч (толщина 0,5, под связями) обязан дать красное.
// Запуск: node proby/neon/test_luch.mjs <адрес /neon/>; PW — путь к playwright.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/';
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
await p.clock.install(); await p.addInitScript(() => { if (!sessionStorage.getItem('pr')) { sessionStorage.setItem('pr', 1); localStorage.setItem('neon_lestnica', JSON.stringify({ stupen: 13, podryad: 0, shchit: false, rekord: 13 })); } });
await p.goto(URL0 + '?seed=7'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1500); await p.clock.pauseAt(Date.now() + 60000);
// яркость кадра вдоль луча: середина луча в пикселях, кадр замирает (пауза времени нет — берём два снимка подряд с лучом и без)
const yarkost = async (id, bez) => { await p.evaluate(b => { window.__bezLucha = b; }, bez); await p.clock.runFor(17);
  const r = await p.evaluate(id => { const N = window.__neon, m = N.vid[id].luch, d = N.S.doma[id], f = m.rotation.z, R = N.P.doma.katushka.radius * 0.75; return { c: N.vPx(d.x + Math.cos(f) * R, d.y + Math.sin(f) * R), rot: m.rotation.z, tol: m.scale.y, vis: m.visible, vlad: d.vlad }; }, id);
  const png = await p.screenshot({ clip: { x: r.c[0] - 4, y: r.c[1] - 4, width: 8, height: 8 } });
  const sum = await p.evaluate(async b64 => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const px = g.getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < px.length; i += 4) s += px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11; return s / (px.length / 4); }, png.toString('base64'));
  return { ...r, sum }; };
// луч крутится: замораживаем кадр — ставим паузу игры, но рисование луча идёт по часам; поэтому меряем несколько раз и берём худшее
async function mera(kto) {
  const id = await p.evaluate(k => { const N = window.__neon, c = N.S.doma.find(d => d.tip === 'katushka'); if (k) c.vlad = k; return c.id; }, kto);
  let hud = Infinity, vid = -Infinity, tol = 0;
  for (let i = 0; i < 4; i++) { await p.clock.runFor(300); const a = await yarkost(id, false), z = await yarkost(id, true); hud = Math.min(hud, a.sum - z.sum); vid = Math.max(vid, a.sum - z.sum); tol = a.tol; }
  await p.evaluate(() => { window.__bezLucha = false; }); return { hud, vid, tol };
}
async function vse(metka) {
  const n = await mera(0); nado(n.hud > -3, `${metka}ничья Пушка: луч не темнит поле (худшая разница яркости ${n.hud.toFixed(1)})`);
  const m = await mera(1); nado(m.hud > -3, `${metka}твоя Пушка: луч не темнит поле (${m.hud.toFixed(1)})`); nado(m.vid > 4, `${metka}твоя Пушка: луч виден (светлее поля на ${m.vid.toFixed(1)})`);
  nado(m.tol <= 0.35, `${metka}луч тонкий: ${m.tol} клетки (не толще 0,35)`);
  const po = await p.evaluate(() => { const N = window.__neon, d = N.S.doma.find(d => d.tip === "katushka"); return d ? N.vid[d.id].luch.renderOrder : -1; }); nado(po >= 3, `${metka}луч рисуется поверх связей поля (порядок ${po}, связи — 2)`); return [n, m]; }
await vse('');
nado(!osh.length, 'ошибок скрипта нет ' + osh.join(' | '));
// самопроверка: прежний луч
await p.evaluate(() => { const N = window.__neon; N.P.delom.luch = { tolshchina: 0.5, belee: 0, yarko: 0.55, yarko_nichej: 0.3 }; for (const v of N.vid) if (v && v.luch) v.luch.renderOrder = 2; });
const sp = plokho.length; console.log('самопроверка (прежний луч):'); await vse('  [прежний] '); const lovit = plokho.length > sp; plokho.length = sp;
nado(lovit, 'самопроверка: прежний луч ловится');
console.log(`паспорт: заказано 2 Пушки × 4 замера × 2 вида; провалов ${plokho.length}`);
await b.close(); if (plokho.length) { console.log('ПРОВАЛ: ' + plokho.length); process.exit(1); }
