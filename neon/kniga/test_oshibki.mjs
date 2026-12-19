// test_oshibki: ошибки на экране из раздела 5 техдокументации (design/neon_asd/tehdok.md, задания З-Э…). Один случай — одна ошибка.
// У каждого случая самопроверка: тот же замер на состоянии, где ошибки быть не может (или на старом поведении), обязан дать другое.
// Запуск: node proby/neon/test_oshibki.mjs <адрес /neon/>; PW — путь к playwright, CHROME — свой браузер.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/';
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
let zamerov = 0; const plokho = [], nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
async function igra(zapis, okno = { width: 390, height: 844 }) { const c = await b.newContext({ viewport: okno, hasTouch: true, isMobile: true, locale: 'ru-RU' }), p = await c.newPage(); p.err = []; p.on('pageerror', e => p.err.push(e.message));
  await p.addInitScript(z => { if (sessionStorage.getItem('t')) return; sessionStorage.setItem('t', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zapis);
  await p.goto(URL0 + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 }); await p.waitForTimeout(600); p.zakryt = () => c.close(); return p; }
const knopki = p => p.evaluate(() => [...document.querySelectorAll('#menu button')].filter(e => e.getBoundingClientRect().width > 0).map(e => ({ m: e.dataset.m, t: e.textContent.trim() })));
const blok = (bl, ur, boss = 0, dop = {}) => ({ blok: bl, uroven: ur, proigr: 0, vBloke: 0, boss, ...dop });
const D0 = await (await fetch(URL0 + 'neon.json')).json();
const vse75 = () => { const z = {}; for (let q = 1; q <= 15; q++) for (let u = 1; u <= 5; u++) z[q + '.' + u] = 2; for (let s = 1; s <= 5; s++) z['с' + s] = 2; return z; };
console.log('Находки игроков 11.12, пачка F2 (карта): касание стража издали, вся ветвь в кадре, кружки шторки звезды');
{ const zvDo = (bl, u, bez) => { const z = {}; for (let i = 1; i <= 15; i++) for (let j = 0; j < 5; j++) if (i < bl || (i === bl && j < u)) z[i + '.' + (j + 1)] = 2; for (let q = 1; q <= 5; q++) if (bl > q * 3 && q !== bez) z['с' + q] = 2; return z; }, KM = D0.sozv.kamera;
  const vetvVOkne = (p, q) => p.evaluate(([q, m0]) => { const a = window.__neon.sozv, zs = [...a.M.zv, ...a.M.str].filter(z => z.sek === q), e = zs.map(z => a.ekran(z.x, z.y)), st = a.M.str.find(z => z.sek === q), es = a.ekran(st.x, st.y), k = a.kam(), mid = zs.filter(z => z.blok).reduce((b, z) => Math.abs(z.t - 0.5) < Math.abs(b.t - 0.5) ? z : b), K = a.V.W / a.M.shir * m0; /* самопроверка: прежний кадр — середина ветви на масштабе start */ return { m: k.masht, zaz: Math.round(Math.min(...e.map(t => Math.min(t.x, a.V.W - t.x, t.y, a.V.Hv - t.y)))), straz: { x: Math.round(es.x), y: Math.round(es.y) }, W: a.V.W, Hv: a.V.Hv, star: Math.round(Math.min(...zs.map(z => { const x = a.V.W / 2 + (z.x - mid.x) * K, y = a.V.Hv / 2 + (z.y - mid.y) * K; return Math.min(x, a.V.W - x, y, a.V.Hv - y); }))) }; }, [q, KM.start]);
  const tapKl = async (p, kl) => { const g = await p.evaluate(kl => { const a = window.__neon.sozv, r = document.querySelector('.kv.sozv canvas').getBoundingClientRect(), s = a.M.po(kl), t = a.ekran(s.x, s.y); return { x: r.left + t.x, y: r.top + t.y }; }, kl); await p.touchscreen.tap(g.x, g.y); };
  let p = await igra({ neon_blok: blok(7, 2), neon_zv_urovni: zvDo(7, 2), neon_prolet: 1 }, { width: 393, height: 852 }); await p.waitForTimeout(600);
  await p.evaluate(() => window.__neon.sozv.kSeti(false)); await p.waitForTimeout(400); await tapKl(p, 'с2'); await p.waitForTimeout(KM.dvojnoe_okno + KM.perelet_ms + 900); let v = await vetvVOkne(p, 2);
  nado(v.m >= KM.sektor && v.m <= KM.start && v.zaz >= 0 && v.straz.x >= 0 && v.straz.x <= v.W && v.straz.y >= 0 && v.straz.y <= v.Hv, `F2-1: «Вся сеть», касание пройденного стража Пояса — страж в окне (${v.straz.x}, ${v.straz.y}), ветвь целиком (запас ${v.zaz} pt), масштаб ${v.m.toFixed(2)}`);
  nado(v.star < 0, `[самопроверка] прежний кадр (середина ветви, масштаб ${KM.start}) режет ветвь Пояса краем: запас ${v.star} pt — замер краснеет`);
  await p.evaluate(() => window.__neon.sozv.kSeti(false)); await p.waitForTimeout(400); await p.evaluate(() => window.__neon.sozv.kSektoru(1)); await p.waitForTimeout(KM.perelet_ms + 900); v = await vetvVOkne(p, 1);
  nado(v.m >= KM.sektor && v.zaz >= KM.vetv_pole - 2, `F2-2: перелёт к ветви Окраины — все её звёзды и страж в окне не ближе ${KM.vetv_pole} pt к краю (вышло ${v.zaz}), масштаб ${v.m.toFixed(2)}`); nado(v.star < 0, `[самопроверка] прежний кадр режет Окраину: запас ${v.star} pt`);
  await p.evaluate(() => window.__neon.sozv.kUzlu('7.1', false)); await p.waitForTimeout(400); await tapKl(p, '7.1'); await p.waitForSelector('#menu .shtorka .ur5', { timeout: 8000 }); await p.waitForTimeout(400);
  const t = await p.evaluate(() => [...document.querySelectorAll('#menu .shtorka .ur5 i')].map(e => (e.classList.contains('da') ? 'да' : '') + (e.classList.contains('tut') ? 'тут' : '')));
  nado(t.length === 5 && t.filter(x => x.includes('да')).length === 2 && t[0].includes('тут') && !t[2].includes('да'), `F2-3: шторка пройденной 7.1 (пройдены 7.1 и 7.2) — залиты 2 кружка из 5, кольцо на первом: ${t.join(',')}`); nado(!p.err.length, 'ошибок скрипта нет ' + p.err.join(' | ')); await p.zakryt();
  p = await igra({ neon_blok: blok(10, 0, 3), neon_zv_urovni: zvDo(10, 0, 3), neon_prolet: 1 }, { width: 393, height: 852 }); await p.waitForTimeout(600); v = await vetvVOkne(p, 3);
  nado(v.zaz >= KM.vetv_pole - 2 && v.straz.x > 0 && v.straz.x < v.W, `F2-2: дом у стража Течений — пройденные звёзды сектора и страж в окне (запас ${v.zaz} pt, страж ${v.straz.x}, ${v.straz.y}), масштаб ${v.m.toFixed(2)}`); nado(!p.err.length, 'ошибок скрипта нет ' + p.err.join(' | ')); await p.zakryt(); }

console.log('З-Э4: поход пройден — «Играть» не пускает старую партию «узел 1»');
{ const p = await igra({ neon_blok: blok(16, 0), neon_final: 1, neon_zv_urovni: vse75() }), k = await knopki(p);
  nado(k.some(q => q.m === 'lyubaya' && q.t === 'Выбрать звезду'), 'после похода главная кнопка — «Выбрать звезду»: ' + JSON.stringify(k.filter(q => q.m === 'lyubaya' || q.m === 'dalshe')));
  nado(!k.some(q => q.m === 'dalshe'), 'кнопки «Играть» (dalshe) после похода нет');
  await p.click('#menu [data-m="lyubaya"]'); await p.waitForTimeout(500);
  nado(await p.evaluate(() => !!document.querySelector('#doroga.obzor') && !!document.querySelector('#menu.on')), 'касание открывает Всю сеть, партия не началась');
  nado(!p.err.length, 'ошибок скрипта нет ' + p.err.join(' | ')); await p.zakryt();
  const s = await igra({ neon_blok: blok(15, 4), neon_zv_urovni: vse75() }), ks = await knopki(s); // самопроверка: поход не пройден — кнопка прежняя, замер обязан это видеть
  nado(ks.some(q => q.m === 'dalshe') && !ks.some(q => q.m === 'lyubaya'), 'самопроверка: до конца похода замер видит «Играть», а не «Выбрать звезду»'); await s.zakryt(); }

console.log('З-Э5: у стража шапка называет его сектор, а не следующий');
{ const p = await igra({ neon_blok: blok(4, 0, 1) }), z = await p.evaluate(() => { const a = window.__neon.sozv, d = document.querySelector('#doroga'), k = a.V.W / a.M.shir, y = (d.scrollTop + (d.clientHeight / 2 - a.V.dy) / a.V.masht) / k; let b = null, bd = 1e9; for (const s of a.M.zv) { const dd = Math.abs(s.y - y); if (dd < bd) { bd = dd; b = s; } } return { sek: a.sekVid(), staryj: b.sek, tx: (document.querySelector('#menu .sektek') || document.querySelector('#menu .strokaBl b') || {}).innerText || '' }; }); // с рамкой (К8б) шапки сектора нет: сектор называет строка блока «Страж Окраины»
  nado(z.sek === 1, 'у стража Окраины открыт сектор 1 (вышло ' + z.sek + ')'); nado(/^(ОКРАИНА|Страж Окраины)$/i.test(z.tx.trim()), 'сектор у стража назван: «' + z.tx.trim() + '», без «Пояс · закрыт»');
  await p.zakryt(); const pl = await igra({ neon_blok: blok(4, 0, 1), neon_opyty: { kamera: 'vykl' } }), st = await pl.evaluate(() => { const a = window.__neon.sozv, d = document.querySelector('#doroga'), k = a.V.W / a.M.shir, y = (d.scrollTop + (d.clientHeight / 2 - a.V.dy) / a.V.masht) / k; let b = null, bd = 1e9; for (const s of a.M.zv) { const dd = Math.abs(s.y - y); if (dd < bd) { bd = dd; b = s; } } return b.sek; }); // прежний счёт жил на ленте: самопроверка идёт с выключенной камерой
  nado(st === 2, 'самопроверка: на прежней ленте счёт только по звёздам давал сектор 2 (вышло ' + st + ')'); await pl.zakryt(); }

console.log('З-Э11: у каждого стража кнопка «В бой»');
{ for (const [bl, bs] of [[4, 1], [16, 5]]) { const p = await igra({ neon_blok: blok(bl, 0, bs), neon_zv_urovni: bs === 5 ? vse75() : {} }), k = await knopki(p); nado(k.some(q => q.m === 'dalshe' && q.t === 'В бой'), `страж ${bs}: кнопка «В бой» (${JSON.stringify(k.filter(q => q.m === 'dalshe'))})`); await p.zakryt(); }
  const s = await igra({ neon_blok: blok(2, 1) }), ks = await knopki(s); nado(ks.some(q => q.m === 'dalshe' && q.t === 'Играть'), 'самопроверка: у обычного уровня замер видит «Играть»'); await s.zakryt(); }

const pobeda = async (p, zv, ms = 3000) => { await p.click('#menu [data-m="dalshe"]'); await p.waitForTimeout(1000); await p.evaluate(z => window.__neon.konec(1, z), zv); await p.waitForTimeout(ms); };
const kasKl = async (p, kl) => { const q = await p.evaluate(k => { const r = document.querySelector('.kv.sozv canvas').getBoundingClientRect(), t = window.__neon.sozv.tochka(k); return t && { x: r.left + t.x, y: r.top + t.y }; }, kl); if (q) { await p.mouse.click(q.x, q.y); await p.waitForTimeout(700); } return !!q; };
const tekst = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText : ''; }, sel);
const SE = { width: 375, height: 667 };

