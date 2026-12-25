// Чужой текст — только текст (АРИЗ design/neon_svobodno/chuzhoj_tekst_2312/ariz_chuzhoj_tekst.md): имя, счёт, поле, код и номер от «друга» не запускают код на моём телефоне.
// Чистка стоит в три слоя, каждый проверяем отдельно и все вместе:
// 1. Дороги письма (без браузера): ящик и прямая связь отдают игре текст без угловых скобок (razbor в svyaz.js), числа, списки и поле — прежними.
// 2. Память и ссылка (мимо письма): имя и номер друга лежат в памяти телефона и в ссылке «Добавь меня» с разметкой. Главный экран, «Вдвоём», «С кем играть» показывают их текстом (pokaz в druzya.js и esc в экранах).
// 3. Экраны сами (мимо письма и списка друзей): экрану «Вдвоём», списку «С кем играть» и плашке зова даём имя, код и номер с разметкой прямо в состояние (esc в ekran_dvoih.js и ekran_s_kem.js).
// 4. Две вкладки: «друг» подменяет во всех своих письмах (через ящик, напрямую и хранимых) имя, счёт, память пары (pa) и поле. Я вхожу по его ссылке (с ?i=), жду, играю, открываю меню, вижу его меню и просьбу, итог, главный экран,
//    его зов, список друзей; потом он входит по моей ссылке («привет» с pa), пока я на главном.
// Меню «вся сеть» (галочка sv_menyu, test_pom_galki) стоит вместо прежнего главного: имя друга в нём — в списке раздела «Вдвоём», у счёта и у клетки на сети. Эти три места проверяем из памяти, с состоянием прямо в меню и в игре вдвоём;
// там же весь документ меню и счёт пары: в письмах вместо чисел разметка, в меню обязаны стоять целые числа. Плашка зова встаёт поверх меню.
// Самопроверка: А — убрана только чистка экранов (esc): места из 2 и 3 обязаны пропустить разметку; Б — убраны все три слоя: в каждом месте из 4 обязана встать картинка друга, а где имя не режется — сработать его код;
// В — в main.js счёт пары снова отдаётся меню как лежит в памяти, без приведения к целым: код из счёта обязан сработать.
// Запуск: PW=…/playwright/index.mjs node test_svob_chuzhoj_tekst.mjs <адрес игры>; BEZ_SAMO=1 — без самопроверки.
import { EK, VDV, derzhat, vMenyu } from './most_ruka.mjs';
import { vkl } from './test_pom_galki.mjs';
// Без галочки sv_glavnyj стоит прежний дом: дверь во «Вдвоём» — кнопка, имя друга на ней — подпись aria-label.
const MENYU = vkl('sv_menyu'), DOM = !vkl('sv_glavnyj'), GLAV = DOM ? '#menu [data-m="drug"]' : VDV, MN = '.mn.gotovo:not(.zanyat):not([style*="display: none"])', VMN = [['имя в списке друзей', '.mn .druzya'], ['имя у счёта', '.mn .zag_v'], ['имя у клетки', '.mn .imya:not(.ya)']];
const pw = await import(process.env.PW), PL = pw.chromium || pw.default.chromium, U0 = process.argv[2] + '?svyaz=vkladki&test=1';
const ZLO = '<img src=x onerror=v=1>', ZID = 'zz"><img src=x onerror=v=1>'; let provalov = 0, vsego = 0;
const ok = (t, v, q = '') => { vsego++; if (!v) provalov++; console.log(`  ${v ? 'ок ' : 'ПЛОХО'} ${t}${v ? '' : ' — ' + JSON.stringify(q)}`); };

