// test_svob_zhurnal_bez_nomera — номер приглашения «Вдвоём» не попадает в журнал игры (находка 02.01.2027: письма о боях лежат в открытой ветке logi,
// строка «партия» несла номер, которому там не место). Без браузера: читаем все файлы игры в этой папке,
// ни одна запись журнала OT.z(…) не берёт kod. Самопроверка: прежняя строка обязана быть пойманной. node proby/neon/svobodno/test_svob_zhurnal_bez_nomera.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const TUT = path.dirname(fileURLToPath(import.meta.url)), FAJLY = fs.readdirSync(TUT).filter(f => f.endsWith('.js') && !f.startsWith('test_')).sort(); // все файлы игры рядом
// запись журнала: от «OT.z(» до парной скобки; строки и шаблоны пропускаем целиком
const zapisi = t => { const o = []; for (let i = t.indexOf('OT.z('); i >= 0; i = t.indexOf('OT.z(', i + 1)) { let g = 0, j = i + 4, kav = ''; for (; j < t.length; j++) { const c = t[j]; if (kav) { if (c === '\\') j++; else if (c === kav) kav = ''; continue; } if (c === "'" || c === '"' || c === '`') { kav = c; continue; } if (c === '(') g++; else if (c === ')' && !--g) break; } o.push(t.slice(i, j + 1)); } return o; };
// берёт ли запись номер приглашения: имя kod вне строк ('…kod…' в тексте не в счёт)
const bezStrok = z => z.replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"/g, "''"), neset = z => /(^|[^\w.$])(kod|z0\.kod|q\.kod)\b|\.kod\b/.test(bezStrok(z));
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ок  ' : '  ПЛОХО  ') + t); if (!ok) plokho.push(t); };
let vsego = 0; for (const f of FAJLY) { const p = path.join(TUT, f); if (!fs.existsSync(p)) continue; const z = zapisi(fs.readFileSync(p, 'utf8')), s = z.filter(neset); vsego += z.length; if (s.length || f === 'onlajn.js') nado(!s.length, `${f}: записей журнала ${z.length}, с номером приглашения ${s.length}${s.length ? ' — ' + s[0].slice(0, 160) : ''}`); }
const BYLO = "OT.z('вдвоём', 'партия', rol === 'h' ? 'я хозяин' : 'я друг', 'код ' + kod, 'расклад ' + semya, 'поле ' + (plK ? (plNajti(plK) || {}).imya + ' ' + plK : 'из зерна'));";
nado(zapisi('x; ' + BYLO + ' y').length === 1 && neset(zapisi(BYLO)[0]), 'самопроверка: прежняя строка «партия … код» поймана');
nado(!neset("OT.z('сеть', 'код ответа', 'kod')"), 'самопроверка: слово kod внутри текста — не номер');
console.log(`паспорт: заказано файлов ${FAJLY.length}, записей журнала прочитано ${vsego}`); nado(vsego > 30, 'паспорт не пустой: записей журнала больше 30');
if (plokho.length) { console.log('ПРОВАЛ test_svob_zhurnal_bez_nomera: ' + plokho.length); process.exit(1); } console.log('ок test_svob_zhurnal_bez_nomera');
