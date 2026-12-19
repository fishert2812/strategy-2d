// test_kip: закон «Кипяток» (сектор «Жар», узлы 25–30) виден заранее. Планета, которая скоро сама выстрелит, кипит:
// дрожит, теплеет и пускает пузыри, сильнее к полной; полупустая и планета без закона не кипят. Окно iPhone 390×844, узел 25
// (урок: твоя полная планета в 25 искр). Самопроверка: без чисел вида (kipyatok.vid) кипения нет — тест обязан это поймать.
// Запуск: node proby/neon/test_kip.mjs <адрес /neon/> [кадр.png]; PW — путь к playwright.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/', KADR = process.argv[3];
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
async function okno(uzel, bezVida = false) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: KADR ? 2 : 1 }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  await p.addInitScript(u => { if (!sessionStorage.getItem('pr')) { sessionStorage.setItem('pr', 1); localStorage.setItem('neon_lestnica', JSON.stringify({ stupen: u, podryad: 0, shchit: false, rekord: u })); } }, uzel);
  await p.goto(URL0 + '?seed=3'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(200);
  if (bezVida) await p.evaluate(() => { const N = window.__neon; for (const o of [N.D, N.P]) if (o.kipyatok) o.kipyatok = { ...o.kipyatok, vid: undefined }; });
  return { p, ctx, osh };
}
// ждём миг, когда полная планета близка к выстрелу, и меряем её и остальных
const mig = p => p.waitForFunction(() => { const N = window.__neon; return N.S.t > 0.3 && N.S.doma.some(d => N.kipenie(d) > 0.8); }, null, { timeout: 25000 }).then(() => true).catch(() => false);
const sost = p => p.evaluate(() => { const N = window.__neon, K = N.P.kipyatok, polnaya = d => K && d.vlad && d.n >= Math.min(N.P.doma[d.tip].potolok, K.potolok) * K.vid.ot;
  const kip = N.S.doma.filter(d => N.kipenie(d) > 0), ne = N.S.doma.filter(d => !polnaya(d) && N.kipenie(d) > 0); return { kip: kip.length, maks: Math.max(0, ...N.S.doma.map(N.kipenie)), ne: ne.length, puz: N.puzyrej(), zakon: !!K }; });
{ const { p, ctx, osh } = await okno(25), est = await mig(p); const a = await sost(p);
  nado(est && a.kip > 0, `узел 25: почти полная планета кипит перед выстрелом (кипит планет ${a.kip}, сила ${a.maks.toFixed(2)})`);
  if (KADR && est) await p.screenshot({ path: KADR });
  await p.waitForTimeout(600); const c = await sost(p);
  nado(c.puz > a.puz || c.puz > 3, `узел 25: пузыри идут (${c.puz})`);
  nado(a.ne === 0, `узел 25: полупустые планеты не кипят (${a.ne})`);
  // после выстрела кипение слабеет: сила сразу после выстрела меньше, чем перед ним
  const posle = await p.evaluate(() => new Promise(r => { const N = window.__neon, d = N.S.doma.find(d => N.kipenie(d) > 0.8); if (!d) return r(null); const t0 = d.kipT; const f = () => { if (d.kipT !== t0) setTimeout(() => r(N.kipenie(d)), 1500); else if (N.S.t > 60) r(null); else requestAnimationFrame(f); }; f(); }));
  nado(posle != null && posle < 0.5, `узел 25: сразу после выстрела кипение стихает и копится снова (сила ${posle == null ? '—' : posle.toFixed(2)})`);
  nado(!osh.length, 'узел 25: ошибок скрипта нет ' + osh.join(' | ')); await ctx.close(); }
{ const { p, ctx, osh } = await okno(7); await p.waitForTimeout(4000); const a = await sost(p);
  nado(!a.zakon && a.kip === 0, `узел 7 (без кипятка): ничего не кипит (${a.kip})`); nado(!osh.length, 'узел 7: ошибок скрипта нет ' + osh.join(' | ')); await ctx.close(); }
{ const { p, ctx } = await okno(25, true); const est = await mig(p); nado(!est, `самопроверка: без чисел вида кипения нет, тест это видит`); await ctx.close(); }
console.log(`паспорт: заказано 3 партии (узел 25 с кипятком, узел 7 без, самопроверка), сыграно 3; провалов ${plokho.length}`);
await b.close(); if (plokho.length) { console.log('ПРОВАЛ: ' + plokho.length); process.exit(1); }