{ const S = await import('./svyaz.js'), P = await import('./pryamo.js'), pismo = { imya: ZLO, sch: [ZLO, 2], g: { h: [ZLO] }, n: -1.5, est: true, net: null }, chisto = m => m && !/[<>]/.test(JSON.stringify(m)) && m.imya.includes('img src=x') && m.sch[1] === 2 && m.n === -1.5 && m.est === true && m.net === null;
  const te = new TextEncoder(), tr = te.encode('t/x'), telo = [0, tr.length, ...tr, ...te.encode(JSON.stringify(pismo))], dl = [telo.length % 128 | (telo.length > 127 ? 128 : 0), ...(telo.length > 127 ? [telo.length >> 7] : [])]; let yashik = null, pryam = null;
  globalThis.WebSocket = class { constructor() { this.readyState = 1; setTimeout(() => this.onmessage({ data: new Uint8Array([0x30, ...dl, ...telo]).buffer }), 5); } send() {} close() {} };
  const s = S.svyaz({ url: '' }, 't/x', 't/y', m => { yashik = m; }, () => {}); await new Promise(r => setTimeout(r, 50)); s.zakryt(); ok('ящик: письмо пришло текстом, числа целы', chisto(yashik), yashik);
  const kan = { close() {} }; globalThis.RTCPeerConnection = class { createDataChannel() { return kan; } async createOffer() { return {}; } async setLocalDescription() { this.localDescription = { toJSON: () => ({}) }; } close() {} };
  const p = P.pryamo([], () => {}, m => { pryam = m; }, () => {}); p.pozvat(); await new Promise(r => setTimeout(r, 50)); kan.onmessage({ data: JSON.stringify(pismo) }); ok('прямая связь: письмо пришло текстом, числа целы', chisto(pryam), pryam); }

const b = await PL.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
// Слом для самопроверки: строка обязана быть в файле, иначе слом падает, а не молчит.
const ESC = [["const esc = s => String(s).replace(/[&<>\"]/g,", 'const esc = s => String(s).replace(/[]/g,']];
const LOM_EKR = { 'ekran_dvoih.js': ESC, 'ekran_s_kem.js': ESC, 'ekran_glavnyj.js': [["T('v_seti', { imya: esc(v.imya) })", "T('v_seti', { imya: v.imya })"]],
  'menyu/menyu.js': [["$('.zag_v .sch2').lastChild.textContent = d.imya", "$('.zag_v .sch2').lastChild.innerHTML = d.imya"], ['e.textContent = d.imya;', 'e.innerHTML = d.imya;'], ["c.querySelector('span').textContent = d.imya;", "c.querySelector('span').innerHTML = d.imya;"]] };
const LOM_SCHET = { 'main.js': [["schet: [0, 1].map(i => Math.max(0, Math.floor(+(((z.p || {})[d.id] || {}).s || [])[i]) || 0))", 'schet: ((z.p || {})[d.id] || {}).s || [0, 0]']] };
const LOM_VSE = { ...LOM_EKR, 'svyaz.js': [[".replace(/</g, '‹').replace(/>/g, '›')", '']], 'druzya.js': [["replace(/[<>\"']/g", 'replace(/[]/g']] };
const slomat = async (p, lom) => { for (const [f, z] of Object.entries(lom || {})) await p.route(q => q.pathname.endsWith('/svobodno/' + f), async r => { const o = await r.fetch(); let t = await o.text(); for (const [a, na] of z) { if (!t.includes(a)) throw Error('слом: нет строки в ' + f); t = t.replace(a, () => na); } await r.fulfill({ response: o, body: t }); }); };
const zhdi = (p, f, a = null, ms = 30000) => p.waitForFunction(f, a, { timeout: ms }).then(() => true, () => false), vid = (p, s, ms = 30000) => zhdi(p, s => { const v = window.__onlajn && window.__onlajn.LB.sost().vid; return !!v && s.split(' ').includes(v.s); }, s, ms);
// Место показа: что стоит текстом, сколько чужих картинок и обработчиков внутри, сработал ли код. После чтения счётчик кода обнуляем: следующее место отвечает за себя.
const mesto = async (p, M, imya, sel, { net = false, est = 'img src=x' } = {}) => { if (!net) await zhdi(p, ([s, e]) => { const q = document.querySelector(s); return !!q && (q.textContent.includes(e) || !!q.querySelector('img[src="x"]')); }, [sel, est], 8000); await p.waitForTimeout(400);
  M[imya] = await p.evaluate(([s, e, net]) => { const q = document.querySelector(s), r = { est: !!q && (net || q.textContent.includes(e)), t: q ? q.textContent.replace(/\s+/g, ' ').slice(0, 160) : null, img: q ? q.querySelectorAll('img[src="x"], [onerror]').length : 0, v: window.v || 0 }; window.v = 0; return r; }, [sel, est, net]); };
