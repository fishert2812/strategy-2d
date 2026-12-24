// Сторож вида (урок L168, test_L168). Роман 23.12 12:25 о меню 3.0: «выполнили ровно как ты рисовал эскизы еще хуже !!».
// Слепой судья меню был, но сравнивал с прежним домом, а не с эскизом. Теперь экран, который заметно изменился против прошлой версии,
// выходит только с паспортом design/**/vid_*.json: кадр этого самого экрана, соперник (эскиз или прежний экран), картинка Романа как образец
// и два чужих вердикта «к образцу не дальше соперника и сделан не хуже».
// Экран не изменился — сторож молчит. Как получить паспорт: tools/vid/README.md
//   node vid.mjs storozh <адрес прошлой версии> <адрес новой> <папка с паспортами> [папка кадров]
//   node vid.mjs listy <кадр> <соперник> <картинка Романа> <папка> — два листа для двух судей: образец в середине, стороны перемешаны
//   node vid.mjs samoproverka <папка брака>         — испорченные паспорта обязаны дать красное
import { createHash } from 'crypto';
import { mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import { createRequire } from 'module';

// Мерка: кадр сжат до 24×52 клеток, клетка изменилась при сдвиге цвета больше 20 из 255. Замер 23.12: одна и та же версия — до 3 % клеток,
// новое меню — 32–80 %. Сдвинутая кнопка или другое слово порога не достигают.
const POROG = 10, POKOJ = 6;
const CHEJ = ['эскиз, показанный Роману', 'прежний экран'];
const KARTINKI = JSON.parse(readFileSync(new URL('./kartinki.json', import.meta.url), 'utf8'));
const otpechatok = f => createHash('sha256').update(readFileSync(f)).digest();
// neon_zv_urovni — победы: игра с галочкой sv_nachalo узнаёт по ним телефон, на котором уже играли, и без них открывает темноту первого входа
const PROGRESS = {
  novichok: {},
  seredina: { neon_blok: { blok: 7, uroven: 3, boss: 0 }, neon_partij: 60, neon_zv_urovni: { 1.1: 3 } },
  proshel: { neon_blok: { blok: 16, uroven: 0, boss: 0 }, neon_partij: 198, neon_final_vid: 1, neon_final: '2026-12-22', neon_prolet: 1, neon_zv_urovni: { 1.1: 3 } },
};

const pw = process.env.PW ? await import(process.env.PW) : createRequire(import.meta.url)('playwright');
const chromium = pw.chromium || pw.default.chromium;
const b = await chromium.launch({
  ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}),
  args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
});
const stol = await b.newPage(); // чистая страница: на ней считаем разницу и клеим листы
const dannye = f => `data:image/${f.endsWith('.png') ? 'png' : 'jpeg'};base64,${readFileSync(f).toString('base64')}`;

/** Доля изменившихся клеток, %. */
const raznica = (f1, f2) => stol.evaluate(async ([u1, u2]) => {
  const kletki = async u => {
    const im = new Image(); im.src = u; await im.decode();
    const c = document.createElement('canvas'); c.width = 24; c.height = 52;
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, 24, 52);
    return x.getImageData(0, 0, 24, 52).data;
  };
  const [p, q] = [await kletki(u1), await kletki(u2)];
  let n = 0;
  for (let i = 0; i < p.length; i += 4) if (Math.max(...[0, 1, 2].map(k => Math.abs(p[i + k] - q[i + k]))) > 20) n++;
  return 100 * n / (24 * 52);
}, [dannye(f1), dannye(f2)]);

