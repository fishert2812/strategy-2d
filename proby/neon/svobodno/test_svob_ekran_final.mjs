// test_svob_ekran_final.mjs — конец похода пальцем: таблица жеста раздела 8 (07_pohod.md). node test_svob_ekran_final.mjs [адрес папки]
// Часы свои (c.chas), кадр зовёт сам тест (c.stop): ожиданий нет. Экраны 440×956 и 375×667.
const { chromium } = await import(process.env.PW || '/opt/node-tools/node_modules/playwright/index.mjs');
const U = (process.argv[2] || 'http://127.0.0.1:8974/neon/svobodno/').replace(/\/?$/, '/');
const b = await chromium.launch({ args: ['--no-sandbox'] }); let vsego = 0, upalo = 0;
const ok = (usl, chto, dop = '') => { vsego++; if (!usl) upalo++; console.log((usl ? 'ок  ' : 'НЕТ ') + chto + (usl ? '' : '  ' + dop)); };
const css = await (await fetch(U + 'ekran_final.css')).text(); ok(!/mix-blend-mode/.test(css), 'в css нет mix-blend-mode');
for (const [w, h] of [[440, 956], [375, 667]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), p = await c.newPage(), osh = [], E = `${w}×${h}: `;
  p.on('pageerror', e => osh.push(e.message)); p.on('console', m => { if (m.type() === 'error') osh.push(m.text()); });
  await p.route('**/__test_final.html', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>html,body{margin:0;height:100%;background:#04060c;overflow:hidden}</style><body></body>' }));
  await p.goto(U + '__test_final.html');
  await p.evaluate(async () => { const { sozdat } = await import('./ekran_final.js'), K = await (await fetch('./ekran_final.json')).json(); window.T = 100; window.sob = [];
    const F = window.F = sozdat({ K, chas: () => window.T, stop: true, zalp: (n, v) => sob.push(['zalp', n, v.join('')]), konec: (k, g) => sob.push(['konec', k, g || null]), drozh: () => sob.push(['drozh']), zvuk: k => sob.push(['zvuk', k]), ton: f => sob.push(['ton', f]), pole: () => ({ doma: [{ x: .5, y: .84, r: .06, vlad: 1 }, { x: .5, y: .16, r: .06, vlad: 2 }] }) });
    window.K = K; window.shag = s => { for (let n = Math.max(1, Math.round(s * 20)), i = 0; i < n; i++) { T += s / n; F.kadr(); } };
    window.pe = (tip, x, y) => F.kor.dispatchEvent(new PointerEvent(tip, { pointerId: 7, clientX: x, clientY: y, bubbles: true, isPrimary: true, pointerType: 'touch' }));
    window.vedi = (x0, y0, x1, y1, n = 10) => { pe('pointerdown', x0, y0); for (let i = 1; i <= n; i++) { pe('pointermove', x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); shag(.03); } pe('pointerup', x1, y1); shag(.03); };
    window.nachat = (v, ot) => { sob.length = 0; F.zakryt(); const r = F.pokazat({ vypushcheno: v, vzyatye: [], sled: 81, ot: ot || null }); shag(.1); return r; }; window.zalpov = () => sob.filter(q => q[0] === 'zalp'); });
  const e = (f, a) => p.evaluate(f, a), G = await e(() => (nachat(0), F.geom())), d = G.r + G.L * .5, yN = G.y + d; // середина нижней ветви
  ok(Math.abs(G.r - (w === 440 ? 88 : 70)) < .01 && Math.abs(G.L - (w === 440 ? 200 : 170)) < .01 && Math.abs(G.y - h * .6) < .01, E + 'тело и ветви по таблице размеров', JSON.stringify(G));
  ok(G.ryadom === (w === 440 ? 24 : 20) && await e(() => K.zhest.sdvig === 8 && K.zhest.s_tela === 40), E + 'пороги: сдвиг 8, рядом ' + (w === 440 ? 24 : 20) + ', с тела 40');
  ok(await e(() => F.mesta().length === 158 && F.sost().vypushcheno.join('') === '00000'), E + '158 дальних полей, пять ветвей на месте');
  ok(await e(() => F.kor.textContent.trim() === '' && !F.kor.querySelector('input,button,a')), E + 'слов и кнопок на экране нет');
  // сдвиг меньше 8 точек прямо на ветви: вздрагивание, залпа нет
  let r = await e(([x, y]) => { const v0 = F.sost().vzdrog; vedi(x - 3, y, x + 3, y, 3); const s = F.sost(); return { z: zalpov().length, tr: s.tronuto.join(''), vz: s.vzdrog > v0, dr: sob.some(q => q[0] === 'drozh') }; }, [G.x, yN]);
  ok(!r.z && r.tr === '00000' && r.vz && r.dr, E + 'сдвиг 6 точек: клетка вздрогнула, залпа нет', JSON.stringify(r));
  // свайп далеко от ветвей (над телом): вздрагивание без залпа
  r = await e(([x, y]) => { nachat(0); const v0 = F.sost().vzdrog; vedi(x - 80, y, x + 80, y); return { z: zalpov().length, vz: F.sost().vzdrog > v0 }; }, [G.x, G.y - G.r - 60]);
  ok(!r.z && r.vz, E + 'свайп мимо ветвей: вздрогнула, залпа нет', JSON.stringify(r));
  // с тела ближе 40: ничего не ушло
  r = await e(([x, y]) => { nachat(0); vedi(x, y, x, y + 34); return { z: zalpov().length, v: F.sost().vypushcheno.join('') }; }, [G.x, G.y]);
  ok(!r.z && r.v === '00000', E + 'с тела на 34 точки: залпа нет', JSON.stringify(r));
  // поперёк одной нижней ветви: ушла ровно она
  r = await e(([x, y]) => { nachat(0); vedi(x - 34, y, x + 34, y); const s = F.sost(); return { z: zalpov(), v: s.vypushcheno.join(''), iskr: s.iskr, ton: sob.filter(q => q[0] === 'ton').length, vse: s.zalp && s.zalp.vse }; }, [G.x, yN]);
  ok(r.z.length === 1 && r.z[0][1] === 1 && r.v === '00100' && r.iskr > 0 && r.ton === 1 && !r.vse, E + 'свайп поперёк нижней ветви: ушла одна, искры есть', JSON.stringify(r));
  // запрет касаний до 3-й секунды после залпа
  r = await e(([x, y]) => { shag(1.5); const b1 = F.sost().beret; vedi(x, y, x, y + 80); const z1 = zalpov().length; shag(1.6); const b2 = F.sost().beret; return { b1, z1, b2 }; }, [G.x, G.y]);
  ok(!r.b1 && r.z1 === 1 && r.b2, E + 'до 3-й секунды после залпа касания не берутся, потом берутся', JSON.stringify(r));
  // с тела дальше 40: уходят все оставшиеся
  r = await e(([x, y]) => { vedi(x, y, x, y + 60); const s = F.sost(); return { z: zalpov(), v: s.vypushcheno.join(''), vse: s.zalp && s.zalp.vse, zov: s.zov, konec: s.konec }; }, [G.x, G.y]);
  ok(r.z.length === 2 && r.z[1][1] === 4 && r.v === '11111' && r.vse && r.zov > 0 && r.konec === '', E + 'с тела на 60 точек: ушли все четыре оставшиеся, зовущая точка назначена', JSON.stringify(r));
  // касание раньше времени не кончает; после — konec('kasanie') с точкой на экране, поле боя нарисовано
  r = await e(([x, y]) => { shag(1); pe('pointerdown', x, y); pe('pointerup', x, y); const rano = F.sost().konec; shag(Math.max(K.s.kasanie, F.sost().zov) - 1 + .2); pe('pointerdown', x, y); pe('pointerup', x, y); shag(K.s.konec + .1); const k = sob.filter(q => q[0] === 'konec'), s1 = F.sost().konec; shag(K.s.taet + .2);
    const cv = F.kor.querySelector('canvas.fnsv') || [...F.kor.querySelectorAll('canvas')].pop(), g = cv.getContext('2d'), D = cv.width / innerWidth, px = (fx, fy) => [...g.getImageData(Math.round(fx * innerWidth * D), Math.round(fy * innerHeight * D), 1, 1).data];
    return { rano, k, s1, s2: F.sost().konec, ya: px(.5, .84 + .06 * innerWidth / innerHeight * .9), on: px(.5, .16 - .06 * innerWidth / innerHeight * .9), fon: px(.08, .5), otkryt: F.otkryt() }; }, [w / 2, h * .4]);
  const kk = r.k[0] || [];
  ok(r.rano === '' && r.k.length === 1 && kk[1] === 'kasanie' && kk[2] && kk[2].x > 0 && kk[2].x < w && kk[2].y > 0 && kk[2].y < h, E + 'касание после зовущей точки даёт konec("kasanie") один раз, с местом на экране', JSON.stringify(r));
  ok(r.s1 === 'taet' && r.s2 === 'stoit' && r.otkryt, E + 'вспышка тает и экран стоит, пока хозяин не снимет', JSON.stringify([r.s1, r.s2]));
  ok(r.ya[2] > r.ya[0] + 40 && r.on[0] > r.on[2] + 40 && r.fon[0] + r.fon[1] + r.fon[2] < 60, E + 'после вспышки не чернота: видны моё Ядро и чужое на тёмном поле', JSON.stringify([r.ya, r.on, r.fon]));
  // выход сам через 8 с
  r = await e(([x, y]) => { nachat(0); vedi(x, y, x, y + 60); shag(K.s.kasanie + K.s.sam - .3); const a = sob.filter(q => q[0] === 'konec').length; shag(.3 + K.s.konec + .3); return { a, k: sob.filter(q => q[0] === 'konec'), otkryt: F.otkryt() }; }, [G.x, G.y]);
  ok(r.a === 0 && r.k.length === 1 && r.k[0][1] === 'sam', E + 'без касания через 8 с выход сам', JSON.stringify(r));
  // две ветви уже выпущены
  r = await e(([x, y]) => { const pk = nachat(2), s0 = F.sost(); vedi(x, y, x, y + 60); const s = F.sost(); return { pk, v0: s0.vypushcheno.join(''), vid: s0.vidno.join(''), z: zalpov(), v: s.vypushcheno.join(''), vse: s.zalp && s.zalp.vse, pusto: nachat(5) }; }, [G.x, G.y]);
  ok(r.pk && r.v0 === '11000' && r.vid === '11000' && r.z.length === 1 && r.z[0][1] === 3 && r.v === '11111' && r.vse, E + 'две ветви выпущены заранее: их поля видны, с тела уходят три оставшиеся', JSON.stringify(r));
  ok(r.pusto === false, E + 'все пять выпущены: экран не открывается');
  // подсказка после 4 с покоя будит кадр, слов нет
  r = await e(() => { nachat(0); shag(K.s.podskazka + .5); return { t: F.kor.textContent.trim(), v: F.sost().vypushcheno.join('') }; });
  ok(r.t === '' && r.v === '00000', E + 'подсказка после 4 с покоя: слов нет, ничего не ушло', JSON.stringify(r));
  ok(!osh.length, E + 'ошибок страницы нет', osh.join(' | ').slice(0, 300));
  await c.close();
}
await b.close(); console.log(`${upalo ? 'КРАСНЫЙ' : 'ЗЕЛЁНЫЙ'}: ${vsego - upalo}/${vsego}`); process.exit(upalo ? 1 : 0);
