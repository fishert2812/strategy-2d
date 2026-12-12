// test_veter: закон «Ветер» (сектор «Течения», узлы 13–18) виден на поле. Звёздная пыль тянется полосами туда, куда дует ветер,
// и разворачивается, когда ветер меняется; где ветра нет, пыль остаётся точками. Окно iPhone 390×844.
// Самопроверка: без чисел вида (veter.vid) полос нет — тест обязан это поймать.
// Вторая часть: каждый из 7 законов виден делом с первой секунды, значок закона у полосы сил (с самопроверкой).
// Запуск: node proby/neon/test_veter.mjs <адрес /neon/>; PW — путь к playwright.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/';
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
async function okno(uzel, bezVida = false) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  await p.addInitScript(u => { if (!sessionStorage.getItem('pr')) { sessionStorage.setItem('pr', 1); localStorage.setItem('neon_lestnica', JSON.stringify({ stupen: u, podryad: 0, shchit: false, rekord: u })); } }, uzel);
  await p.goto(URL0 + '?seed=3&skorost=3'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(300);
  if (bezVida) await p.evaluate(() => { const N = window.__neon; for (const o of [N.D, N.P]) if (o.veter) o.veter = { ...o.veter, vid: undefined }; });
  await p.waitForTimeout(2200); return { p, ctx, osh };
}
const pyl = p => p.evaluate(() => { const N = window.__neon, z = N.zvezdy, vid = z.filter(m => m.visible !== false);
  const dl = vid.map(m => m.scale.x / m.scale.y).sort((a, q) => a - q)[vid.length >> 1], kuda = vid.filter(m => Math.cos(m.rotation.z) > 0.5).length / vid.length;
  return { veter: N.P.veter ? N.S.veter : 0, t: window.__neon.S.t, dl, kuda, vv: N.veterVid() }; });
{ const { p, ctx, osh } = await okno(13), a = await pyl(p);
  nado(!!a.veter, `узел 13: ветер дует (S.veter=${a.veter})`);
  nado(a.dl >= 5, `узел 13: пыль тянется полосами — длина к толщине ${a.dl.toFixed(1)} (нужно ≥ 5)`);
  nado(a.veter > 0 ? a.kuda > 0.9 : a.kuda < 0.1, `узел 13: полосы смотрят туда, куда дует ветер (${a.veter > 0 ? 'вправо' : 'влево'}, по ветру ${(100 * (a.veter > 0 ? a.kuda : 1 - a.kuda)).toFixed(0)} %)`);
  await p.waitForFunction(v => Math.sign(window.__neon.S.veter) !== Math.sign(v) && Math.sign(window.__neon.veterVid()) !== Math.sign(v) && Math.abs(window.__neon.veterVid()) > 0.6, a.veter, { timeout: 30000 }).catch(() => {});
  const c = await pyl(p);
  nado(Math.sign(c.veter) === -Math.sign(a.veter) && (c.veter > 0 ? c.kuda > 0.9 : c.kuda < 0.1), `узел 13: ветер сменился на ${c.t.toFixed(0)}-й секунде — пыль развернулась (${c.veter > 0 ? 'вправо' : 'влево'})`);
  nado(!osh.length, 'узел 13: ошибок скрипта нет ' + osh.join(' | ')); await ctx.close(); }
{ const { p, ctx, osh } = await okno(7), a = await pyl(p);
  nado(!a.veter && a.dl < 1.5, `узел 7 (без ветра): пыль — точки (длина к толщине ${a.dl.toFixed(1)})`); nado(!osh.length, 'узел 7: ошибок скрипта нет ' + osh.join(' | ')); await ctx.close(); }
{ const { p, ctx } = await okno(13, true), a = await pyl(p); nado(a.dl < 1.5, `самопроверка: без чисел вида полос нет, тест это видит (длина к толщине ${a.dl.toFixed(1)})`); await ctx.close(); }
// Закон виден делом (neon.json → zakon_vid, галочка zakonvid): в первые секунды партии каждый закон красит небо и пыль в свой цвет,
// пускает стартовую волну, а значок закона стоит у полосы сил и не касается Ядер. Самопроверка: без галочки ничего этого нет.
const ZAKONY = ['veter', 'kom', 'kipyatok', 'syurpriz', 'obmen', 'razgon', 'popkorn'];
async function zakonOkno(k, bez) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  if (bez) await p.addInitScript(() => { if (!sessionStorage.getItem('pr')) { sessionStorage.setItem('pr', 1); localStorage.setItem('neon_opyty', JSON.stringify({ zakonvid: 'vykl' })); } });
  await p.goto(URL0 + '?seed=3&zakon=' + k); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(300); if (await p.$('#sop.on')) { await p.waitForTimeout(900); await p.mouse.click(195, 500); }
  await p.waitForFunction(() => window.__neon.S.t > 0.7, null, { timeout: 30000 });
  const z = await p.evaluate(() => { const N = window.__neon, v = N.zakonVid(), e = document.querySelector('.sv.stol'), r = e && e.getBoundingClientRect(), hq = [...document.querySelectorAll('.metka.hq')].map(m => m.getBoundingClientRect());
    const ot = r ? Math.min(...hq.map(h => Math.hypot(h.x + h.width / 2 - r.x - r.width / 2, h.y + h.height / 2 - r.y - r.height / 2))) : 0, pyl = N.zvezdy.filter(m => m.material.color.getHex() !== 0x9aa8ff).length / N.zvezdy.length;
    return { ...v, t: N.S.t, znak: !!r, verh: r ? r.bottom : 999, ot, pyl }; });
  await ctx.close(); return { ...z, osh, vidno: z.k === k && z.akt > 0 && z.voln >= 1 && z.nebo > 0 && z.pyl > 0.9, uPolosy: z.znak && z.verh < 70 && z.ot > 90 }; }
let zakonov = 0; for (const k of ZAKONY) { const z = await zakonOkno(k); zakonov++;
  nado(z.vidno, `закон ${k}: на ${z.t.toFixed(1)}-й секунде виден делом — небо в цвете закона ${z.nebo.toFixed(2)}, волн ${z.voln}, пыль в цвете закона ${(100 * z.pyl).toFixed(0)} %`);
  nado(z.uPolosy, `закон ${k}: значок закона у полосы сил (низ значка ${z.verh.toFixed(0)} pt), до ближнего Ядра ${z.ot.toFixed(0)} pt (нужно > 90)`); nado(!z.osh.length, `закон ${k}: ошибок скрипта нет ` + z.osh.join(' | ')); }
{ const z = await zakonOkno('veter', true); nado(!z.vidno && !z.uPolosy, `самопроверка: без галочки zakonvid закон делом не виден и значок не у полосы — тест это видит (k «${z.k}», волн ${z.voln})`); }
console.log(`паспорт: закон виден — заказано законов ${ZAKONY.length} и самопроверка, сыграно ${zakonov} и 1`);
console.log(`паспорт: заказано 3 партии (узел 13 с ветром, узел 7 без, самопроверка), сыграно 3; провалов ${plokho.length}`);
await b.close(); if (plokho.length) { console.log('ПРОВАЛ: ' + plokho.length); process.exit(1); }