/** Кадры главного экрана у трёх игроков и карты (на новом главном — «Пройденных боёв») у прошедшего поход. Случайность и память закреплены, поэтому одна версия снимается одинаково. */
async function snyat(url, papka) {
  mkdirSync(papka, { recursive: true });
  const kadry = {};
  await Promise.all(Object.entries(PROGRESS).map(async ([kto, pamyat]) => {
    const c = await b.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' });
    await c.addInitScript(o => {
      let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
      // Часы страницы, которые можно остановить на заданной миллисекунде и потом пустить с неё же дальше
      const chasy = performance.now.bind(performance); let stoyat = null, sdvig = 0;
      performance.now = () => stoyat ?? chasy() + sdvig;
      window.__chasy = { stop: ms => { stoyat = ms; }, idti: () => { if (stoyat !== null) sdvig = stoyat - chasy(); stoyat = null; } };
      if (sessionStorage.vid) return;
      sessionStorage.vid = 1;
      for (const pr of ['sv_', 'sv_proba3_']) for (const k in o) localStorage.setItem(pr + k, JSON.stringify(o[k]));
    }, { ...pamyat, neon_set_mesta: { z: 7, r: {} }, neon_zerno: 7 /* по нему растут ветви моей клетки */, _gotovo: 1 });
    const p = await c.newPage();
    // Снимаем, когда экран успокоился: два кадра подряд, между ними не меньше 20 нарисованных игрой, почти одинаковы.
    // Живой дом сам меняет до 5 % клеток, проявление — 28–55 %. Просто ждать секунды нельзя: на занятой машине дом ещё проявлялся, и сторож дал ложное красное (пачка 12, 23.12).
    const kadr = async ekran => {
      const put = join(papka, ekran + '.jpg'), proshlyj = join(papka, ekran + '_pered.jpg'), snimok = path => p.screenshot({ path, type: 'jpeg', quality: 85 });
      await snimok(put);
      for (let i = 0, tiho = 0; tiho < 2; i++) {
        if (i === 40) throw Error(`${ekran}: экран не успокоился, сравнивать нечего`);
        renameSync(put, proshlyj);
        await p.evaluate(() => new Promise(ok => { let n = 20; const f = () => --n > 0 ? requestAnimationFrame(f) : ok(); f(); }));
        await p.waitForTimeout(700);
        await snimok(put);
        tiho = await raznica(proshlyj, put) <= POKOJ ? tiho + 1 : 0;
      }
      rmSync(proshlyj);
      kadry[ekran] = put;
    };
    await p.goto(url);
    await p.waitForFunction(() => { if (document.querySelector('.dv.gv:not([hidden]) [data-k="glav"], #nachalo')) return !document.querySelector('#zagruzka'); /* новый главный экран: прежний дом под ним не строится */ const n = window.__neon && window.__neon.nebo; const i = n && n.A && n.A.info(), k = i && i.set && i.set.tkan; return i && i.rezhim === 'dom' && i.vse === 1 && (!k || (k.celaya && k.mir_ms > 0)); /* ткань сети считается в стороне: судим готовую, а не набросок */ }, null, { timeout: 60000 });
    await p.waitForTimeout(1500);
    // Телефон без побед (галочка sv_nachalo) дома не видит: первым стоит экран темноты. Это другой экран, у него своё имя и свой паспорт
    if (await p.locator('#nachalo').count()) { await kadr('nachalo_' + kto); return c.close(); }
    // Новый главный экран дышит и сам меняет 5–7 % клеток (замер 23.12, поход пройден), мерка покоя 6 % его не ловит. Мерку не трогаем: ставим часы на одну и ту же миллисекунду, и у всех версий один и тот же вдох (0,0 % между кадрами)
    const projd = p.locator('.dv.gv:not([hidden]) [data-k="projdennye"]'), novyj = await projd.count() > 0, zamri = ms => novyj && p.evaluate(ms => window.__chasy.stop(ms), ms);
    await zamri(1e6);
    await kadr('dom_' + kto);
    const obzor = p.locator('#menu [data-m="obzor"]');
    // На новом главном экране вместо карты — «Пройденные бои»; это другой экран, у него своё имя и свой паспорт
    if (kto === 'proshel' && novyj) { await p.evaluate(() => window.__chasy.idti()); await projd.first().tap(); await p.waitForSelector('.dv.pb:not([hidden]) [data-k="glav"]', { timeout: 20000 }); await p.waitForTimeout(1500); await zamri(2e6); await kadr('projdennye_' + kto); }
    else if (kto === 'proshel' && await obzor.count()) { await obzor.first().tap(); await p.waitForTimeout(2500); await kadr('karta_' + kto); }
    await c.close();
  }));
  return kadry;
}