console.log('З-Э13: на заставке и в паузе нет слова «Узел»');
{ const p = await igra({ neon_blok: blok(4, 0, 1) }); await p.click('#menu [data-m="dalshe"]'); await p.waitForSelector('#sop.on'); const t = await tekst(p, '#sop');
  nado(!/узел/i.test(t) && /Окраина/i.test(t) && /Страж/i.test(t), 'заставка стража: «Окраина», «Страж», слова «Узел» нет: ' + t.replace(/\s+/g, ' ').slice(0, 60)); await p.zakryt();
  const r = await igra({ neon_blok: blok(1, 2), neon_zv_urovni: { '1.1': 3, '1.2': 1 } }, SE); await kasKl(r, '1.2'); await r.click('#menu [data-m="perez"]'); await r.waitForSelector('#sop.on'); await r.waitForTimeout(900); const t2 = await tekst(r, '#sop');
  nado(/Блок 1 · уровень 2/i.test(t2) && !/узел/i.test(t2), 'заставка переигровки: «Блок 1 · уровень 2»: ' + t2.replace(/\s+/g, ' ').slice(0, 50));
  console.log('З-Э9: «Коснись, чтобы начать» не под своим Ядром (375×667)');
  const z = await r.evaluate(() => { const k = document.querySelector('#sop .kas').getBoundingClientRect(), y = document.querySelector('#sop .yakol.ty'), q = y && getComputedStyle(y).display !== 'none' && getComputedStyle(y).visibility !== 'hidden' && +getComputedStyle(y).opacity > 0.05 ? y.getBoundingClientRect() : null; const m = y && y.querySelector('small'), mr = q && m ? m.getBoundingClientRect() : null; if (mr && !(mr.bottom <= k.top || mr.top >= k.bottom)) return { per: true, kh: Math.round(k.height) }; return { krug: !!q, per: !!q && !(q.bottom <= k.top || q.top >= k.bottom || q.right <= k.left || q.left >= k.right), kh: Math.round(k.height) }; });
  nado(!z.per && z.krug && z.kh >= 44, 'круг своего Ядра на месте, надпись не лежит ни на нём, ни на его подписи, кнопка ' + z.kh + ' pt'); await r.zakryt();
  const s = await igra({ neon_blok: blok(4, 0, 1), neon_opyty: { sozv: 'vykl' } }); await s.click('#menu [data-m="dalshe"]'); await s.waitForSelector('#sop.on'); const t3 = await tekst(s, '#sop'); nado(/узел/i.test(t3), 'самопроверка: без карты из звёзд заставка по-старому зовёт «Узел» — замер это видит'); await s.zakryt(); }

