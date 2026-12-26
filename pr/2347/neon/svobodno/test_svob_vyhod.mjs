// test_svob_vyhod: журнал пишет, на каком экране и после чего игрок ушёл (design/neon_svobodno/ariz_vyhod_2212.md).
// Без браузера: телефон подставной (localStorage, document, связь между «вкладками»), ящик подставной — в сеть тест не ходит.
// Нормы: 1) игру свернули — письмо «выход» ушло в трубку …/<время>/vyhod с экраном, итогом и секундами после партии;
// 2) запись лежит в своей коробке (не в запасе партий), пока сборщик не ответил «получил»;
// 3) сама запись связь не открывает; один заход — одна запись; закрытие (два события подряд) пишет один раз; заходов не больше vyhod_max;
// 4) письмо партии несёт номер захода; 5) разбор: раздел «Уходы» считает последний «выход» захода и заходы без письма;
// 6) крючки main.js на месте. Самопроверка: posylka.vyhod = false обязано дать красное по норме 1.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { kodMain } from './kod_main.mjs';
const D = JSON.parse(fs.readFileSync(new URL('./neon.json', import.meta.url))), plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
// подставной телефон
const mem = new Map(), slush = {}; let skryt = false;
globalThis.localStorage = { getItem: k => mem.has(k) ? mem.get(k) : null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k), key: i => [...mem.keys()][i], get length() { return mem.size; } };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'test', webdriver: false }, configurable: true });
globalThis.location = { search: '' }; globalThis.window = { addEventListener: (k, f) => { (slush[k] ||= []).push(f); }, removeEventListener() {} };
globalThis.document = { get hidden() { return skryt; }, addEventListener: (k, f) => { (slush[k] ||= []).push(f); } };
const svernut = () => { skryt = true; for (const f of slush.visibilitychange || []) f(); }, razvernut = () => { skryt = false; for (const f of slush.visibilitychange || []) f(); }, zhdat = ms => new Promise(r => setTimeout(r, ms));
const { sozdatPosylku, vyhodPismo, TRUBKA } = await import('./posylka.js'), { estVPapke } = await import('../logi_sbor.mjs'), { uhody, prochitatUhody } = await import('../logi_razbor.mjs');
const yashchik = new BroadcastChannel('s2d-neon'), pisma = []; yashchik.onmessage = e => pisma.push([e.data.t, e.data.m]);
const telefon = (posylka, zahod) => { mem.clear(); mem.set('neon_zahodov', String(zahod)); mem.set('neon_doigral', '9'); /* письма «сыграл 1, 2, 5 боёв» проверяет test_svob_otzyv */ for (const k of Object.keys(slush)) delete slush[k]; skryt = false; pisma.length = 0;
  return sozdatPosylku({ D: { ...D, versiya: 999, posylka }, Q: new Map([['posylka', 'test'], ['svyaz', 'vkladki']]), OT: { spisok: () => [], oshibok: () => 0 } }); };
const K = { ...D.posylka, zhdat_s: 0.3, start_s: 99 }, vyh = () => pisma.filter(([t]) => t.endsWith('/vyhod'));