/** На листе 1 кадр слева, если первый байт отпечатка чётный; на листе 2 наоборот. Судья видит только лист. */
const kadrSleva = (kadr, list) => (otpechatok(kadr)[0] % 2 === 0) === (list === 1);

async function listy(kadr, sopernik, kartinka, papka) {
  if (!Object.values(KARTINKI).includes(otpechatok(kartinka).toString('hex'))) throw Error('образец — только картинка Романа из tools/vid/kartinki.json');
  mkdirSync(papka, { recursive: true });
  await stol.setViewportSize({ width: 2000, height: 852 });
  for (const list of [1, 2]) {
    const [lev, prav] = kadrSleva(kadr, list) ? [kadr, sopernik] : [sopernik, kadr];
    const im = (f, stil = '') => `<img src="${dannye(f)}" style="height:852px;${stil}">`;
    await stol.setContent(`<body style="margin:0;background:#444;display:flex;gap:16px;width:max-content">${im(lev)}${im(kartinka, 'max-width:700px;object-fit:contain;outline:6px solid #fff')}${im(prav)}`);
    await stol.locator('body').screenshot({ path: join(papka, `list_${list}.png`) });
  }
  console.log(`  листы: ${papka}/list_1.png и list_2.png. Каждый отдай своему судье, вопрос — в tools/vid/README.md`);
}

/** Почему паспорт не годен для этого кадра; пустая строка — годен. */
async function izyan(put, bylo, stalo) {
  const p = JSON.parse(readFileSync(put, 'utf8')), f = n => join(dirname(put), n || '-');
  if (!existsSync(f(p.kadr)) || !existsSync(f(p.sopernik))) return 'нет файла кадра или соперника';
  if (!/^\d+\.jpg$/.test(p.kartinka || '') || !KARTINKI[p.kartinka]) return 'не названа картинка Романа (kartinka, список в tools/vid/kartinki.json)';
  if (await raznica(f(p.kadr), stalo) > POROG) return 'кадр в паспорте не с этого экрана: сними заново';
  if (!CHEJ.includes(p.chej)) return `«chej» — одно из: ${CHEJ.join('; ')}`;
  if (p.chej === 'прежний экран' && await raznica(f(p.sopernik), bylo) > POROG) return 'соперник назван прежним экраном, но это другая картинка';
  if (await raznica(f(p.kadr), f(p.sopernik)) <= POROG) return 'соперник и кадр — одна и та же картинка';
  for (const list of [1, 2]) {
    const s = (p.sudi || []).find(q => q.list === list);
    if (!s || !['левая', 'правая', 'равны'].includes(s.luchshe) || (s.pochemu || '').length < 20) return `нет ответа судьи по листу ${list} с причиной`;
    if (s.luchshe !== 'равны' && (s.luchshe === 'левая') !== kadrSleva(f(p.kadr), list)) return `судья ${list}: проиграл сопернику — ${s.pochemu}`;
  }
  return '';
}

const pasporta = papka => readdirSync(papka, { recursive: true }).map(String).filter(f => /(^|\/)vid_[^/]*\.json$/.test(f)).map(f => join(papka, f));

