// Пробный механический перенос участка main.js в модуль-фабрику (способ «G-доступ»). Пишет ТОЛЬКО в папку вывода.
// node perenos.mjs <участок|группа> <имя_модуля.js> <папка вывода> [путь main.js]
// В выводе: main.js (участок заменён вызовом фабрики), <модуль>, otchet.txt (числа правки).
process.env.REZKA_LIB = '1';
import { writeFileSync, mkdirSync } from 'node:fs';
const [q, modul, out] = process.argv.slice(2, 5); process.argv.splice(2, 3);
const { top, refs, stUch, ast, src } = await import('./analiz.mjs');
const { GRUPPY } = await import('./uchastki.mjs');
const U = new Set(GRUPPY[q] || [q]), inU = u => U.has(u);
const stIn = ast.body.map((n, i) => inU(stUch[i])); const i0 = stIn.indexOf(true), i1 = stIn.lastIndexOf(true);
if (stIn.slice(i0, i1 + 1).some(x => !x)) throw new Error('участок с разрывом');
const isLet = k => ['let', 'var'].includes(top.get(k).kind);
// имя объекта: G, если такого имени нет нигде в файле
const vse = new Set(src.match(/[A-Za-z_$][\w$]*/g)); const GN = ['G', 'GS', 'G_'].find(x => !vse.has(x)) || '__G'; const MN = ['MOD_' + modul.replace(/\W.*/, '').toUpperCase()].find(x => !vse.has(x));
const imp = new Set(refs.filter(r => inU(r.uch) && !inU(top.get(r.name).uch)).map(r => r.name));
const exp = new Set(refs.filter(r => !inU(r.uch) && inU(top.get(r.name).uch)).map(r => r.name));
const KOPII = (process.env.KOPII || '').split(',').filter(Boolean);
const S = new Set([...imp].filter(isLet).concat([...exp].filter(isLet)).filter(k => !KOPII.includes(k)));
for (const k of KOPII) if (refs.some(r => r.name === k && r.write && inU(r.uch))) throw new Error('участок сам пишет ' + k + ': копией нельзя');
// let-операторы участка, где есть общее имя, остаются в main.js целиком
const ostav = new Set();
for (let i = i0; i <= i1; i++) { const n = ast.body[i]; if (n.type === 'VariableDeclaration' && n.kind !== 'const') { const im = n.declarations.flatMap(d => d.id.type === 'Identifier' ? [d.id.name] : []); if (im.some(x => S.has(x))) { ostav.add(i); im.forEach(x => S.add(x)); } } }
const cutLine = ast.body[i0].loc.start.line;
const L = new Set([...imp].filter(k => !S.has(k) && top.get(k).kind === 'const' && top.get(k).line > cutLine)); // const ниже разреза — лениво
const K = [...imp].filter(k => !S.has(k) && !L.has(k) && !KOPII.includes(k)).sort();
const expF = [...exp].filter(k => top.get(k).kind === 'function').sort();
const expC = [...exp].filter(k => top.get(k).kind === 'const').sort();
// текст участка: от начала строки первого оператора до конца последнего
const a = src.lastIndexOf('\n', ast.body[i0].start) + 1, b = ast.body[i1].end;
const zam = refs.filter(r => r.start >= a && r.end <= b && (S.has(r.name) || L.has(r.name)) && !ostav.has(r.st)).sort((x, y) => y.start - x.start);
let t = src.slice(a, b);
for (const r of zam) t = t.slice(0, r.start - a) + (r.kratko ? `${r.name}: ${GN}.${r.name}` : `${GN}.${r.name}`) + t.slice(r.end - a);
// вынуть оставляемые let (их текст уйдёт в main.js); сдвиг позиций учтён: вырезаем по исходным позициям в обратном порядке после замен — поэтому пересчёт
let t2 = src.slice(a, b); const kuski = [];
{ const ost = [...ostav].sort((x, y) => y - x); let tt = t; // позиции в t сдвинуты заменами только ВНЕ оставляемых операторов: пересчитать смещение
  const sdvig = pos => zam.filter(r => r.start < pos).reduce((s, r) => s + ((r.kratko ? `${r.name}: ${GN}.${r.name}` : `${GN}.${r.name}`).length - (r.end - r.start)), 0);
  for (const i of ost) { const n = ast.body[i], s0 = n.start - a + sdvig(n.start), s1 = n.end - a + sdvig(n.end); kuski.unshift(tt.slice(s0, s1)); tt = tt.slice(0, s0) + `/* ${n.declarations.map(d => d.id.name).join(', ')} — в main.js (общие с ним) */` + tt.slice(s1); }
  t = tt; }
