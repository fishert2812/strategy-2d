// test_podskazka: строка над полем (урок, «Успей», «Продержись», обмен) не налезает на верх экрана и на Ядро соперника.
// Три iPhone: 375×667 (SE), 390×844, 430×932. Каждую строку из neon.json (uroki.*.slovo, tekst.pole.podsk_*, цели) ставим
// в #podskazka на настоящем поле и меряем: не пересекает ⏸, полосу сил и «узел N», не длиннее двух строк, в краях экрана,
// не закрывает Ядро соперника; «узел 30» не ложится на полосу сил. Самопроверка: прежняя вёрстка (Неон 68) обязана дать красное.
// Запуск: node proby/neon/test_podskazka.mjs <адрес /neon/>; PW — путь к playwright.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/';
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const STARAYA = `#verh { left: 64px !important; right: 64px !important; } #podskazka { left: 40px !important; right: 40px !important; top: calc(env(safe-area-inset-top) + 28px) !important; width: auto !important; max-width: none !important; padding: 0 !important; background: none !important; }`;
async function mery(w, h, staraya) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  await p.addInitScript(() => { if (!sessionStorage.getItem('pr')) { sessionStorage.setItem('pr', 1); localStorage.setItem('neon_lestnica', JSON.stringify({ stupen: 1, podryad: 0, shchit: false, rekord: 1 })); } });
  await p.goto(URL0 + '?seed=3'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1500);
  if (staraya) { await p.evaluate(() => document.body.classList.remove('ui2')); await p.addStyleTag({ content: STARAYA }); } // прежняя вёрстка — без нового вида ui2
  const r = await p.evaluate(() => {
    const N = window.__neon, D = N.D, T = D.tekst.pole, pd = document.getElementById('podskazka'), $ = id => document.getElementById(id).getBoundingClientRect();
    const stroki = [...Object.values(D.uroki.uzly).map(u => u.slovo), T.podsk_start, T.podsk_zov, T.podsk_yadro,
      T.uspej.replace('{n}', 15).replace('{iz}', 15).replace('{ost}', 50), T.derzhis.replace('{ost}', 45), T.obmen_skoro.replace('{ost}', 3)];
    const verh = [['⏸', $('pz')], ['полоса сил', $('verh')], ['узел N', $('seriya')]];
    const S = N.S, hq = S.doma[1], [cx, cy] = N.vPx(hq.x, hq.y), [, ry] = N.vPx(hq.x, hq.y + 0.98), R = cy - ry, cifra = { left: cx - R * 0.7, right: cx + R * 0.7, top: cy - R * 0.75, bottom: cy + R }; // тело Ядра соперника (радиус Ядра 0,98 клетки)
    const sv = $('seriya'), zapisSer = document.getElementById('seriya').textContent; document.getElementById('seriya').textContent = 'узел 30'; const ser = document.getElementById('seriya'), rng = document.createRange(); rng.selectNodeContents(ser); const tSer = rng.getBoundingClientRect(); ser.textContent = zapisSer; const vp = $('verh'), naPolose = tSer.left < vp.right - 2 && tSer.bottom > vp.top + 2;
    const nakl = (a, q, z = 2) => a.left < q.right - z && q.left < a.right - z && a.top < q.bottom - z && q.top < a.bottom - z;
    const vyhod = [], old = pd.textContent, oldO = pd.style.opacity; pd.style.opacity = 1;
    for (const s of stroki) { pd.textContent = s; const a = pd.getBoundingClientRect(), lh = parseFloat(getComputedStyle(pd).lineHeight) || 20, pad = parseFloat(getComputedStyle(pd).paddingTop) + parseFloat(getComputedStyle(pd).paddingBottom);
      const nalez = verh.filter(([, q]) => nakl(a, q)).map(([k]) => k); if (nakl(a, cifra)) nalez.push('Ядро соперника');
      vyhod.push({ s, nalez, strok: Math.round((a.height - pad) / lh), kraj: a.left >= 8 && a.right <= innerWidth - 8 }); }
    pd.textContent = old; pd.style.opacity = oldO; return { vyhod, naPolose }; });
  await ctx.close(); return { r: r.vyhod, naPolose: r.naPolose, osh };
}
for (const [w, h] of [[375, 667], [390, 844], [430, 932]]) {
  const { r, osh, naPolose } = await mery(w, h, false);
  nado(!osh.length, `${w}×${h}: ошибок скрипта нет ${osh.join(' | ')}`); nado(!naPolose, `${w}×${h}: «узел 30» не ложится на полосу сил`);
  for (const x of r) nado(!x.nalez.length && x.strok <= 2 && x.kraj, `${w}×${h}: «${x.s}» — строк ${x.strok}${x.nalez.length ? ', налезает на: ' + x.nalez.join(', ') : ''}${x.kraj ? '' : ', вылезает за край'}`);
}
const { r: st, naPolose: stP } = await mery(375, 667, true), plohih = st.filter(x => x.nalez.length || x.strok > 2).length;
nado(stP, 'самопроверка: прежняя полоса сил под «узел 30» ловится');
nado(plohih > 0, `самопроверка: прежняя вёрстка (Неон 68) ловится — плохих строк ${plohih} из ${st.length}`);
console.log(`паспорт: заказано 3 экрана × ${st.length} строк, проверено ${3 * st.length}; провалов ${plokho.length}`);
await b.close(); if (plokho.length) { console.log('ПРОВАЛ: ' + plokho.length); process.exit(1); }
