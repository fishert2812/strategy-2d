// test_slova: захват без слов (галочка bezslov). Над планетой при захвате и сшибке не всплывают «Твоя!», «Отняли!», «Смяли!»,
// «Тебя смяли!», «Вничью!», «Разбежались!»: о захвате говорят вспышка, кольцо и звук. Окно iPhone 390×844, узел 4, робот тянет
// пальцем 25 секунд и сам берёт планеты. Самопроверка: с выключенной галочкой слова всплывают, и тест обязан это увидеть.
// Запуск: node proby/neon/test_slova.mjs <адрес /neon/>; PW — путь к playwright.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = (process.argv[2] || 'http://127.0.0.1:8765/neon/') + '?skorost=2&seed=5';
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const SLOVA = /^(Твоя!|Отняли!|Смяли!.*|Тебя смяли!|Вничью!|Разбежались!)$/;
async function partiya(bezslov) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  await p.addInitScript(v => { if (sessionStorage.getItem('pr')) return; sessionStorage.setItem('pr', 1);
    localStorage.setItem('neon_lestnica', JSON.stringify({ stupen: 4, podryad: 0, shchit: false, rekord: 4 })); localStorage.setItem('neon_opyty', JSON.stringify({ bezslov: v ? 'vkl' : 'vykl' })); }, bezslov);
  await p.goto(URL0); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(300);
  await p.evaluate(() => { window.__slova = []; new MutationObserver(m => { for (const r of m) for (const u of r.addedNodes) if (u.classList && u.classList.contains('vsplyv')) window.__slova.push(u.textContent); }).observe(document.getElementById('metki'), { childList: true }); });
  const t0 = Date.now(); let moih = 0;
  while (Date.now() - t0 < 25000) {
    const r = await p.evaluate(() => { const { S, vPx } = window.__neon; if (S.itog) return null; const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 3); if (!moi.length) return {};
      const c = S.doma.filter(d => d.vlad !== 1).map(c => ({ c, s: c.n + Math.min(...moi.map(m => Math.hypot(m.x - c.x, m.y - c.y))) * 3 })).sort((a, q) => a.s - q.s)[0]; if (!c) return null;
      const iz = moi.sort((a, q) => q.n - a.n)[0]; return { a: vPx(iz.x, iz.y), b: vPx(c.c.x, c.c.y) }; });
    if (!r) break; if (r.a) { await p.mouse.move(...r.a); await p.mouse.down(); await p.mouse.move(...r.b, { steps: 5 }); await p.mouse.up(); }
    await p.waitForTimeout(400);
  }
  moih = await p.evaluate(() => window.__otlov.spisok().filter(e => /^захват .* цвет 1/.test(e[1] + ' ' + e[2])).length);
  const slova = await p.evaluate(() => window.__slova), vkl = await p.evaluate(() => !!window.__neon.vkl.bezslov); await ctx.close();
  return { slova, plohie: slova.filter(s => SLOVA.test(s)), moih, vkl, osh };
}
const a = await partiya(true);
nado(a.vkl, 'галочка «Захват без слов» включена по умолчанию в этой партии');
nado(a.moih >= 3, `робот сам взял планеты (захватов в журнале ${a.moih})`);
nado(!a.plohie.length, `при захвате и сшибке слов нет (всплыло ${a.slova.length}: ${a.slova.join(' | ') || '—'})`);
nado(!a.osh.length, 'ошибок скрипта нет ' + a.osh.join(' | '));
const s = await partiya(false);
nado(s.plohie.length > 0, `самопроверка: с выключенной галочкой слова всплывают (${s.plohie.length}: ${s.plohie.slice(0, 4).join(' | ')})`);
console.log(`паспорт: заказано 2 партии по 25 с на узле 4 (галочка вкл и выкл), сыграно 2; захватов робота ${a.moih}, всплыло слов ${a.slova.length}, из них при захвате ${a.plohie.length}; в самопроверке ${s.plohie.length}; провалов ${plokho.length}`);
// test_plashka_vdvoem (проверка по блокам 05.12, блок 5): плашка вдвоём (#onl) — «Друг вылетел», «Друг не вернулся» и все строки «Вдвоём» —
// целиком в экране iPhone 390 и 375 точек, не обрезана по краям. Самопроверка: та же плашка в одну строку (nowrap) с длинной строкой вылезает.
for (const w of [390, 375]) { const p = await (await b.newContext({ viewport: { width: w, height: 760 } })).newPage(); await p.goto(URL0); await p.waitForFunction(() => window.__neon, null, { timeout: 20000 });
  const r = await p.evaluate(() => { const T = window.__neon.D.tekst.vdvoem, e = document.getElementById('onl'), plohie = [];
    const mera = t => { e.textContent = t; e.classList.add('on'); const q = e.getBoundingClientRect(); return q.left >= 0 && q.right <= innerWidth; };
    for (const k in T) if (k !== '_' && typeof T[k] === 'string' && T[k].length < 120 && !mera(T[k])) plohie.push(k);
    document.body.classList.add('onl'); mera(T.vyletel); if (getComputedStyle(document.getElementById('pole')).filter === 'none') plohie.push('поле не замерло под плашкой'); document.body.classList.remove('onl'); // друга нет — поле размыто, плашка по центру
    e.innerHTML = `<p>${T.ne_vernulsya}</p><button class="gl" data-m="d_pobeda">${T.zabrat}</button>`; e.classList.add('on', 'knopka'); { const q = e.querySelector('button').getBoundingClientRect(); if (q.height < 44 || q.right > innerWidth || getComputedStyle(e).pointerEvents === 'none') plohie.push('кнопка «Забрать победу» на плашке мельче 44 точек или не нажимается'); } e.classList.remove('knopka');
    e.style.whiteSpace = 'nowrap'; e.style.maxWidth = 'none'; const lomano = !mera('⏸ Друг вылетел — пауза. Он вернётся по той же ссылке'); e.style.whiteSpace = e.style.maxWidth = ''; e.classList.remove('on'); return { plohie, lomano, n: Object.keys(T).length }; });
  nado(!r.plohie.length, `${w} точек: плашка вдвоём в экране (строк ${r.n}${r.plohie.length ? ', вылезают: ' + r.plohie.join(', ') : ''})`);
  nado(r.lomano, `${w} точек: самопроверка — плашка в одну строку с длинной строкой вылезает за край`); await p.context().close(); }
await b.close(); if (plokho.length) { console.log('ПРОВАЛ: ' + plokho.length); process.exit(1); }