console.log('З-Э12 и З-Э15: шторка звезды — заголовок в одну строку, «Ещё раз» без «за ★» при ★★★, строка про третью ★');
{ const p = await igra({ neon_blok: blok(1, 2), neon_zv_urovni: { '1.1': 3, '1.2': 2 } }, SE); await kasKl(p, '1.1');
  const a = await p.evaluate(() => { const h = document.querySelector('#menu .shtorka h1'), b = document.querySelector('#menu [data-m="perez"]'); return { h: h.innerText.trim(), mesto: (document.querySelector('#menu .shtorka .strokaBl b') || {}).textContent, strok: Math.round(h.getBoundingClientRect().height / (parseFloat(getComputedStyle(h).fontSize) * 1.25)), b: b.innerText.trim(), za3: !!document.querySelector('#menu .za3') }; });
  nado(a.h && !/Блок/.test(a.h) && a.mesto === 'Блок 1 · уровень 1 из 5' && a.strok === 1, `заголовок «${a.h}» в ${a.strok} строку, место строкой «${a.mesto}» (Неон 154)`); nado(a.b === 'Ещё раз' && !a.za3, '★★★: кнопка «Ещё раз», строки про третью ★ нет (' + a.b + ')');
  await p.click('#menu .shtorka .vtor[data-m="dom"]'); await p.waitForTimeout(400); await kasKl(p, '1.2'); const c = await p.evaluate(() => ({ b: document.querySelector('#menu [data-m="perez"]').innerText.trim(), za3: (document.querySelector('#menu .za3') || {}).innerText || '' }));
  nado(c.b === 'Ещё раз за ★' && /без потерь/.test(c.za3) && /\d+ с/.test(c.za3), 'самопроверка и З-Э15: ★★☆ — «Ещё раз за ★» и «' + c.za3 + '»'); await p.zakryt(); }

console.log('З-Э7: строка стража без шестиугольника, один заголовок (с рамкой К8а — «Страж Течений»)');
{ const p = await igra({ neon_blok: blok(10, 0, 3), neon_zv_urovni: { 'с1': 2, 'с2': 3 } }), a = await p.evaluate(() => ({ nom: !!document.querySelector('#menu .kn2.straz .nom'), t: document.querySelector('#menu .kn2.straz').innerText.trim() }));
  nado(!a.nom && /^Страж Течений$/.test(a.t), 'внизу «' + a.t.replace(/\s+/g, ' ') + '»: имя сектора из шапки не повторено, шестиугольника нет'); await p.zakryt();
  const s = await igra({ neon_blok: blok(10, 0, 3), neon_opyty: { sozv: 'vykl' } }), b = await s.evaluate(() => !!document.querySelector('#menu .kn2.straz .nom')); nado(b, 'самопроверка: на прежней карте шестиугольник есть — замер его видит'); await s.zakryt(); }

console.log('З-Э6, З-Э14, З-Э15, З-Э8: итог победы');
{ const p = await igra({ neon_blok: blok(1, 4), neon_zv_urovni: { '1.1': 3, '1.2': 3, '1.3': 3, '1.4': 3 } }); await pobeda(p, 1, 3500); // 3+3+3+3+1 = 13 из 15: средняя 2,6 — больших звёзд 2, хотя за сам уровень 1 ★
  const a = await p.evaluate(() => { const A = window.__neon.sozv, d = document.querySelector('#doroga').getBoundingClientRect(), z = document.querySelector('.pob2 .zv3').getBoundingClientRect(); return { da: document.querySelectorAll('.pob2 .zv3 i.da').length, tx: document.querySelector('.pob2').innerText, niz: Math.max(...A.M.zv.filter(s => s.blok === 1).map(s => d.top + A.gde(s.k).y)), verh: z.top, okno: d.bottom }; });
  nado(a.da === 2 && /В блоке 13 из 15 ★/.test(a.tx) && !/\d,\d/.test(a.tx), `итог блока: больших звёзд ${a.da} (целая часть средней 2,6), а не 1 как за уровень; строка без дроби «В блоке 13 из 15 ★»: «${a.tx}»`); nado(a.niz <= a.verh && a.okno <= a.verh, `созвездие выше больших звёзд итога: нижняя звезда ${Math.round(a.niz)}, край окна карты ${Math.round(a.okno)}, звёзды итога с ${Math.round(a.verh)}`);
  nado(!/☆/.test(a.tx), 'строки условий «☆ …» на итоге нет'); const lt = await p.evaluate(() => { const l = document.querySelector('.zvlet'); return l ? parseFloat(l.style.top) : -1; }); nado(lt >= a.verh, `«+N ★» взлетает от больших звёзд итога (${Math.round(lt)}), а не поверх созвездия (звёзды итога с ${Math.round(a.verh)})`); await p.zakryt(); }