// Меню читает память пары без ?profil (у живых игроков его нет): в проверке отдаём ему запись своего игрока.
const PARA = () => { const pf = new URLSearchParams(location.search).get('profil'), g = Storage.prototype.getItem; if (pf) Storage.prototype.getItem = function (k) { return g.call(this, /neon_schet$/.test(k) ? k + pf : k); }; };
// Главный экран стоит: у меню — раздел «Вдвоём», где и живёт имя друга; у прежнего — его строка.
const glavnyj = async (p, ms = 15000) => { if (!MENYU) return p.waitForSelector(GLAV, { timeout: ms }); await p.waitForSelector(MN, { timeout: ms }); await p.waitForFunction(() => !document.querySelector('#zagruzka'), null, { timeout: ms }); await p.tap(MN + ' .taby [data-t="vdvoem"]'); await p.waitForSelector(MN + '[data-tab="vdvoem"] .vyzvat', { timeout: ms }); };
const mestaMenyu = async (p, M, chto) => { M[chto + 'vSeti'] = await zhdi(p, m => !!document.querySelector(m + '.vseti .druzya .chip u'), MN, 30000); for (const [im, sel] of VMN) await mesto(p, M, `${chto}меню, ${im}`, sel); await mesto(p, M, `${chto}меню целиком`, '.mn', { net: true }); };
const novyj = async () => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }); await c.addInitScript(() => { navigator.share = async o => { window.__slal = o; }; }); if (MENYU) await c.addInitScript(PARA); return c; };
const derzhiStroku = async (p, sel) => { const q = await (await p.waitForSelector(sel)).boundingBox(); await p.mouse.move(q.x + q.width / 2, q.y + q.height / 2); await p.mouse.down(); await p.waitForSelector('.dv.sk [data-k="ubrat"]', { timeout: 5000 }).catch(() => {}); await p.mouse.up(); };
const SK = '.dv.sk:not([hidden])';
// Хранимые письма вкладочной связи (маяк игры, записка «я тут»): копия игры пишет их в память с приставкой sv_, а svyaz.js → vkladki ищет без неё и не находит. Без маяка гость ждёт 0,8 с и считает ссылку мёртвой.
// В настоящем ящике хранимое письмо приходит сразу. Здесь показываем связи её же ключи без приставки — как это сделает починка vkladki.
const HRAN = () => { const k = Object.keys; Object.keys = o => o === window.localStorage ? k(o).map(x => x.replace(/^sv_/, '')) : k(o); };
// «Вдвоём» с главного экрана касанием. Новый главный экран грузится позже прежнего дома: при его галочке (метка glvk на теле) ждём его строку, а не кнопку прежнего дома под ним.
const vdvoem = async p => { const k = await vMenyu(p) ? '' : await p.waitForFunction(v => { const vidno = e => e && e.getClientRects().length > 0, s = document.querySelector('button[data-m="drug"]'); if (!window.__onlajn || !s) return false; return document.body.classList.contains('glvk') ? vidno(document.querySelector(v)) && v : vidno(s) && 'button[data-m="drug"]'; }, VDV, { timeout: 180000 }).then(h => h.jsonValue()); if (k) { await p.waitForTimeout(350); await p.click(k); } };
const pozvat = async p => { await vdvoem(p); await vid(p, 'D1 D2 D5', 15000); await p.waitForTimeout(400); await p.click(EK + ' [data-k="glav"]'); await p.waitForFunction(() => window.__slal && window.__onlajn.sost().kod, null, { timeout: 15000 }); return p.evaluate(() => window.__onlajn.sost().kod); };

