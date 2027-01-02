// «Соня» настоящим пальцем в браузере: новый игрок, первые партии похода, один посыл раз в T игровых секунд (с самой большой своей планеты на ближнюю чужую,
// иногда наугад). Печатает по партиям: победа, длина, самая низкая доля сил, рывков соперника на Ядро; снимает кадр в момент рывка.
// node proby/neon/palec_sonya.mjs <адрес /neon/> [партий] [T]; OPYTY='{"dirizher":"vykl"}' — как было до «Дирижёра».
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const SK = 4, URL0 = (process.argv[2] || 'http://127.0.0.1:8765/neon/') + '?skorost=' + SK, N = +(process.argv[3] || 5), T = +(process.argv[4] || 7);
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: +(process.env.DPR || 1) }), p = await ctx.newPage(); const osh = []; p.on('pageerror', e => osh.push(e.message));
if (process.env.OPYTY) await p.addInitScript(o => localStorage.setItem('neon_opyty', o), process.env.OPYTY);
await p.goto(URL0); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
const nazhat = async () => { for (const s of ['#konec.on #esche', '#menu.on [data-m="dalshe"]', '#menu.on [data-k="dalshe"]', '#menu.on button.gl']) { const e = p.locator(s).first(); if (await e.isVisible().catch(() => false)) { await e.click({ timeout: 3000 }).catch(() => e.click({ force: true }).catch(() => {})); await p.waitForTimeout(700); return s; } } return ''; };
let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647, itogi = [];
for (let i = 0; i < N; i++) {
  for (let k = 0; k < 12 && await p.evaluate(() => !!document.querySelector('#menu.on, #konec.on') || !!window.__neon.S.itog); k++) await nazhat();
  let sled = 0, kadr = false, vol = 0, minDol = 1, t = 0, itog = 0; const mesto = await p.evaluate(() => JSON.stringify(window.__neon.blk));
  for (let k = 0; k < 4000; k++) { const q = await p.evaluate(() => { const { S, nt, vPx } = window.__neon, a = S.doma.reduce((s, d) => s + (d.vlad === 1 ? d.n : 0), 0), bb = S.doma.reduce((s, d) => s + (d.vlad === 2 ? d.n : 0), 0);
      const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 2).sort((x, y) => y.n - x.n), ch = S.doma.filter(d => d.vlad !== 1); const px = d => vPx(d.x, d.y);
      return { t: S.t, itog: S.itog, dol: a / (a + bb || 1), vol: nt && nt.dz ? nt.dz.vol : 0, dz: !!(nt && nt.dz), moi: moi.map(d => ({ p: px(d), x: d.x, y: d.y })), ch: ch.map(d => ({ p: px(d), x: d.x, y: d.y })) }; });
    t = q.t; itog = q.itog; if (itog) break; minDol = Math.min(minDol, q.dol);
    if (q.vol > vol) { vol = q.vol; if (!kadr) { kadr = true; await p.waitForTimeout(900); await p.screenshot({ path: `out/sonya_ryvok_${i + 1}.png` }); } }
    if (q.t >= sled && q.moi.length && q.ch.length) { sled = q.t + T * (0.6 + r() * 0.8); const iz = q.moi[r() < 0.2 ? Math.floor(r() * q.moi.length) : 0], v = r() < 0.2 ? q.ch[Math.floor(r() * q.ch.length)] : q.ch.slice().sort((x, y) => Math.hypot(x.x - iz.x, x.y - iz.y) - Math.hypot(y.x - iz.x, y.y - iz.y))[0];
      await p.mouse.move(...iz.p); await p.mouse.down(); await p.mouse.move(...v.p, { steps: 6 }); await p.mouse.up(); }
    await p.waitForTimeout(120); if (q.t > 400) break; }
  itogi.push({ mesto, pobeda: itog === 1, t: Math.round(t), minDol: +minDol.toFixed(2), ryvkov: vol }); console.log(`партия ${i + 1} ${mesto}: ${itog === 1 ? 'ПОБЕДА' : itog ? 'поражение' : 'не кончилась'}, ${Math.round(t)} с, самая низкая доля сил ${minDol.toFixed(2)}, рывков на Ядро ${vol}`);
  await p.waitForTimeout(1500); if (i === N - 1) await p.screenshot({ path: 'out/sonya_konec.png' }); }
console.log(`ПАСПОРТ «Соня пальцем»: заказано партий ${N}, сыграно ${itogi.length}, побед ${itogi.filter(x => x.pobeda).length}, ошибок скрипта ${osh.length}${osh.length ? ': ' + osh[0] : ''}; мера ${await p.evaluate(() => localStorage.getItem('neon_merka'))}`);
await b.close(); process.exit(osh.length ? 1 : 0);