console.log('Итог победы: «+N ★» в начале полёта читается поверх большой звезды');
for (const okno of [{ width: 390, height: 844 }, { width: 375, height: 667 }]) { const p = await igra({ neon_blok: blok(1, 0) }, okno); await pobeda(p, 3, 300); await p.waitForSelector('.zvlet', { timeout: 15000 });
  await p.evaluate(() => { const a = document.querySelector('.zvlet').getAnimations()[0]; a.pause(); a.currentTime = 1600 + 750 * 0.15; }); await p.waitForTimeout(1800); /* полёт замер на 15 %: надпись в полную силу стоит на средней звезде; большие звёзды к этому мигу уже зажглись */
  const a = await p.evaluate(() => { const e = document.querySelector('.zvlet'), cs = getComputedStyle(e), r = e.getBoundingClientRect(), sl = [...document.querySelectorAll('.pob2 .zv3 .slot')].map(q => q.getBoundingClientRect()), rgb = t => (t.match(/[\d.]+/g) || []).map(Number), lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }, kontr = (x, y) => (Math.max(lum(x), lum(y)) + 0.05) / (Math.min(lum(x), lum(y)) + 0.05), cv = rgb(cs.color), fon = rgb(cs.backgroundColor);
    const per = q => Math.max(0, Math.min(r.right, q.right) - Math.max(r.left, q.left)) * (Math.min(r.bottom, q.bottom) > Math.max(r.top, q.top) ? 1 : 0); return { op: +cs.opacity, alfa: fon.length > 3 ? fon[3] : fon.length === 3 ? 1 : 0, kontr: kontr(cv, fon), bez: kontr(cv, cv), zi: +cs.zIndex || 0, r: { x: r.left, y: r.top, w: r.width, h: r.height }, verh: Math.min(...sl.map(q => q.top)), niz: Math.max(...sl.map(q => q.bottom)), sred: per(sl[1]), bok: Math.max(per(sl[0]), per(sl[2])), W: innerWidth }; });
  const im = `${okno.width}×${okno.height}`;
  nado(a.op > 0.95 && a.alfa >= 0.85 && a.kontr >= 4.5 && a.zi >= 1, `${im}: «+N ★» стоит на средней звезде (перекрытие ${a.sred.toFixed(0)} pt) на плотной тёмной подложке: плотность ${a.alfa.toFixed(2)} (нужно ≥ 0,85), контраст букв с подложкой ${a.kontr.toFixed(1)} (нужно ≥ 4,5), слой ${a.zi} — поверх звёзд`);
  nado(a.bez < 4.5, `[самопроверка] ${im}: без подложки золотые буквы лежали бы на золотой звезде — контраст ${a.bez.toFixed(1)}, замер дал бы красное`);
  nado(a.r.y >= a.verh - 0.5 && a.r.y + a.r.h <= a.niz + 0.5 && a.bok <= 2 && a.r.x >= 0 && a.r.x + a.r.w <= a.W, `${im}: надпись не выше верха больших звёзд и не ниже их низа (${a.r.y.toFixed(0)}…${(a.r.y + a.r.h).toFixed(0)} при звёздах ${a.verh.toFixed(0)}…${a.niz.toFixed(0)}), на боковые звёзды заходит на ${a.bok.toFixed(1)} pt (нужно ≤ 2)`);
  if (okno.width === 390) { const dolya = async () => { const b64 = (await p.screenshot({ clip: { x: a.r.x, y: a.r.y, width: a.r.w, height: a.r.h } })).toString('base64'); return p.evaluate(async b64 => { const bm = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob()), c = document.createElement('canvas'); c.width = bm.width; c.height = bm.height; const g = c.getContext('2d'); g.drawImage(bm, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let t = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 150) t++; return t / (d.length / 4); }, b64); };
    const s1 = await dolya(); await p.evaluate(() => { const e = document.querySelector('.zvlet'); e.style.background = 'none'; e.style.boxShadow = 'none'; }); await p.waitForTimeout(100); const s0 = await dolya(); await p.screenshot({ path: 'out/oshibki_zvlet.png' });
    nado(s1 >= 0.5, `${im}, по кадру: под надписью тёмных точек ${(s1 * 100).toFixed(0)} % (нужно ≥ 50) — золото звезды сквозь неё не просвечивает`); nado(s0 < 0.5, `[самопроверка] по кадру без подложки тёмных точек ${(s0 * 100).toFixed(0)} % — замер дал бы красное`); }
  nado(!p.err.length, im + ': ошибок скрипта нет ' + p.err.join('; ')); await p.zakryt(); }
{ const p = await igra({ neon_blok: blok(1, 0) }); await pobeda(p, 3, 1300); let l = 0; for (let i = 0; i < 30; i++) { l = Math.max(l, await p.evaluate(() => { const e = document.querySelector('.zvlet'); return e ? +getComputedStyle(e).opacity : 0; })); await p.waitForTimeout(100); } await p.waitForTimeout(2500);
  const a = await p.evaluate(() => { const e = document.querySelector('.zvlet'), k = document.querySelector('.pob2 [data-m="dom"]'); return { op: e ? +getComputedStyle(e).opacity : 0, k: k ? k.innerText.trim() : '', kh: k ? Math.round(k.getBoundingClientRect().height) : 0 }; });
  nado(a.op === 0, 'через 6 с «+3 ★» на счёте не видно (прозрачность ' + a.op + ')'); nado(l > 0, 'самопроверка: в полёте «+3 ★» видно (' + l + ') — замер его отличает');
  nado(a.k === 'Карта' && a.kh >= 44, `после победы есть «Карта», ${a.kh} pt`); await p.click('.pob2 [data-m="dom"]'); await p.waitForTimeout(600);
  const d = await p.evaluate(() => ({ dom: !!document.querySelector('#menu.on') && !document.querySelector('#menu.itog'), gl: (document.querySelector('#menu [data-m="dalshe"]') || {}).innerText, blk: JSON.parse(localStorage.neon_blok) }));
  nado(d.dom && /Играть/.test(d.gl || '') && d.blk.uroven === 1, '«Карта» ведёт на карту, уровень засчитан, «Играть» на месте'); nado(!p.err.length, 'ошибок скрипта нет ' + p.err.join(' | ')); await p.zakryt(); }

console.log('З-Э10: в финале Сердца побеждённые стражи горят с первого кадра');
{ const p = await igra({ neon_blok: blok(16, 0, 5, { faza: 1 }), neon_zv_urovni: vse75() }); await pobeda(p, 3, 1500); await p.waitForFunction(() => window.__neon.sozv && window.__neon.sozv.final && window.__neon.sozv.final(), null, { timeout: 15000 }).catch(() => {});
  const na = async t => { await p.evaluate(t => window.__neon.sozv.finalNa(t), t); await p.waitForTimeout(350); return p.evaluate(() => { const g = window.__neon.sozv.V.S.gorit; return { str: ['с1', 'с2', 'с3', 'с4', 'с5'].filter(k => g[k]).length, zv: Object.keys(g).filter(k => /^\d/.test(k)).length }; }); }, a = await na(0.1), k = await na(60);
  nado(a.str === 5, `на первом кадре финала горят 5 стражей из 5 (горит ${a.str})`); nado(a.zv === 0 && k.zv === 75, `самопроверка: звёзды уровней в начале ещё тёмные (${a.zv}), в конце горят все (${k.zv}) — замер различает начало и конец`); nado(!p.err.length, 'ошибок скрипта нет ' + p.err.join(' | ')); await p.zakryt(); }

console.log('З-Э28: комета дня не летит сквозь плашку «Комет: N»');
{ const L = { neon_lestnica: { stupen: 16, podryad: 0, shchit: false, rekord: 16 }, neon_blok: blok(4, 1), neon_prolet: 1 }, D = await (await fetch(URL0 + 'neon.json')).json(), K = D.sozv.kometa, N = D.sozv.nebo, niz = N.schet[1] + K.plashka_h / 2;
  const put = p => p.evaluate(async () => { let m = 1e9, n = 0, byl = false; for (let i = 0; i < 400; i++) { const q = window.__neon.sozv.V.kometaXY; if (q && q.x > 0 && q.x < 345) { byl = true; n++; m = Math.min(m, q.y); } else if (byl) break; await new Promise(ok => setTimeout(ok, 50)); } return { m: Math.round(m), n }; });
  const p = await igra({ ...L, neon_nebo: [20800, 20803, 20807, 20809, 20813, 20815, 20819] }), s = await igra(L), [a, c] = await Promise.all([put(p), put(s)]);
  nado(a.n >= 20 && a.m - K.r >= niz + K.zazor - 1, `с плашкой комета идёт ниже неё: верх кометы ${a.m - K.r} pt, низ плашки ${niz} pt, зазор не меньше ${K.zazor} (точек пути ${a.n})`);
  nado(c.n >= 20 && c.m - K.r < niz, `самопроверка: без плашки комета летит прежним путём, через это место (${c.m - K.r} pt) — замер видит разницу`); nado(!p.err.length && !s.err.length, 'ошибок скрипта нет ' + [...p.err, ...s.err].join(' | ')); await p.zakryt(); await s.zakryt(); }