// 2 и 3. Память, ссылка и сами экраны: одна вкладка, друга за ней нет.
async function pamyat(lom) { const c = await novyj(), V = await c.newPage(), osh = [], M = {}; V.on('pageerror', e => osh.push(e.message)); await slomat(V, lom);
  await V.addInitScript(([zlo, zid]) => { if (localStorage.getItem('neon_druzyav')) return; for (const k of ['neon_druzyav', 'neon_druzya']) localStorage.setItem(k, JSON.stringify([{ id: zid, im: 1, imya: zlo }])); /* второй ключ — для прежнего дома: он читает друзей без ?profil */ localStorage.setItem('s2d-hran:s2d-neon/u/' + zid + '/s', JSON.stringify({ v: 1, t: Date.now() })); }, [ZLO, ZID]);
  await V.goto(U0 + '&profil=v&drug_id=dobav1&imya=' + encodeURIComponent(ZLO)); await glavnyj(V, 60000);
  await V.evaluate(zid => new BroadcastChannel('s2d-neon').postMessage({ t: 's2d-neon/u/' + zid + '/s', m: { v: 1, t: Date.now() } }), ZID); // записка «я тут» без имени: имя остаётся тем, что лежит в памяти
  if (MENYU) await mestaMenyu(V, M, 'память: '); else if (DOM) { M.podpis = await zhdi(V, s => /img src=x/.test(document.querySelector(s).getAttribute('aria-label') || ''), GLAV, 10000); await mesto(V, M, 'память: прежний дом', '#menu', { net: true }); } else await mesto(V, M, 'память: главный экран, «… в сети»', VDV, { est: 'в сети' }); M.imena = await V.evaluate(() => window.__onlajn.DR.spisok().map(d => d.imya));
  await vdvoem(V); await vid(V, 'D3 D2 D4'); /* D4 — меню зовёт друга в сети сразу */ await mesto(V, M, 'память: «Вдвоём», имя друга', EK + ' .im');
  await V.tap(EK + ' [data-k="imya"]'); await V.waitForSelector(SK + ' .dr[data-k="drug"]'); await mesto(V, M, 'память и ссылка: «С кем играть», список', SK + ' .sp'); M.nomera = await V.evaluate(s => [...document.querySelectorAll(s + ' .dr[data-k="drug"]')].map(q => q.dataset.n), SK);
  await derzhiStroku(V, SK + ' .dr[data-k="drug"]'); await mesto(V, M, 'память: «С кем играть», строка «Убрать»', SK + ' .sp'); M.ubrat = await V.evaluate(s => (document.querySelector(s + ' [data-k="ubrat"]') || { dataset: {} }).dataset.n, SK);
  if (MENYU) { await V.tap(SK + ' [data-k="nazad"]'); await V.waitForSelector(EK + ' .im'); await V.waitForTimeout(400); await V.tap(EK + ' [data-k="nazad"]'); } else await V.evaluate(() => window.__onlajn.LB.zakryt());
  if (MENYU) { await V.waitForSelector(MN, { timeout: 15000 }); await V.waitForTimeout(500); await V.evaluate(([zlo, zid]) => { window.v = 0; window.__menyu.M.obnovit({ druzya: [{ imya: zlo, kod: zid, vSeti: true, schet: [1, 2] }] }); }, [ZLO, ZID]); for (const [im, sel] of VMN) await mesto(V, M, `меню само: ${im}`, sel); await V.evaluate(() => window.__menyu.M.obnovit(window.__menyu.sost())); }
  // экраны сами: те же файлы, что у игры, состояние даём руками
  await V.evaluate(async ([zlo, zid]) => { const [a, s] = await Promise.all(['ekran_dvoih.json', 'ekran_s_kem.json'].map(f => fetch(f).then(r => r.json()))), D = await import('./ekran_dvoih.js'), S = await import('./ekran_s_kem.js'), c = { yaz: 'ru', kasanie() {}, sorval() {} };
    const pered = new Set(document.querySelectorAll('.dv')), nov = () => [...document.querySelectorAll('.dv')].find(q => !pered.has(q) && !q.id);
    const E = D.sozdat({ ...c, K: a }); nov().id = 'prE'; const N = S.sozdat({ ...c, K: s }); nov().id = 'prN'; const P = S.plashka({ ...c, K: s });
    const st = (s, d = {}) => ({ s, imya: zlo, kod: zlo, schet: [1, 2], pole: { doma: [] }, polya: [], iskry: null, oboim: false, igra: null, bez_imeni: false, ...d });
    window.__pr = { dv: (s, d) => { N.zakryt(); E.vid(st(s, d)); }, sk: () => { E.zakryt(); N.vid({ druzya: [{ id: zid, imya: zlo, v: 1, schet: [1, 2] }], imya: zlo + '"', kod: null }); }, pl: k => { N.zakryt(); P.vid(k, zlo); }, stop: () => { P.snyat(); E.zakryt(); N.zakryt(); } }; }, [ZLO, ZID]);
  for (const [s, d, sel, im] of [['D3', {}, '.im', 'имя друга'], ['D7', {}, '.zh', '«Ждём: имя»'], ['D9', {}, '.zh', '«Ждём: имя» по ссылке'], ['D1', {}, '.pd', 'код'], ['D5', {}, '.kd', 'код под кнопкой'], ['D9', { znachok: true }, '.pd', 'код для значка']]) { await V.evaluate(([s, d]) => window.__pr.dv(s, d), [s, d]); await mesto(V, M, `экран «Вдвоём» сам, ${s}: ${im}`, '#prE ' + sel); }
  await V.evaluate(() => window.__pr.sk()); await mesto(V, M, 'экран «С кем играть» сам: имя, счёт, номер', '#prN .sp'); M.nomerSam = await V.evaluate(() => (document.querySelector('#prN .dr[data-k="drug"]') || { dataset: {} }).dataset.n); M.moe = await V.evaluate(() => { const q = document.querySelector('#prN .mim'); return q ? { znach: q.value, lishnih: q.getAttributeNames().filter(n => /^on|^x$/.test(n)).length } : null; });
  for (const k of ['zovet', 'zhdet', 'zval']) { await V.evaluate(k => window.__pr.pl(k), k); await mesto(V, M, `плашка сама: ${k}`, '.pzv'); }
  await V.evaluate(() => window.__pr.stop()); M.vsego = await V.evaluate(() => ({ img: document.querySelectorAll('img[src="x"], [onerror]').length, v: window.v || 0 })); await c.close(); return { M, osh }; }

