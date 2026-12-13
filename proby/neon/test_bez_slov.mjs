// test_bez_slov: храповик «Без слов» (галочка nemoe, design/neon_bez_slov.md; Роман 11.12 22:27: «Вообще зачем нам слова ?»).
// Обходит ключевые экраны kadr.mjs --slova (видимый текст страницы и надписи холстов за 0,5 с) с включённой nemoe, считает слова
// (кусок текста с буквой) и сравнивает с neon.json → nemoe.porog {экран: число}. Слов больше порога — красный с перечнем.
// Число в пороге можно только уменьшать: каждая пачка «Без слов» снижает его до того, что вышло.
// Самопроверка: с выключенной nemoe на поле в первую секунду есть подсказка словами — сторож обязан её найти, иначе он слеп.
// Запуск: node proby/neon/test_bez_slov.mjs <адрес /neon/>; PW — путь к playwright; ZAPISAT=1 — напечатать новые пороги.
import { execFile } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)), URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/';
const D = JSON.parse(fs.readFileSync(path.join(DIR, 'neon.json'), 'utf8')), POROG = (D.nemoe && D.nemoe.porog) || {};
const B5 = '{"blok":5,"uroven":2,"proigr":0,"vBloke":0,"boss":0}';
const EKRANY = { // экран → параметры kadr.mjs (те же, что в обходе design/neon_bez_slov/kadry)
  dom: [], pole1: ['--ekran', 'pole', '--sek', '1'], pole8: ['--ekran', 'pole', '--sek', '8'],
  pobeda: ['--ekran', 'pobeda', '--zv', '3'], porazh: ['--ekran', 'porazh'],
  straz: ['--ekran', 'zastavka', '--blok', '{"blok":4,"uroven":0,"proigr":0,"vBloke":0,"boss":1,"faza":0}'],
  shtorka: ['--blok', B5, '--kasanie_kl', '5.1'], set: ['--blok', B5, '--vid', 'set'], vdvoem: ['--kasanie_tx', 'Вдвоём'], cel: ['--ekran', 'pole', '--sek', '4', '--blok', '{"blok":4,"uroven":4,"proigr":0,"vBloke":0,"boss":0}'] };
fs.mkdirSync('out/bez_slov', { recursive: true });
const BUKVA = /[A-Za-zА-Яа-яЁё]/;
const slova = j => [...j.dom, ...j.holst].flatMap(t => t.split(/\s+/)).filter(w => BUKVA.test(w));
function snyat(imya, arg, nemoe) {
  const f = `out/bez_slov/${imya}${nemoe ? '' : '_vykl'}`;
  return new Promise(ok => execFile('node', [path.join(DIR, 'kadr.mjs'), '--url', URL0, '--dpr', '1', '--out', f + '.png', '--slova', f + '.json', '--opyty', JSON.stringify({ nemoe: nemoe ? 'vkl' : 'vykl', ...(imya === 'shtorka' || imya === 'set' ? { galaktika: 'vykl' } : {}) }), ...arg] /* шторка звезды и «Вся сеть» — экраны карты из звёзд: для них галактику выключаем; остальные экраны считаются с галактикой, картой по умолчанию */,
    { timeout: 120000, env: process.env }, (e, out, err) => { let j = null; try { j = JSON.parse(fs.readFileSync(f + '.json', 'utf8')); } catch (_) {}
      const pasp = (out.match(/ПАСПОРТ[^\n]*/) || [''])[0]; ok({ imya, j, pasp, osh: e ? (err || e.message).split('\n').slice(-3).join(' ') : '' }); }));
}
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const imena = Object.keys(EKRANY), itog = {};
for (let i = 0; i < imena.length; i += 3) for (const r of await Promise.all(imena.slice(i, i + 3).map(k => snyat(k, EKRANY[k], true)))) itog[r.imya] = r;
const novye = {};
for (const k of imena) {
  const r = itog[k]; if (!r.j) { nado(false, `экран ${k}: кадр не снят (${r.osh || 'нет файла слов'})`); continue; }
  const w = slova(r.j); novye[k] = w.length; const p = POROG[k];
  console.log(`  паспорт ${k}: ${r.pasp.replace(/^ПАСПОРТ кадра: /, '')} · слов ${w.length}${p != null ? ', порог ' + p : ', порога нет'}`);
  if (r.osh) nado(false, `экран ${k}: kadr.mjs кончился ошибкой — ${r.osh}`);
  nado(p != null && w.length <= p, `экран ${k}: слов ${w.length} при пороге ${p ?? '—'}${p == null || w.length > p ? ' — ' + w.join(' ') : ''}`);
}
{ const v = await snyat('set', EKRANY.set, false), h = v.j ? v.j.holst.filter(t => BUKVA.test(t)) : [];
  nado(h.length > 0 && itog.set && itog.set.j && itog.set.j.holst.length === 0, `пачка 1: во всей сети с «Без слов» имена секторов не пишутся (${itog.set && itog.set.j ? itog.set.j.holst.length : '—'}), самопроверка без галочки их видит (${h.length}: ${h.slice(0, 3).join(' ')})`); }
{ const v = await snyat('shtorka', EKRANY.shtorka, false), est = j => j ? j.dom.some(x => x === 'Карта') : null, vr = j => j ? j.dom.some(x => /^\d+:\d\d$/.test(x)) : false;
  nado(itog.shtorka && itog.shtorka.j && !est(itog.shtorka.j) && vr(itog.shtorka.j) && est(v.j) === true, `пачка 2: в шторке звезды с «Без слов» нет «Карта», под третьей звездой время; самопроверка без галочки видит «Карта» (${est(v.j)})`); }
{ const v = await snyat('cel', EKRANY.cel, false), w = v.j ? slova(v.j) : [];
  nado(w.length > 0 && itog.cel && itog.cel.j && slova(itog.cel.j).length === 0, `пачка 9: цель «Успей» без слов (время — тающее кольцо), самопроверка без галочки видит слова (${w.join(' ')})`); }