console.log('З-Э30: у Ядра соперника на поле «Пояса» значок попкорна файлом, а не эмодзи');
{ const emo = t => /\p{Extended_Pictographic}/u.test(t), p = await igra({ neon_blok: blok(4, 1) }); await p.click('#menu [data-m="dalshe"]'); await p.waitForFunction(() => document.querySelector('.sv.stol'), null, { timeout: 15000 }).catch(() => {});
  const a = await p.evaluate(() => { const e = document.querySelector('.sv.stol'), v = e && e.querySelector('var.ik'), r = v && v.getBoundingClientRect(); return { t: e ? e.textContent : null, ik: v ? v.style.getPropertyValue('--ik') : '', w: r ? Math.round(r.width) : 0 }; });
  nado(a.t !== null && !emo(a.t), `в значке у Ядра соперника нет эмодзи («${a.t}»)`); nado(/ik\/popcorn\.svg/.test(a.ik) && a.w >= 24 && a.w <= 40, `значок — файл ${a.ik}, ${a.w} pt`);
  nado(emo(D0.opyty.find(o => o.k === 'popkorn').e) && !emo('Попкорн 12'), 'самопроверка: замер видит эмодзи в прежнем значке и не видит в обычном тексте'); nado(!p.err.length, 'ошибок скрипта нет ' + p.err.join(' | ')); await p.zakryt(); }

console.log('Находки проверки 10.12: экран поражения со словами, счёт не касается полосы силы, рождённая планета не ложится на соседку');
{ const por = async opyty => { const p = await igra({ neon_blok: blok(7, 2), ...(opyty ? { neon_opyty: opyty } : {}) }); await p.click('#menu [data-m="dalshe"]'); await p.waitForFunction(() => !document.querySelector('#menu.on') && window.__neon.S.t > 0.5, null, { timeout: 8000 });
    await p.evaluate(() => { const S = window.__neon.S; S.t = 41; S.itog = 2; S.sob.push({ tip: 'konec', kto: 2 }); }); await p.waitForSelector('#konec.on.ff #esche', { timeout: 15000 }); await p.waitForTimeout(1300);
    const r = await p.evaluate(() => { const h = document.querySelector('#ktitul'), e = document.querySelector('#esche'), pd = document.querySelector('#konec .ffpod'), pl = document.querySelector('#konec .ffpol'); return { h: h.getBoundingClientRect().height > 0 ? h.textContent.trim() : '', zal: getComputedStyle(e, '::before').display !== 'none' && getComputedStyle(e, '::before').content !== 'none', pod: pd ? pd.textContent.trim() : '', pol: pl ? Math.round(pl.getBoundingClientRect().width) : 0, strok: pd ? Math.round(pd.getBoundingClientRect().height / parseFloat(getComputedStyle(pd).lineHeight)) : 0 }; }); r.err = p.err; await p.zakryt(); return r; };
  const a = await por(null); nado(a.h === 'Поражение' && !a.zal && /^Твой лучший момент: \d+ % сил$/.test(a.pod) && a.pol >= 150 && a.strok === 1, 'поражение: заголовок «Поражение», кнопка «Ещё раз» целая, полоса с подписью в одну строку: ' + JSON.stringify(a)); nado(!a.err.length, 'ошибок скрипта нет ' + a.err.join(' | '));
  const s = await por({ ramka: 'vykl' }); nado(!s.h && s.zal, 'самопроверка: без рамки заголовка нет и кнопка залита наполовину — замер это видит: ' + JSON.stringify({ h: s.h, zal: s.zal }));
  const p = await igra({ neon_blok: blok(7, 2) }, SE); await p.click('#menu [data-m="dalshe"]'); await p.waitForFunction(() => !document.querySelector('#menu.on') && window.__neon.S.t > 0.5, null, { timeout: 8000 });
  const zaz = lev => p.evaluate(lev => { const A = document.querySelector('#silA'), B = document.querySelector('#silB'), v = document.querySelector('#verh'); A.textContent = '193'; B.textContent = '193'; v.style.left = lev || ''; v.style.right = lev || ''; const a = A.getBoundingClientRect(), b = B.getBoundingClientRect(), q = v.getBoundingClientRect(); return Math.round(Math.min(q.left - a.right, b.left - q.right)); }, lev);
  const z1 = await zaz(''), z0 = await zaz('100px'); nado(z1 >= 8, `счёт «193» до полосы силы: зазор ${z1} pt (нужно ≥ 8), iPhone SE`); nado(z0 < 8, `самопроверка: полоса на прежних 100 pt — зазор ${z0} pt, замер краснеет`); await p.zakryt();
  const R = D0.rozhd, r2 = 2 * (0.74 + 0.0045 * D0.doma.korzina.potolok); nado(R.mezhdu >= r2 - 0.01, `рождённая планета не ближе ${R.mezhdu} к соседке при двух радиусах ${r2.toFixed(2)}`); nado(!(1.7 >= r2 - 0.01), 'самопроверка: прежние 1,7 меньше двух радиусов — замер краснеет'); }

console.log('Поле, круг 3: зона огня Пушки соперника видна, цель уровня не шире экрана, бывалому подсказка жеста не висит');
{ const zona = async op => { const p = await igra({ neon_blok: blok(7, 2), neon_partij: 30, ...(op ? { neon_opyty: op } : {}) }); await p.click('#menu [data-m="dalshe"]'); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 0.3, null, { timeout: 20000 });
    const a = await p.evaluate(() => { const N = window.__neon, d = N.S.doma.find(d => d.tip === 'katushka' && d.vlad === 2), v = d && N.vid[d.id]; return { est: !!d, vid: !!(v && v.zona.visible), op: v ? v.zona.material.opacity : 0, r: v ? v.zona.scale.x / 2 : 0, R: N.D.doma.katushka.radius, pods: document.querySelector('#podskazka').textContent.trim() }; }); await p.zakryt(); return a; };
  const a = await zona(), a0 = await zona({ zona: 'vykl' });
  nado(a.est && a.vid && a.op >= 0.4 && Math.abs(a.r / a.R - 1) < 0.1, `7.3: у Пушки соперника круг огня виден (яркость ${a.op.toFixed(2)}, нужно ≥ 0,4; радиус ${a.r.toFixed(2)} при ${a.R})`); nado(a0.op < 0.1, `самопроверка: без галочки zona яркость ${a0.op.toFixed(2)} — замер краснеет`);
  nado(a.pods === '', `бывалому (30 партий) подсказка жеста не висит («${a.pods}»)`);
  for (const okno of [{ width: 390, height: 844 }, SE]) { const p = await igra({ neon_blok: blok(5, 4) }, okno); await p.click('#menu [data-m="dalshe"]'); await p.waitForFunction(() => document.querySelector('#podskazka.cel2'), null, { timeout: 20000 }); await p.waitForTimeout(300);
    const r = await p.evaluate(() => { const q = document.querySelector('#podskazka').getBoundingClientRect(); return { l: Math.round(q.left), p: Math.round(innerWidth - q.right) }; }); nado(r.l >= 8 && r.p >= 8, `цель уровня 5.5 целиком в экране ${okno.width}: поля слева ${r.l} и справа ${r.p} pt (нужно ≥ 8)`); await p.zakryt(); } }