// Счёт пары в памяти: меню показывает его само, мимо чистки schet.js, поэтому проверяем так же, как имя, — с разметкой в записи.
async function schetPamyat(lom) { const c = await novyj(), p = await c.newPage(); await slomat(p, lom); await p.addInitScript(([zlo]) => { if (localStorage.getItem('neon_druzyav')) return; localStorage.setItem('neon_druzyav', JSON.stringify([{ id: 'dv', im: 1, imya: 'Давид' }])); localStorage.setItem('neon_schetv', JSON.stringify({ posl: 'dv', dv: [1, 2], p: { dv: { s: [zlo, 2], t: Date.now(), v: 0, po: [], b: [] } } })); }, [ZLO]);
  await p.goto(U0 + '&profil=v'); await glavnyj(p, 60000); await p.waitForTimeout(600); const r = await p.evaluate(() => { const q = document.querySelector('.mn .zag_v'); return { t: q.textContent, cifry: (q.querySelector('b') || { textContent: '' }).textContent, img: document.querySelectorAll('img[src="x"], [onerror]').length, v: window.v || 0 }; }); await c.close(); return r; }

// 4. Две вкладки: А — «друг» с подменой писем, Б — честный игрок; что он увидел, возвращаем.
async function vdvoyom(lom) { const c = await novyj(); await c.addInitScript(HRAN); const A = await c.newPage(), B = await c.newPage(), osh = [], M = {}, shag = t => { M.shag = t; }; B.on('pageerror', e => osh.push(e.message)); await slomat(B, lom); try {
  await A.addInitScript(zlo => { const post = BroadcastChannel.prototype.postMessage, isp = o => { if (!o || typeof o !== 'object') return; for (const k of Object.keys(o)) { if (k === 'imya') o[k] = zlo; else if (k === 'schet' || k === 'sch') o[k] = [zlo, zlo];
      else if (k === 'pa' && o[k] && typeof o[k] === 'object') Object.assign(o[k], { s: [zlo, zlo], vs: [zlo, zlo], b: [[zlo, 1, 0], [7, zlo, 0], ...(o[k].b || [])], po: [...(o[k].po || []), zlo] }); else isp(o[k]); }
      if (o.t === 'lb' && sessionStorage.getItem('zloPole')) { o.pole = zlo; o.tri = [zlo, zlo, zlo]; } };
    BroadcastChannel.prototype.postMessage = function (d) { d = JSON.parse(JSON.stringify(d)); isp(d); window.__poslal = (window.__poslal || 0) + 1; return post.call(this, d); };
    const si = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (String(k).includes('s2d-hran:')) try { const d = JSON.parse(v); isp(d); v = JSON.stringify(d); window.__hranil = (window.__hranil || 0) + 1; } catch (_) {} return si.call(this, k, v); }; // хранимое письмо (записка «я тут» с именем) новый слушатель берёт из памяти: подменяем и его
    const send = RTCDataChannel.prototype.send; RTCDataChannel.prototype.send = function (s) { if (typeof s === 'string') try { const d = JSON.parse(s); isp(d); s = JSON.stringify(d); window.__pryamo = (window.__pryamo || 0) + 1; } catch (_) {} return send.call(this, s); }; }, ZLO); // прямая связь идёт мимо ящика: подменяем и её
  const vBoyu = () => { const s = window.__onlajn && window.__onlajn.sost(); return s && s.igra && s.tik > 30; }, glav = p => p.tap(EK + ' [data-k="glav"]'), menuOtkr = p => zhdi(p, () => document.querySelector('#menu').classList.contains('pzd'), null, 8000);
  // я гость: вхожу по ссылке друга, в ссылке ?i= с разметкой
  shag('вход по ссылке друга');   await A.goto(U0 + '&profil=a'); const kod = await pozvat(A); for (let i = 0; i < 3 && !M.vstrecha; i++) { await B.goto(U0 + '&profil=b&drug=' + kod + '&i=' + encodeURIComponent(ZLO)); M.vstrecha = await vid(B, 'D6', i < 2 ? 12000 : 60000) && await vid(A, 'D6'); } // вкладочная связь не хранит маяк: медленная вкладка хозяина — и ссылка «устарела»; тогда друг открывает её ещё раз
  await mesto(B, M, '«Вдвоём»: имя друга у его сети', EK + ' .im');
  await A.evaluate(() => sessionStorage.setItem('zloPole', '1')); M.poleDoshlo = await zhdi(B, () => { const L = window.__onlajn.LB.sost().V.L; return !!L && /img src=x/.test(L.pole) && /img src=x/.test(String(L.tri)); }, null, 8000); await mesto(B, M, '«Вдвоём»: поле и три поля с разметкой', EK, { net: true });
  await A.evaluate(() => sessionStorage.removeItem('zloPole')); await zhdi(B, () => !/img src=x/.test(window.__onlajn.LB.sost().V.L.pole), null, 8000);
  await glav(B); await vid(B, 'D7'); await mesto(B, M, '«Вдвоём»: «Ждём: имя»', EK + ' .zh'); await vid(A, 'D8'); await A.waitForTimeout(300); await glav(A); M.boj = await zhdi(A, vBoyu, null, 60000) && await zhdi(B, vBoyu, null, 60000);
  // меню в бою: моё, его, его просьба о поле
  shag('меню в бою');   await B.tap('#pz'); await menuOtkr(B); await mesto(B, M, 'меню в бою: открыл я', '#menu', { net: true }); await B.tap('[data-m="d_dalshe"]'); await zhdi(B, () => !window.__onlajn.sost().stoit, null, 10000);
  await A.tap('#pz'); await menuOtkr(B); await mesto(B, M, 'меню в бою: открыл друг', '#menu'); await A.tap('[data-m="mn_pole"]'); await B.waitForSelector('[data-m="mn_net"]', { timeout: 8000 }).catch(() => {}); await mesto(B, M, 'меню в бою: друг просит другое поле', '#menu'); await B.tap('[data-m="mn_net"]');
  await zhdi(A, () => window.__onlajn.sost().igra && !window.__onlajn.sost().stoit, null, 10000); await A.tap('#pz'); await derzhat(A, 'mn_sdayus');
  // итог: счёт на «Вдвоём» после боя
  shag('итог');   M.itog = await vid(B, 'P2', 60000); await B.waitForTimeout(900); await mesto(B, M, 'после боя: «Вдвоём» со счётом', EK, { net: true });
  M.schet = await B.evaluate(s => ({ cifry: [...document.querySelectorAll(s + ' .cf')].map(q => q.textContent), sch: window.__onlajn.sost().schet, pamyat: JSON.parse(localStorage.getItem('neon_schetb') || '{}') }), EK);
  // главный экран: друг в сети
  shag('главный экран');   await B.tap(EK + ' [data-k="nazad"]'); await glavnyj(B); await A.bringToFront(); await A.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); /* друг шлёт записку «я тут» сейчас, а не раз в минуту */ await B.bringToFront(); if (MENYU) { await mestaMenyu(B, M, 'главный: '); M.schetMenyu = await B.evaluate(() => document.querySelector('.mn .sch2 b').textContent); } else if (DOM) await mesto(B, M, 'главный: прежний дом', '#menu', { net: true }); else await mesto(B, M, 'главный экран: «имя в сети»', VDV, { est: 'в сети' });
  // плашка: друг зовёт
  shag('плашка зова');   await vid(A, 'B1', 60000); await A.waitForTimeout(300); await glav(A); await mesto(B, M, 'плашка: друг зовёт', '.pzv'); M.podPlashkoj = !MENYU || await B.evaluate(m => !!document.querySelector(m), MN); await B.tap('.pzv [data-k="ne_sejchas"]').catch(() => {});
  // «С кем играть»: список и строка «Убрать»
  shag('«С кем играть»');   await vdvoem(B); await vid(B, 'D3 D2 D4'); await B.tap(EK + ' [data-k="imya"]'); await B.waitForSelector(SK + ' .dr[data-k="drug"]'); await mesto(B, M, '«С кем играть»: список друзей', SK + ' .sp'); await derzhiStroku(B, SK + ' .dr[data-k="drug"]'); await mesto(B, M, '«С кем играть»: строка «Убрать»', SK + ' .sp'); await B.tap(SK + ' [data-k="ostavit"]').catch(() => {});
  // я хозяин: моя ссылка у друга, я на главном — он входит с «приветом» и памятью пары
  shag('друг входит по моей ссылке');   await B.tap(SK + ' [data-k="novyj"]'); await vid(B, 'D1'); await B.waitForTimeout(400); await glav(B); await vid(B, 'D5'); const kod2 = await B.evaluate(() => window.__onlajn.sost().kod); await B.tap(EK + ' [data-k="nazad"]'); await glavnyj(B);
  await A.goto(U0 + '&profil=a&drug=' + kod2); await mesto(B, M, 'плашка: друг ждёт по моей ссылке', '.pzv'); await B.tap('.pzv [data-k="igrat"]').catch(() => {}); const U2 = U0 + '&profil=a&drug=' + kod2; M.hozyain = await vid(B, 'D6 P1 P2', 6000) || (await A.goto(U2), await vid(B, 'D6 P1 P2', 30000)); /* я выиграл прошлый бой: поле выбирает друг; друг не дождался маяка — открывает ссылку ещё раз */ await mesto(B, M, '«Вдвоём» хозяином: имя друга', EK + ' .im');
  M.konec = await B.evaluate(() => { const L = window.__onlajn.LB.sost(); return { ekr: L.ekr, vid: L.vid && [L.vid.s, L.vid.stroka], zov: !!L.zov, stuk: !!L.stuk, pl: !!document.querySelector('.pzv') }; }); M.schet2 = await B.evaluate(() => JSON.parse(localStorage.getItem('neon_schetb') || '{}')); M.druzya = await B.evaluate(() => window.__onlajn.DR.spisok().map(d => d.imya));
  M.vsego = await B.evaluate(() => ({ img: document.querySelectorAll('img[src="x"], [onerror]').length, v: window.v || 0 })); M.poslal = await A.evaluate(() => window.__poslal || 0); M.pryamo = await A.evaluate(() => window.__pryamo || 0); M.hranil = await A.evaluate(() => window.__hranil || 0); return { M, osh }; } catch (e) { e.message = `шаг «${M.shag}»: ${e.message.split('\n')[0]}`; throw e; } finally { await c.close(); } }