async function storozh(bylo, stalo, spisok) {
  let plokho = 0;
  for (const ekran of new Set([...Object.keys(bylo), ...Object.keys(stalo)])) {
    if (!stalo[ekran]) { console.log(`  ${ekran}: экрана больше нет, сравнивать нечего`); continue; }
    const r = bylo[ekran] ? await raznica(bylo[ekran], stalo[ekran]) : 100;
    if (r <= POROG) { console.log(`  ок ${ekran}: вид прежний (${r.toFixed(1)} % клеток)`); continue; }
    const svoi = spisok.filter(f => JSON.parse(readFileSync(f, 'utf8')).ekran === ekran), prichiny = [];
    let goden = '';
    for (const f of svoi) { const q = await izyan(f, bylo[ekran] || stalo[ekran], stalo[ekran]); if (!q) { goden = f; break; } prichiny.push(q); }
    if (goden) { console.log(`  ок ${ekran}: вид новый (${r.toFixed(0)} %), соперник не лучше — ${goden}`); continue; }
    plokho++;
    console.log(`  ПРОВАЛ test_L168: ${ekran}: вид новый (${r.toFixed(0)} % клеток), ${prichiny.join('; ') || 'паспорта вида нет'}. Кадр: ${stalo[ekran]}. Что делать: tools/vid/README.md`);
  }
  return plokho;
}

/** Настоящий брак 23.12: меню 3.0, эскиз и ответы двух слепых судей. Он обязан быть красным, исправленный ответ — зелёным. */
async function samoproverka(papka) {
  const put = join(papka, 'vid_menyu_3_0.json'), p = JSON.parse(readFileSync(put, 'utf8')), f = n => join(papka, n), kadr = f(p.kadr), prezhnij = f('prezhnij_dom.jpg');
  const proba = join(papka, 'vid_samoproverka.json'), oshibki = [];
  const zhdu = async (chto, pravka, krasnoe) => {
    writeFileSync(proba, JSON.stringify({ ...p, ...pravka }));
    if (!!(await izyan(proba, prezhnij, kadr)) !== krasnoe) oshibki.push(chto);
  };
  const horosho = [1, 2].map(list => ({ list, luchshe: kadrSleva(kadr, list) ? 'левая' : 'правая', pochemu: 'пример для самопроверки сторожа' }));
  try {
    await zhdu('меню 3.0, забракованное Романом, прошло', {}, true);
    await zhdu('исправный паспорт не принят', { sudi: horosho }, false);
    await zhdu('один судья вместо двух прошёл', { sudi: horosho.slice(0, 1) }, true);
    await zhdu('кадр с другого экрана прошёл', { sudi: horosho, kadr: 'prezhnij_dom.jpg' }, true);
    await zhdu('сравнение картинки с самой собой прошло', { sudi: horosho, sopernik: p.kadr }, true);
    await zhdu('паспорт без картинки Романа прошёл', { sudi: horosho, kartinka: '' }, true);
    await zhdu('чужая картинка под именем прежнего экрана прошла', { sudi: horosho, chej: 'прежний экран' }, true);
  } finally { rmSync(proba, { force: true }); }
  if (await raznica(prezhnij, kadr) <= POROG) oshibki.push('новое меню принято за прежний вид');
  oshibki.forEach(o => console.log('  ПРОВАЛ test_L168_samoproverka: ' + o));
  if (!oshibki.length) console.log('  ок test_L168_samoproverka: меню 3.0 и 5 испорченных паспортов дали красное, исправный прошёл');
  return oshibki.length;
}

const [chto, ...a] = process.argv.slice(2);
let kod = 0;
if (chto === 'listy') await listy(a[0], a[1], a[2], a[3]);
else if (chto === 'samoproverka') kod = await samoproverka(a[0]);
else if (chto === 'storozh') {
  const kuda = a[3] || 'out/vid', [bylo, stalo] = await Promise.all([snyat(a[0], join(kuda, 'bylo')), snyat(a[1], join(kuda, 'stalo'))]);
  kod = await storozh(bylo, stalo, pasporta(a[2]));
} else { console.log('команды: storozh, listy, samoproverka'); kod = 1; }
await b.close();
process.exit(kod ? 1 : 0);