console.log('Находки 154 (тестер прошёл Неон 152 пальцем): касание карты не запускает партию, «Открыт сектор …», отмена сброса, «Готово» в настройках');
{ const tochka = p => p.evaluate(() => { const a = window.__neon.sozv, q = a.gde(a.S.tek), r = document.querySelector('#doroga .sozv canvas').getBoundingClientRect(); return { x: q.x + r.left, y: q.y + r.top }; });
  const idet = async p => { await p.waitForTimeout(1500); return p.evaluate(() => ({ menu: !!document.querySelector('#menu.on'), t: window.__neon.S.t, zov: !!document.querySelector('#menu [data-m="dalshe"].zov') })); };
  const p = await igra({ neon_blok: blok(2, 2), neon_prolet: 1 }); await p.waitForTimeout(1200); let q = await tochka(p);
  await p.touchscreen.tap(q.x, q.y); await p.waitForTimeout(120); const zov = await p.evaluate(() => !!document.querySelector('#menu [data-m="dalshe"].zov')); const a1 = await idet(p);
  nado(a1.menu && a1.t === 0 && zov, 'касание своей точки: партия не началась (меню на месте, время ' + a1.t + '), «Играть» вспыхнула: ' + zov);
  q = await tochka(p); await p.touchscreen.tap(q.x, q.y); await p.waitForTimeout(90); await p.touchscreen.tap(q.x, q.y); const a2 = await idet(p);
  nado(a2.menu && a2.t === 0, 'двойное касание у своей точки: партия не началась (время ' + a2.t + ')');
  await p.click('#menu [data-m="dalshe"]'); await p.waitForFunction(() => !document.querySelector('#menu.on') && window.__neon.S.t > 0.3, null, { timeout: 8000 }).catch(() => {}); const a3 = await p.evaluate(() => ({ menu: !!document.querySelector('#menu.on'), t: window.__neon.S.t }));
  nado(!a3.menu && a3.t > 0.3, 'самопроверка: кнопка «Играть» партию запускает, замер видит запуск (время ' + a3.t.toFixed(1) + ')'); nado(!p.err.length, 'ошибок скрипта нет ' + p.err.join(' | ')); await p.zakryt();
  const otk = t => D0.sektora.spisok.map(s => t.replace('{s}', s.imya)), rod = x => /^Открыт (сектор|путь) /.test(x); /* «Открыт» мужского рода: дальше слово «сектор» или «путь», а не имя «Тяготение»/«Течения» */
  const ru = [...otk(D0.tekst.sozv.otkryt), ...otk(D0.tekst.itog.otkryt), D0.tekst.sozv.otkryt_serdce || ''];
  nado(ru.every(rod), 'надпись про новый сектор согласована: ' + ru.join(' | ')); nado(!otk('Открыт {s}').every(rod), 'самопроверка: прежнее «Открыт {s}» даёт «Открыт Тяготение» — замер краснеет');
  for (const okno of [{ width: 390, height: 844 }, SE]) { const w = await igra({ neon_blok: blok(10, 0, 3, { faza: 1 }) }, okno); await w.click('#menu [data-m="dalshe"]'); await w.waitForTimeout(1000); await w.evaluate(() => window.__neon.konec(1, 3)); await w.waitForSelector('#menu .pob2 h1.pob.dva', { timeout: 15000 }).catch(() => {}); await w.waitForTimeout(400);
    const zam = () => w.evaluate(() => { const h = document.querySelector('#menu .pob2 h1.pob.dva'); if (!h) return null; const r = h.getBoundingClientRect(), q = document.createRange(); q.selectNodeContents(h); const t = q.getBoundingClientRect(); return { t: h.textContent, l: Math.round(t.left), p: Math.round(innerWidth - t.right) }; });
    const z = await zam(); nado(z && /Тяготение/.test(z.t) && z.l >= 8 && z.p >= 8, `${okno.width}: «${z && z.t}» целиком в экране, поля ${z && z.l} и ${z && z.p} pt (нужно ≥ 8)`);
    await w.evaluate(() => { const h = document.querySelector('#menu .pob2 h1.pob.dva'); if (h) h.style.whiteSpace = 'nowrap'; }); const z0 = await zam(); nado(z0 && (z0.l < 8 || z0.p < 8), `самопроверка: в одну строку надпись уходит за край (${z0 && z0.l}, ${z0 && z0.p}) — замер краснеет`); await w.zakryt(); }
  const s = await igra({ neon_blok: blok(2, 2) }), bl0 = await s.evaluate(() => localStorage.getItem('neon_blok')), kn = (m, t) => s.evaluate(([m, t]) => { const e = [...document.querySelectorAll(`#menu [data-m="${m}"]`)].find(e => e.getBoundingClientRect().width > 0 && (!t || e.textContent.trim() === t)); if (!e) return null; const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), vid: r.top >= 0 && r.bottom <= innerHeight, t: e.textContent.trim() }; }, [m, t]);
  await s.click('#menu [data-m="nastr"]'); await s.waitForTimeout(500); const g = await kn('dom', 'Готово');
  nado(g && g.w >= 44 && g.h >= 44 && g.vid, 'в настройках видна кнопка «Готово» не меньше 44 × 44 pt: ' + JSON.stringify(g));
  await s.click('#menu [data-m="sbros"]'); await s.waitForTimeout(200); const o = await kn('sbros_net'), da = await kn('sbros');
  nado(o && o.t === 'Отмена' && o.h >= 44 && da && da.t === 'Да, сбросить всё', 'после «Сбросить прогресс» — «Да, сбросить всё» и «Отмена» (≥ 44 pt): ' + JSON.stringify({ da, o }));
  await s.click('#menu [data-m="sbros_net"]'); await s.waitForTimeout(200); const po = await kn('sbros'), bl1 = await s.evaluate(() => localStorage.getItem('neon_blok'));
  nado(!(await kn('sbros_net')) && po && po.t === 'Сбросить прогресс' && bl1 === bl0, '«Отмена»: строка снова «Сбросить прогресс», прогресс цел: ' + bl1);
  await s.click('#menu [data-m="dom"]:not(.ten)'); await s.waitForTimeout(500); const zak = await s.evaluate(() => ({ sh: !!document.querySelector('#menu .shtorka'), dom: document.querySelector('#menu').classList.contains('dom') }));
  nado(!zak.sh && zak.dom, '«Готово» закрывает настройки: ' + JSON.stringify(zak));
  await s.click('#menu [data-m="nastr"]'); await s.waitForTimeout(500); await s.mouse.click(195, 60); await s.waitForTimeout(500); const mimo = await s.evaluate(() => !document.querySelector('#menu .shtorka'));
  nado(mimo, 'касание мимо шторки настроек её закрывает');
  await s.click('#menu [data-m="nastr"]'); await s.waitForTimeout(500); await s.click('#menu [data-m="sbros"]'); await s.click('#menu [data-m="sbros"]'); await s.waitForTimeout(500); const bl2 = await s.evaluate(() => localStorage.getItem('neon_blok'));
  nado(bl2 !== bl0, 'самопроверка: «Да, сбросить всё» сбрасывает — замер прогресса видит разницу (' + bl0 + ' → ' + bl2 + ')'); nado(!s.err.length, 'ошибок скрипта нет ' + s.err.join(' | ')); await s.zakryt(); }