const mesta = M => Object.entries(M).filter(([, q]) => q && typeof q === 'object' && 'img' in q && 'est' in q), cel = x => Number.isInteger(x) && x >= 0, chislaLi = z => Object.entries(z).every(([k, q]) => k === 'posl' || (k === 'p' ? Object.values(q).every(p => p.s.every(cel) && p.b.every(e => e.every(Number.isInteger))) : Array.isArray(q) && q.every(cel)));
const chestno = (r, chto) => { for (const [im, q] of mesta(r.M)) ok(`${im}: текстом, без картинок и кода`, q.est && !q.img && !q.v, q); ok(`${chto}: во всём документе чужих картинок и обработчиков нет, код не запускался`, r.M.vsego && !r.M.vsego.img && !r.M.vsego.v, r.M.vsego); ok(`${chto}: ошибок страницы нет`, !r.osh.length, r.osh); };

const p = await pamyat(null); chestno(p, 'память и экраны'); ok('проверено мест показа в памяти и экранах', mesta(p.M).length === (MENYU ? 20 : 14), mesta(p.M).map(q => q[0]));
ok('список друзей отдаёт имена без угловых скобок и кавычек', p.M.imena.length === 2 && p.M.imena.every(s => !/[<>"']/.test(s) && /img src=x/.test(s)), p.M.imena);
ok('номер друга с разметкой цел в атрибуте, наружу не вышел', p.M.nomera.includes(ZID) && p.M.ubrat === ZID && p.M.nomerSam === ZID, [p.M.nomera, p.M.ubrat, p.M.nomerSam]);
ok('своё имя с кавычкой осталось значением поля', !!p.M.moe && p.M.moe.znach.includes(ZLO + '"') && !p.M.moe.lishnih, p.M.moe);

const r = await vdvoyom(null); chestno(r, 'игра вдвоём'); ok('проверено мест показа в игре вдвоём', mesta(r.M).length === (MENYU ? 16 : 13), mesta(r.M).map(q => q[0]));
ok('друг прислал подменённые письма, встреча, бой и итог состоялись', r.M.poslal > 3 && r.M.vstrecha && r.M.boj && r.M.itog && r.M.hozyain, { poslal: r.M.poslal, vstrecha: r.M.vstrecha, boj: r.M.boj, itog: r.M.itog, hozyain: r.M.hozyain, konec: r.M.konec });
ok('поле и три поля с разметкой дошли до меня текстом', r.M.poleDoshlo, r.M.poleDoshlo);
ok('итог: счёт на экране — цифры, в игре и в памяти — целые числа', r.M.schet.cifry.length === 2 && r.M.schet.cifry.every(s => /^\d+$/.test(s)) && r.M.schet.sch.every(cel) && r.M.schet.sch.join() === '1,0' && chislaLi(r.M.schet.pamyat) && chislaLi(r.M.schet2), [r.M.schet, r.M.schet2]);
ok('имя друга с разметкой в списке — текст без скобок', r.M.druzya.length > 0 && r.M.druzya.every(s => !/[<>"']/.test(s)) && r.M.druzya.some(s => /img src=x/.test(s)), r.M.druzya);

if (DOM && !MENYU) ok('прежний дом: имя друга с разметкой — подпись кнопки «Вдвоём», текстом', p.M.podpis);
if (MENYU) { ok('меню показало друга в сети — и из памяти, и в игре вдвоём; плашка зова встала поверх меню', p.M['память: vSeti'] && r.M['главный: vSeti'] && r.M.podPlashkoj, [p.M['память: vSeti'], r.M['главный: vSeti'], r.M.podPlashkoj]);
  ok('счёт в меню после боя — целые числа, хотя друг слал вместо них разметку', r.M.schetMenyu === '1 : 0', r.M.schetMenyu);
  const s = await schetPamyat(); ok('память: меню, счёт пары с разметкой в записи — целые числа, кода и картинок нет', s.t.includes('Давид') && s.cifry === '0 : 2' && !s.img && !s.v, s); }

if (!process.env.BEZ_SAMO) {
  const sp = await pamyat(LOM_EKR).catch(e => ({ upal: e.message, M: {} })), REZ = /D3|D7|D9: «Ждём|меню само: имя у/, sami = M => mesta(M).filter(([im]) => /^(экран|плашка|меню само)/.test(im)); // три места меню рисуются разом, сработавший код засчитан первому из них; имя на «Вдвоём» режется до 12 знаков: картинка встаёт, код в неё не влезает
  const slepyeP = sami(sp.M).filter(([im, q]) => !(q.img > 0 && (REZ.test(im) || q.v === 1))).map(q => q[0]);
  ok('самопроверка А: без чистки экранов каждый экран сам пропускает разметку, а где текст не режется — и код', !sp.upal && sami(sp.M).length === (MENYU ? 13 : 10) && !slepyeP.length, sp.upal || [slepyeP, sp.M]);
  ok('самопроверка А: без чистки экранов номер друга из памяти выходит из атрибута', !sp.upal && sp.M['память и ссылка: «С кем играть», список'].img > 0 && sp.M['память: «С кем играть», строка «Убрать»'].img > 0, sp.upal || sp.M);
  const sv = await vdvoyom(LOM_VSE).catch(e => ({ upal: e.message, M: {} })), NET = /поле и три поля|открыл я|со счётом|меню целиком|прежний дом/, REZ2 = /«Вдвоём»|меню в бою|меню, имя у/, pis = M => mesta(M).filter(([im]) => !NET.test(im));
  const slepye = pis(sv.M).filter(([im, q]) => !(q.img > 0 && (REZ2.test(im) || q.v === 1))).map(q => q[0]);
  ok('самопроверка Б: без чистки в каждом месте встаёт картинка друга, а где имя не режется — срабатывает его код', !sv.upal && pis(sv.M).length === (MENYU ? 12 : DOM ? 9 : 10) && !slepye.length, sv.upal || [slepye, sv.M]);
  if (MENYU) { const l = await schetPamyat(LOM_SCHET).catch(e => ({ upal: e.message })); ok('самопроверка В: счёт пары без приведения к целым ставит в меню картинку и запускает код', !l.upal && l.t.includes('Давид') && l.img > 0 && l.v === 1, l.upal || l); }
}
await b.close(); console.log(`ПАСПОРТ: 2 дороги письма, ${mesta(p.M).length} мест в памяти и экранах, ${mesta(r.M).length} мест в игре вдвоём с подменой (писем через ящик ${r.M.poslal}, напрямую ${r.M.pryamo}, хранимых ${r.M.hranil}); проверок ${vsego}, провалов ${provalov}`); console.log(provalov ? 'ПРОВАЛ test_svob_chuzhoj_tekst' : 'ок test_svob_chuzhoj_tekst'); process.exit(provalov ? 1 : 0);
