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
  shtorka: ['--blok', B5, '--kasanie_kl', '5.1'], set: ['--blok', B5, '--vid', 'set'], vdvoem: ['--kasanie_tx', 'Вдвоём'] };
fs.mkdirSync('out/bez_slov', { recursive: true });
const BUKVA = /[A-Za-zА-Яа-яЁё]/;
const slova = j => [...j.dom, ...j.holst].flatMap(t => t.split(/\s+/)).filter(w => BUKVA.test(w));
function snyat(imya, arg, nemoe) {
  const f = `out/bez_slov/${imya}${nemoe ? '' : '_vykl'}`;
  return new Promise(ok => execFile('node', [path.join(DIR, 'kadr.mjs'), '--url', URL0, '--dpr', '1', '--out', f + '.png', '--slova', f + '.json', '--opyty', JSON.stringify({ nemoe: nemoe ? 'vkl' : 'vykl' }), ...arg],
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
const s = await snyat('pole1', EKRANY.pole1, false), ws = s.j ? slova(s.j) : [];
nado(ws.length > 0, `самопроверка: с выключенной «Без слов» на поле в 1 с сторож видит слова (${ws.length}: ${ws.slice(0, 6).join(' ')})`);
if (process.env.ZAPISAT) console.log('новые пороги: ' + JSON.stringify(novye));
console.log(`паспорт: заказано экранов ${imena.length} с «Без слов» + 1 самопроверка; снято ${Object.values(itog).filter(r => r.j).length}; слов всего ${Object.values(novye).reduce((a, b) => a + b, 0)}; провалов ${plokho.length}`);
process.exit(plokho.length ? 1 : 0);