console.log('F1 (игроки 11.12): двойное касание ⚙ и ⏸ — окно остаётся открытым; «Сдаться» вдвоём спрашивает «Точно?»');
{ const lovKas = p => p.evaluate(() => { window.__kas = []; document.addEventListener('click', e => { if (e.isTrusted) window.__kas.push(performance.now()); }, true); });
  const dvazhdy = async (p, sel) => { const r = await (await p.$(sel)).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2; await p.evaluate(() => { window.__kas = []; }); await p.mouse.click(x, y); await p.waitForTimeout(80); await p.mouse.click(x, y); await p.waitForTimeout(700); return p.evaluate(() => Math.round(window.__kas[1] - window.__kas[0])); };
  const shtorka = p => p.evaluate(() => !!document.querySelector('#menu.on .shtorka'));
  const p = await igra({ neon_blok: blok(2, 3) }), TEN = await p.evaluate(() => window.__neon.P.sozv.ramka.ten_ms); await lovKas(p);
  const g1 = await dvazhdy(p, '#menu [data-m="nastr"]'), o1 = await shtorka(p);
  nado(g1 > 0 && g1 < TEN, `замер честный: между касаниями ${g1} мс < ten_ms ${TEN}`); nado(o1, `⚙ дважды (${g1} мс): шторка настроек открыта`);
  await p.mouse.click(195, 60); await p.waitForTimeout(500); nado(!(await shtorka(p)), 'касание мимо шторки через 700 мс её по-прежнему закрывает');
  await p.evaluate(() => { window.__neon.P.sozv.ramka.ten_ms = 0; }); const g2 = await dvazhdy(p, '#menu [data-m="nastr"]'), o2 = await shtorka(p);
  nado(!o2, `самопроверка: при ten_ms = 0 тот же двойной ⚙ (${g2} мс) закрывает шторку — замер видит прежнюю ошибку`);
  nado(!p.err.length, 'ошибок скрипта нет ' + p.err.join(' | ')); await p.zakryt();
  const q = await igra({ neon_blok: blok(2, 3) }); await lovKas(q); await q.click('#menu [data-m="dalshe"]'); await q.waitForFunction(() => window.__neon.S.t > 1 && !document.querySelector('#menu.on'), null, { timeout: 20000 });
  const g3 = await dvazhdy(q, '#pz'), t3 = await q.evaluate(() => window.__neon.S.t), pz = await q.evaluate(() => !!document.querySelector('#menu.on.pauza')); await q.waitForTimeout(500); const t3b = await q.evaluate(() => window.__neon.S.t);
  nado(pz && t3b === t3, `⏸ дважды (${g3} мс): пауза открыта, время партии стоит (${t3} → ${t3b})`);
  await q.mouse.click(195, 40); await q.waitForTimeout(500); nado(await q.evaluate(() => !document.querySelector('#menu.on')), 'касание фона паузы через 700 мс по-прежнему продолжает партию');
  await q.evaluate(() => { window.__neon.P.sozv.ramka.ten_ms = 0; }); const g4 = await dvazhdy(q, '#pz'), pz4 = await q.evaluate(() => !!document.querySelector('#menu.on.pauza'));
  nado(!pz4, `самопроверка: при ten_ms = 0 двойной ⏸ (${g4} мс) прячет паузу — замер видит прежнюю ошибку`);
  nado(!q.err.length, 'ошибок скрипта нет ' + q.err.join(' | ')); await q.zakryt();
  const s = await igra({ neon_blok: blok(2, 3) }); // пауза вдвоём без второго игрока: та же кнопка d_sdatsya, тот же обработчик onlajn.js
  await s.evaluate(() => { const m = document.querySelector('#menu'); m.className = 'on pauza'; m.innerHTML = '<button class="gl" data-m="d_dalshe">-</button><button class="vtor" data-m="d_sdatsya">Сдаться и выйти</button>'; });
  const sd = '#menu [data-m="d_sdatsya"]'; await s.click(sd); await s.waitForTimeout(300); const t1 = await s.evaluate(() => { const b = document.querySelector('#menu [data-m="d_sdatsya"]'); return b && b.textContent; });
  nado(t1 === D0.tekst.menu.tochno, `«Сдаться» с одного касания не выходит, а спрашивает «${t1}» (готовая строка menu.tochno)`);
  await s.click(sd); await s.waitForTimeout(500); const vyshel = await s.evaluate(() => !document.querySelector('#menu [data-m="d_sdatsya"]') && document.querySelector('#menu').classList.contains('dom'));
  nado(vyshel, 'самопроверка: второе касание «Точно?» выходит на главный экран — замер видит выход');
  nado(!s.err.length, 'ошибок скрипта нет ' + s.err.join(' | ')); await s.zakryt(); }