const s = await snyat('pole1', EKRANY.pole1, false), ws = s.j ? slova(s.j) : [];
nado(ws.length > 0, `самопроверка: с выключенной «Без слов» на поле в 1 с сторож видит слова (${ws.length}: ${ws.slice(0, 6).join(' ')})`);
// Пачка 3 (I0–I6): поражение показывает поле. Твоё Ядро взято (розовое), кольцо стоит на нём, Ядро видно над кнопкой ↻.
// Самопроверка: без «Без слов» Ядро закрыто панелью — та же мерка обязана это увидеть.
async function porazh(nemoe) {
  const pwPut = process.env.PW || path.join((await import('node:child_process')).execSync('npm root -g').toString().trim(), 'playwright/index.mjs');
  const pw = await import(pwPut).then(m => m.default || m), b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
  try { const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage();
    await p.addInitScript(n => { if (sessionStorage.getItem('bs')) return; sessionStorage.setItem('bs', 1); localStorage.setItem('neon_opyty', JSON.stringify({ nemoe: n ? 'vkl' : 'vykl', galaktika: 'vykl' })); localStorage.setItem('neon_prolet', '1'); }, nemoe);
    await p.goto(URL0 + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
    await p.click('#menu [data-m="dalshe"]'); await p.waitForTimeout(1000); await p.evaluate(() => window.__neon.konec(2, 0)); await p.waitForTimeout(2500);
    return await p.evaluate(() => { const n = window.__neon, J = n.S.doma[0], k = document.querySelector('#konec'), dy = +(k.dataset.podem || 0), [x, y] = n.vPx(J.x, J.y), e = document.querySelector('#esche').getBoundingClientRect(), fy = parseFloat(k.style.getPropertyValue('--fy'));
      return { vlad: J.vlad, bezPodema: Math.round(y), yadroY: Math.round(y - dy), knopkaY: Math.round(e.top), kolcoY: Math.round(fy), ff: k.classList.contains('ff'), slovo: document.querySelector('#ktitul').textContent }; });
  } finally { await b.close(); }
}
async function pobeda(nemoe) { // пачка 5: победа — звезда-условие «время» несёт под собой время, «+N ★» и строки «Блок…» нет
  const pwPut = process.env.PW || path.join((await import('node:child_process')).execSync('npm root -g').toString().trim(), 'playwright/index.mjs');
  const pw = await import(pwPut).then(m => m.default || m), b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
  try { const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage();
    await p.addInitScript(n => { if (sessionStorage.getItem('bs')) return; sessionStorage.setItem('bs', 1); localStorage.setItem('neon_opyty', JSON.stringify({ nemoe: n ? 'vkl' : 'vykl', galaktika: 'vykl' })); localStorage.setItem('neon_prolet', '1'); }, nemoe);
    await p.goto(URL0 + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
    await p.click('#menu [data-m="dalshe"]'); await p.waitForTimeout(1000); await p.evaluate(() => window.__neon.konec(1, 1)); await p.waitForTimeout(2500);
    return await p.evaluate(() => { const q = s => document.querySelector('#menu ' + s); return { zvt: q('.pob2 .zv3 .slot.vr .zvt') ? q('.pob2 .zv3 .slot.vr .zvt').textContent : '', net: document.querySelectorAll('#menu .pob2 .zv3 .slot.net').length, zvlet: !!q('.zvlet'), tih: !!q('.pob2 .tih') }; });
  } finally { await b.close(); }
}
{ const a = await pobeda(true), z = await pobeda(false);
  console.log(`  паспорт победы: заказана победа на 1 ★ (время не взято), 390×844; вышло: с «Без слов» под третьей звездой «${a.zvt}», недобранных звёзд ${a.net}, «+N ★» ${a.zvlet ? 'есть' : 'нет'}, строка времени ${a.tih ? 'есть' : 'нет'}; без галочки под звездой «${z.zvt}», «+N ★» ${z.zvlet ? 'есть' : 'нет'}`);
  nado(/^\d+:\d\d$/.test(a.zvt) && a.net === 2 && !a.zvlet && !a.tih, 'победа: третья звезда несёт время, которое надо побить; две недобранные вздрагивают; «+N ★» и строки времени нет');
  nado(!z.zvt && z.tih, 'самопроверка победы: без «Без слов» времени под звездой нет — мерка видит разницу'); }
async function pauza(nemoe) { // пачка 4: пауза значками; первое касание ↻ при штрафе не начинает заново, а заливает кнопку розовым
  const pwPut = process.env.PW || path.join((await import('node:child_process')).execSync('npm root -g').toString().trim(), 'playwright/index.mjs');
  const pw = await import(pwPut).then(m => m.default || m), b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
  try { const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU' })).newPage();
    await p.addInitScript(n => { if (sessionStorage.getItem('bs')) return; sessionStorage.setItem('bs', 1); localStorage.setItem('neon_opyty', JSON.stringify({ nemoe: n ? 'vkl' : 'vykl', galaktika: 'vykl' })); localStorage.setItem('neon_prolet', '1'); localStorage.setItem('neon_yazyk', '"ru"'); }, nemoe);
    await p.goto(URL0 + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
    await p.click('#menu [data-m="dalshe"]'); await p.waitForTimeout(800); await p.mouse.click(195, 500); await p.waitForFunction(() => window.__neon.S.t > 6, null, { timeout: 30000 }); await p.click('#pz'); await p.waitForTimeout(800);
    const slova = await p.evaluate(() => (document.querySelector('#menu .shtorka') || {}).innerText || ''), t0 = await p.evaluate(() => window.__neon.S.t);
    const pustye = () => p.evaluate(() => [...document.querySelectorAll('#menu.on button')].filter(b => b.offsetWidth && !b.innerText.trim() && !b.querySelector('img, svg, canvas')).filter(b => { const a = getComputedStyle(b, '::after'), px = v => parseFloat(v) || 0; return a.content === 'none' || a.content === 'normal' || a.display === 'none' || (px(a.width) + px(a.borderLeftWidth) + px(a.borderTopWidth) === 0) || (a.backgroundColor === 'rgba(0, 0, 0, 0)' && a.borderStyle === 'none' && !px(a.borderLeftWidth)); }).map(b => b.dataset.m || b.className)); // Неон 162 у Романа: CSS значков потерялся при слиянии — кнопки пустые
    const pust = await pustye(); let pustSlom = [];
    if (nemoe) { await p.addStyleTag({ content: '#menu button::after { content: none !important; }' }); pustSlom = await pustye(); await p.evaluate(() => document.querySelectorAll('style').forEach(s => { if (s.textContent.includes('content: none !important')) s.remove(); })); }
    await p.click('#menu [data-m="novaya"]'); await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({ t: window.__neon.S.t, tochno: !!document.querySelector('#menu [data-m="novaya"].tochno'), menu: !!document.querySelector('#menu.on') }));
    return { slova: slova.split(/\s+/).filter(w => /[A-Za-zА-Яа-яЁё]/.test(w)), t0, pust, pustSlom, ...r };
  } finally { await b.close(); }
}
{ const a = await pauza(true), z = await pauza(false), mesto = ['Блок', 'уровень', 'из'];
  console.log(`  паспорт паузы: заказана пауза на 6 с партии, касание «заново»; вышло: с «Без слов» слов ${a.slova.length} (${a.slova.join(' ')}), кнопка розовая ${a.tochno}, партия та же ${Math.abs(a.t - a.t0) < 0.5}; без галочки слов ${z.slova.length}`);
  nado(a.slova.every(w => mesto.includes(w)) && a.tochno && a.menu && Math.abs(a.t - a.t0) < 0.5, 'пауза: только строка места словами; первое касание ↻ заливает кнопку розовым и партию не сбрасывает');
  console.log(`  паспорт значков паузы: с «Без слов» пустых кнопок (ни слова, ни значка) ${a.pust.length} ${a.pust.join(' ')}; самопроверка — со снятыми значками пустых ${a.pustSlom.length}`);
  nado(!a.pust.length, 'пауза: у каждой кнопки без слова есть значок' + (a.pust.length ? ' — пустые: ' + a.pust.join(', ') : ''));
  nado(a.pustSlom.length >= 3, 'самопроверка значков: со снятыми значками мерка видит пустые кнопки (' + a.pustSlom.length + ')');
  nado(z.slova.includes('Пауза') || z.slova.includes('Продолжить'), 'самопроверка паузы: без «Без слов» слова «Пауза»/«Продолжить» есть — мерка их видит'); }
{ const a = await porazh(true), z = await porazh(false);
  console.log(`  паспорт поражения: заказано поражение (твоё Ядро взято), 390×844; вышло: с «Без слов» Ядро ${a.vlad === 2 ? 'розовое' : 'не розовое'}, центр Ядра y=${a.yadroY}, кнопка ↻ y=${a.knopkaY}, кольцо y=${a.kolcoY}, заголовок «${a.slovo}»; без галочки центр Ядра y=${z.yadroY}, кнопка y=${z.knopkaY}`);
  nado(a.ff && a.vlad === 2, 'поражение: твоё Ядро взято соперником (розовое), фотофиниш есть');
  nado(Math.abs(a.kolcoY - a.yadroY) <= 6, `поражение: кольцо на твоём Ядре (кольцо y=${a.kolcoY}, Ядро y=${a.yadroY})`);
  nado(a.yadroY + 45 <= a.knopkaY, `поражение: твоё Ядро видно над кнопкой ↻ (Ядро y=${a.yadroY}, кнопка y=${a.knopkaY})`);
  nado(z.yadroY + 45 <= z.knopkaY, `поражение со словами (блок 3 проверки 12.12, задание 3.3): твоё Ядро тоже поднято над панелью (Ядро y=${z.yadroY}, кнопка y=${z.knopkaY})`);
  nado(a.bezPodema + 45 > a.knopkaY && z.bezPodema + 45 > z.knopkaY, `самопроверка поражения: без подъёма поля Ядро закрыто панелью, мерка это видит (Ядро без подъёма y=${a.bezPodema} и y=${z.bezPodema}, кнопки y=${a.knopkaY} и y=${z.knopkaY})`); }
if (process.env.ZAPISAT) console.log('новые пороги: ' + JSON.stringify(novye));
console.log(`паспорт: заказано экранов ${imena.length} с «Без слов» + 1 самопроверка; снято ${Object.values(itog).filter(r => r.j).length}; слов всего ${Object.values(novye).reduce((a, b) => a + b, 0)}; провалов ${plokho.length}`);
process.exit(plokho.length ? 1 : 0);