// 1. Свернули на итоге после победы: запись едет той же связью, что и пачка партий
let PS = telefon(K, 3), gde = { ekran: 'itog', knopka: 'igrat', ur: '1.2', itog: 1, brosil: false, posle_s: 4.4, partij: 2, boj_s: 0 };
PS.vyhodKto(() => gde);
const p = PS.partiya({ n: 5, ur: '1.2', itog: 1, dlit: 40, kasaniy: 9 }, null);
nado(p && p.zahod === 3, `письмо партии несёт номер захода (${p && p.zahod})`);
svernut(); await zhdat(150);
const v1 = vyh();
nado(v1.length === 1 && new RegExp(`^${TRUBKA}_test/[^/]+/\\d{13}/vyhod$`).test(v1[0][0]), `игру свернули — одно письмо «выход» в трубке …/<время>/vyhod (${v1.length})`);
const m1 = v1[0] && v1[0][1] || {};
nado(m1.vid === 'vyhod' && m1.ekran === 'itog' && m1.itog === 1 && m1.posle_s === 4 && m1.partij === 2 && m1.n === 3 && m1.knopka === 'igrat' && m1.ur === '1.2', `в письме экран, итог, секунды после партии, заход: ${JSON.stringify(m1)}`);
nado(pisma.some(([t]) => /\/\d{13}$/.test(t)), 'той же связью ушло и письмо партии');
// 2. Своя коробка и ответ сборщика
nado(PS.vyhody().length === 1 && !PS.zapas().some(z => z[1].vid === 'vyhod'), 'запись «выход» лежит в своей коробке, в запасе партий её нет');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vyh-')), dir = path.join(tmp, m1.id); fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, `${m1.t}_vyhod.json`), JSON.stringify(m1)); fs.writeFileSync(path.join(dir, `${p.t}.json`), JSON.stringify(p)); fs.writeFileSync(path.join(dir, `${m1.t + 5}_hod1.json`), '{}');
const est = estVPapke(dir);
nado(est.includes(m1.t) && est.includes(p.t) && !est.includes(m1.t + 5), `сборщик называет полученными партию и «выход», «первый ход» — нет: он в запасе не лежит (${est.length})`);
razvernut(); PS.partiya({ n: 6, ur: '1.3', itog: 2, dlit: 30, kasaniy: 5 }, null); yashchik.postMessage({ t: `${TRUBKA}_ok_test/${m1.id}`, m: { est } }); svernut(); await zhdat(200);
nado(PS.vyhody().length === 1 && PS.vyhody()[0].t !== m1.t, 'после ответа «получил» первая запись ушла из коробки, осталась новая того же захода');
// 3. Сворачивания без партий связь не открывают; один заход — одна запись; закрытие (два события) пишет один раз
PS = telefon(K, 1); let ekr = 'boj'; PS.vyhodKto(() => ({ ekran: ekr, boj_s: 12.6, partij: 0, posle_s: -1 }));
for (let i = 0; i < 6; i++) { svernut(); razvernut(); await zhdat(3); } await zhdat(100);
nado(pisma.length === 0 && PS.vyhody().length === 1, `шесть сворачиваний без партий — связь не открыта, писем 0, запись одна (${pisma.length}, ${PS.vyhody().length})`);
svernut(); ekr = 'pauza'; for (const f of slush.pagehide || []) f();
const z3 = PS.vyhody()[0];
nado(z3.ekran === 'boj' && z3.boj_s === 13 && z3.itog === 0 && z3.posle_s === -1, `закрыли посреди боя: после сворачивания пришло закрытие, экран остался «boj» (${z3.ekran})`);
for (let n = 2; n <= K.vyhod_max + 2; n++) { mem.set('neon_zahodov', String(n)); razvernut(); svernut(); } // заходов на два больше, чем мест в коробке
nado(PS.vyhody().length === K.vyhod_max && PS.vyhody().at(-1).n === K.vyhod_max + 2 && PS.vyhody()[0].n === 3, `записей разных заходов не больше vyhod_max (${PS.vyhody().length})`);
const zap0 = PS.zapas().length; PS.partiya({ n: 1, ur: '1.1', itog: 1, dlit: 20, kasaniy: 3 }, null); razvernut(); svernut(); await zhdat(150);
nado(vyh().length === K.vyhod_max && PS.zapas().length === zap0 + 1, `связь открылась из-за партии — уехали все записи «выход» (${vyh().length})`);
nado(vyhodPismo({ ekran: 'x'.repeat(99), knopka: 'y'.repeat(99), ur: 'z'.repeat(99) }).ekran.length === 12 && vyhodPismo({ dvoe: 1 }).dvoe === true && !('dvoe' in vyhodPismo({})), 'длинные строки обрезаны; метка «вдвоём» только когда она есть');
// Самопроверка: галочка выключена — записи и письма нет
PS = telefon({ ...K, vyhod: false }, 1); PS.vyhodKto(() => gde); PS.partiya({ n: 1, ur: '1.1', itog: 1, dlit: 20, kasaniy: 3 }, null); svernut(); await zhdat(150);
const samo = vyh().length === 0 && PS.vyhody().length === 0; console.log((samo ? '  ok  ' : '  ПРОВАЛ  ') + 'самопроверка: posylka.vyhod = false — письма «выход» нет, норма 1 красная'); if (!samo) plokho.push('самопроверка');
// 5. Разбор
const P2 = path.join(tmp, 'r'), pis = (id, t, o) => { fs.mkdirSync(path.join(P2, id), { recursive: true }); fs.writeFileSync(path.join(P2, id, `${t}_vyhod.json`), JSON.stringify(vyhodPismo({ id, t, ...o }))); };
pis('aaaaaaaa', 1700000000001, { n: 1, ekran: 'dom', itog: 1, posle_s: 3, partij: 1 }); pis('aaaaaaaa', 1700000000002, { n: 1, ekran: 'itog', itog: 1, posle_s: 9, partij: 2 });
pis('bbbbbbbb', 1700000000003, { n: 1, ekran: 'itog', itog: 1, posle_s: 5, partij: 3 }); pis('bbbbbbbb', 1700000000004, { n: 7, ekran: 'boj', itog: 2, posle_s: 60, partij: 4, boj_s: 20 });
const tekst = uhody(prochitatUhody(P2), [{ id: 'cccccccc', t: 1, m: { zahod: 1, itog: 1 } }, { id: 'cccccccc', t: 2, m: { zahod: 1, itog: 2 } }, { id: 'aaaaaaaa', t: 1600000000000, m: { zahod: 1, itog: 2 } }, { id: 'bbbbbbbb', t: 1700000000009, m: { zahod: 7, itog: 2 } }]);
nado(/Заходов с письмом «выход»: 2, телефонов 2/.test(tekst) && /Первые 2 захода телефона \(2\): itog · победа: 2 \(100 %\)/.test(tekst.replace(/\u00a0/g, ' ')), 'разбор: последний «выход» каждого захода, новички отдельно');
nado(/без письма «выход»[^\n]*: 2 — победа 0, поражение 2, бросил 0/.test(tekst), 'разбор: заход без письма и заход, где партия позже письма, видны по последней партии');
nado(/ушли посреди боя: 0/.test(tekst), 'разбор: устаревшее письмо «бой» в счёт не идёт');
// 6. Крючки main.js
const M = kodMain();
for (const [k, t] of [['PS.vyhodKto(() => ({ ekran:', 'main.js рассказывает, где игрок'], ['vyhKonec(S.itog, false); zapisat(false);', 'конец партии отмечен'], ['if (brosil && LG.idet()) vyhKonec(0, true);', 'брошенная партия отмечена'], ['if (ON.idet()) { vyhKonec(S.itog, false);', 'конец партии с другом отмечен'], ["sessionStorage.getItem('neon_vyh')", 'счёт захода переживает перезагрузку вкладки'], ['if (k) vyhKn = k;', 'последняя кнопка меню запомнена']]) nado(M.includes(k), t);
nado(D.posylka.vyhod === true && D.posylka.vyhod_max > 0, `числа в neon.json: vyhod ${D.posylka.vyhod}, vyhod_max ${D.posylka.vyhod_max}`);
yashchik.close(); fs.rmSync(tmp, { recursive: true, force: true });
console.log(`ПАСПОРТ svob_vyhod: заказано — письмо «выход» при сворачивании, своя коробка и ответ сборщика, не больше ${D.posylka.vyhod_max} заходов в коробке, раздел «Уходы»; вышло — писем «выход» в первом случае ${v1.length}, экран «${m1.ekran}», после победы через ${m1.posle_s} с, провалов ${plokho.length}`);
if (plokho.length) { console.log('ПРОВАЛ: svob_vyhod — ' + plokho.join('; ')); process.exit(1); }
console.log('svob_vyhod: ок'); process.exit(0);