console.log('Пачка F3_pole (игроки 11.12): плашка цели не ложится на Ядро соперника на 375×667, подсказка жеста гаснет в миг конца партии');
{ const nalog = (p, zp) => p.evaluate(zp => { const N = window.__neon; if (zp != null) { N.D.risovanie.zapas_verh = zp; window.dispatchEvent(new Event('resize')); }
    const d = N.S.doma.find(d => d.tip === 'hq' && d.vlad === 2), U = N.vPx(1, 0)[0] - N.vPx(0, 0)[0], [cx, cy] = N.vPx(d.x, d.y), r = (0.98 + Math.min(60, d.n) * 0.0045) * U, q = document.querySelector('#podskazka').getBoundingClientRect();
    const nx = Math.max(q.left, Math.min(cx, q.right)), ny = Math.max(q.top, Math.min(cy, q.bottom)); return { zazor: Math.round(Math.hypot(cx - nx, cy - ny) - r), U: +U.toFixed(2), niz: Math.round(q.bottom), verhYadra: Math.round(cy - r), slova: !!document.querySelector('#podskazka b.slova'), strok: Math.round(q.height) }; }, zp);
  const start = async okno => { const p = await igra({ neon_blok: blok(5, 4), neon_partij: 30 }, okno); await p.click('#menu [data-m="dalshe"]'); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 0.3 && document.querySelector('#podskazka b.slova'), null, { timeout: 20000 }); return p; };
  const p = await start({ width: 375, height: 667 }), a = await nalog(p), a0 = await nalog(p, 30); await nalog(p, D0.risovanie.zapas_verh);
  nado(a.slova && a.zazor >= 4, `375×667, уровень 5.4 «Продержись»: плашка цели (низ ${a.niz}) не касается Ядра соперника (верх ${a.verhYadra}), зазор ${a.zazor} pt (нужно ≥ 4)`);
  nado(a0.zazor < 0, `самопроверка: с прежним запасом 30 плашка ложится на Ядро (зазор ${a0.zazor} pt) — замер краснеет`); nado(!p.err.length, 'ошибок скрипта нет ' + p.err.join(' | ')); await p.zakryt();
  const s = await start({ width: 390, height: 844 }), c = await nalog(s), c0 = await nalog(s, 30);
  nado(c.zazor >= 4 && Math.abs(c.U - c0.U) < 0.01 && Math.abs(c.U - 390 / D0.pole.shir) < 0.01, `390×844: поле того же размера, что при прежнем запасе (масштаб ${c.U} и ${c0.U}), плашка не на Ядре (зазор ${c.zazor} pt)`); await s.zakryt();
  const g = await igra({ neon_blok: blok(1, 1) }); await g.click('#menu [data-m="dalshe"]'); await g.waitForFunction(() => window.__neon.S && window.__neon.S.t > 0.5, null, { timeout: 20000 });
  const vid = () => g.evaluate(() => { const e = document.querySelector('#podskazka'); return { t: e.textContent.trim(), op: getComputedStyle(e).opacity, st: e.style.opacity, itog: window.__neon.S.itog, konec: !!document.querySelector('#konec.on') }; });
  const v0 = await vid(); await g.evaluate(() => window.__neon.konec(2)); await g.waitForTimeout(150); const v1 = await vid(); await g.waitForTimeout(700); const v2 = await vid();
  nado(v0.t && v0.op === '1', `самопроверка: до конца партии новичок видит подсказку «${v0.t}» (прозрачность ${v0.op}) — замер видит её`);
  nado(v1.itog === 2 && v1.st === '0' && !v1.konec && +v2.op < 0.05, `партия кончилась (итог ещё не показан): подсказка гаснет сразу (style ${v1.st}, через 0,85 с прозрачность ${v2.op})`); nado(!g.err.length, 'ошибок скрипта нет ' + g.err.join(' | ')); await g.zakryt(); }

console.log('F4: две вкладки одной партии (игрок 08, 11.12) — место в походе не уходит назад, пауза не затирает снимок');
{ const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU' }), err = [];
  await c.addInitScript(z => { if (localStorage.getItem('neon_blok')) return; for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, { neon_blok: blok(2, 1) });
  const otkr = async () => { const p = await c.newPage(); p.on('pageerror', e => err.push(e.message)); await p.goto(URL0 + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 }); await p.waitForTimeout(600); return p; };
  const mesto = p => p.evaluate(() => { const x = JSON.parse(localStorage.getItem('neon_blok') || 'null'); return x ? x.blok + '.' + (x.uroven + 1) : ''; }), stroka = p => tekst(p, '#menu .strokaBl');
  const C = await otkr(), doS = await stroka(C); /* третья вкладка стоит на карте, партия в ней не начата */
  const A = await otkr(); await A.click('#menu [data-m="dalshe"]'); await A.waitForTimeout(3500); /* партия A идёт, снимок записан */
  const B = await otkr(), kB = await knopki(B); await B.click('#menu [data-m="dalshe"]'); await B.waitForTimeout(1200); await B.evaluate(() => window.__neon.konec(1, 3)); await B.waitForTimeout(1500); const posleB = await mesto(B);
  nado(kB.some(q => q.m === 'dalshe' && q.t === 'Продолжить') && posleB === '2.3', `вкладка B продолжила ту же партию и победила: место ${posleB}`);
  await A.bringToFront(); await A.evaluate(() => window.__neon.konec(2)); await A.waitForTimeout(1500); const posleA = await mesto(A);
  nado(posleA === '2.3', `старая вкладка A проиграла ту же партию — место осталось 2.3 (вышло ${posleA})`);
  const poC = await stroka(C); nado(/уровень 2 из 5/.test(doS) && /уровень 3 из 5/.test(poC), `вкладка на карте сама показала новое место: «${doS}» → «${poC}»`);
  await C.evaluate(() => localStorage.setItem('neon_blok', JSON.stringify({ blok: 2, uroven: 1, proigr: 1, vBloke: 1, boss: 0 }))); const staroe = await mesto(C);
  nado(staroe === '2.2', `самопроверка: запись прежнего blokItog (место из памяти A) замер видит как откат на ${staroe}`);
  await c.close(); const P2 = await igra({ neon_blok: blok(2, 1) }); P2.on('pageerror', e => err.push(e.message)); await P2.click('#menu [data-m="dalshe"]'); await P2.waitForTimeout(3000); const shla = await P2.evaluate(() => window.__neon.S.t > 1 && !!localStorage.getItem('neon_sohr')); await P2.click('#pz'); await P2.waitForTimeout(300);
  await P2.evaluate(() => localStorage.setItem('neon_sohr', '{"metka":"drugaya"}')); await P2.waitForTimeout(2600); const naPauze = await P2.evaluate(() => localStorage.getItem('neon_sohr'));
  nado(shla && naPauze === '{"metka":"drugaya"}', `партия шла и писала снимок (${shla}); на паузе 2,6 с вкладка не затёрла снимок другой вкладки`);
  await P2.click('#menu [data-m="dalshe"]'); await P2.waitForTimeout(2600); const vIgre = await P2.evaluate(() => localStorage.getItem('neon_sohr'));
  nado(vIgre !== '{"metka":"drugaya"}' && /"partiya"/.test(vIgre), 'самопроверка: идущая партия снимок пишет (замер видит запись)');
  nado(!err.length, 'ошибок скрипта нет ' + err.join(' | ')); await P2.zakryt(); }

console.log(`ПАСПОРТ test_oshibki: заказано случаев 14 (З-Э4–З-Э15, З-Э28, З-Э30) и 3 находки проверки 10.12, 4 находки 154, F1 (двойное ⚙, ⏸, «Сдаться»), 2 находки F3_pole, F4 (вкладки); вышло замеров ${zamerov}, провалов ${plokho.length}`);
await b.close(); process.exit(plokho.length ? 1 : 0);