// верхний await внутри участка?
let est_await = false; { const w = n => { if (!n || typeof n.type !== 'string' || /Function/.test(n.type)) return; if (n.type === 'AwaitExpression') est_await = true; for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(w); else if (v && typeof v.type === 'string') w(v); } }; ast.body.slice(i0, i1 + 1).forEach(w); }
const vneshnie = /\.\.\//.test(t);
const modTxt = `// ${modul}: участок «${q}» из main.js (строки ${cutLine}–${ast.body[i1].loc.end.line} на ${new Date().toISOString().slice(0, 10)}), перенесён как есть.\n` +
  `// Общие let живут в main.js; здесь они — ${GN}.имя (get/set). Остальное приходит по значению в K.\n` +
  `export function sozdat(${GN}, K) {\nconst { ${K.join(', ')} } = K;\n` + (KOPII.length ? `let [${KOPII.join(', ')}] = K.kopii(); // копии let из main.js: main.js зовёт kopii() после каждой их записи\n` : '') + `${t}\nreturn { ${[...expF, ...expC].join(', ')}${KOPII.length ? `, kopii: v => { [${KOPII.join(', ')}] = v; }` : ''} };\n}\n`;
const gTxt = `const ${GN} = { ${[...S].sort().map(k => `get ${k}() { return ${k}; }, set ${k}(v) { ${k} = v; }`).concat([...L].sort().map(k => `get ${k}() { return ${k}; }`)).join(', ')} }; // общие let для ${modul}\n`;
const mainVstavka = kuski.join('\n') + '\n' + gTxt +
  `const ${MN} = ${MN}_MOD.sozdat(${GN}, { ${K.join(', ')}${KOPII.length ? `, kopii: () => [${KOPII.join(', ')}]` : ''} });\n` + (KOPII.length ? `function SVERKA() { ${MN}.kopii([${KOPII.join(', ')}]); } // после записи ${KOPII.join(', ')} в main.js\n` : '') +
  (expC.length ? `const { ${expC.join(', ')} } = ${MN};\n` : '') +
  expF.map(f => `function ${f}(...a) { return ${MN}.${f}(...a); }`).join(' ') + '\n';
// импорт модуля — рядом с другими, до первого кода игры (после строки с D = fetch neon.json)
const iD = ast.body.findIndex(n => n.type === 'VariableDeclaration' && n.declarations.some(d => d.id.name === 'D'));
const vstavki = []; if (KOPII.length) { const sp = []; const w = (n, vSpiske) => { if (!n || typeof n.type !== 'string') return; if (vSpiske) sp.push(n); for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(x => w(x, (k === 'body' || k === 'consequent') && /Statement|Declaration/.test(x && x.type || ''))); else if (v && typeof v.type === 'string') w(v, false); } }; ast.body.forEach(x => w(x, true));
  for (const r of refs.filter(r => KOPII.includes(r.name) && r.write && !inU(r.uch))) { const st = sp.filter(x => x.start <= r.start && x.end >= r.end && x.type !== 'FunctionDeclaration' && x.type !== 'BlockStatement').sort((x, y) => (x.end - x.start) - (y.end - y.start))[0]; vstavki.push(st.end); } }
const VS = [...new Set(vstavki)].sort((x, y) => y - x); let src2 = src; for (const e of VS) { if (e > a && e <= b) continue; src2 = src2.slice(0, e) + ' SVERKA();' + src2.slice(e); }
const sdv = VS.filter(e => e <= a).length * ' SVERKA();'.length, sdvB = VS.filter(e => e <= b).length * ' SVERKA();'.length;
let m = src2.slice(0, a + sdv) + mainVstavka + src2.slice(b + sdvB);
const pD = src.indexOf('\n', ast.body[iD].end) + 1; // выше всех вставок SVERKA (строка 21)
m = m.slice(0, pD) + `const ${MN}_MOD = await import('./${modul}?v=' + VER); // участок «${q}»\n` + m.slice(pD);
mkdirSync(out, { recursive: true }); writeFileSync(out + '/main.js', m); writeFileSync(out + '/' + modul, modTxt);
const strokZam = new Set(zam.map(r => r.line)).size;
const o = [`участок ${q} -> ${modul}; объект ${GN}`, `общих let в ${GN}: ${S.size}; ленивых const: ${L.size} (${[...L].join(' ')})`, `оставлены в main.js let-операторы: ${ostav.size}`,
  `вход K: ${K.length} имён; экспорт: функций ${expF.length} (${expF.join(' ')}), const ${expC.length} (${expC.join(' ')})`,
  `копии (сверка после записи): ${KOPII.join(' ') || '—'}, мест сверки ${vstavki.length}`, `замен на ${GN}.x: ${zam.length} вхождений в ${strokZam} строках участка`, `верхний await в участке: ${est_await}`, `путь ../ в модуле: ${vneshnie}`,
  `строк в main.js было ${src.split('\n').length}, стало ${m.split('\n').length}; модуль ${modTxt.split('\n').length} строк, ${(Buffer.byteLength(modTxt) / 1024).toFixed(1)} КБ`];
writeFileSync(out + '/otchet.txt', o.join('\n') + '\n'); console.log(o.join('\n'));
