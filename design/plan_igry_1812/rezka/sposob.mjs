// Цена способов для общих переменных участка. node sposob.mjs <участок|группа> [путь main.js]
// (а) G-хранилище: все вхождения общих let во всём файле -> G.x; (б) G-доступ: в main.js блок get/set, правка только в переносимом коде.
process.env.REZKA_LIB = '1';
import { readFileSync, readdirSync } from 'node:fs';
const q = process.argv[2]; process.argv.splice(2, 1);
const { top, refs, stUch, ast, src } = await import('./analiz.mjs');
const { GRUPPY } = await import('./uchastki.mjs');
const U = new Set(GRUPPY[q] || [q]); const inU = u => U.has(u);
const isLet = k => top.get(k).kind === 'let' || top.get(k).kind === 'var';
const stIn = ast.body.map((n, i) => inU(stUch[i]));
const i0 = stIn.indexOf(true), i1 = stIn.lastIndexOf(true), cutLine = ast.body[i0].loc.start.line, endLine = ast.body[i1].loc.end.line;
const razryv = stIn.slice(i0, i1 + 1).some(x => !x);
const imp = new Set(refs.filter(r => inU(r.uch) && !inU(top.get(r.name).uch)).map(r => r.name));
const exp = new Set(refs.filter(r => !inU(r.uch) && inU(top.get(r.name).uch)).map(r => r.name));
const obshchie = [...new Set([...imp].filter(isLet).concat([...exp].filter(isLet)))];
const lines = f => new Set(refs.filter(f).map(r => r.line));
console.log(`участок ${q}: стр. ${cutLine}–${endLine}${razryv ? ' (С РАЗРЫВОМ: внутри чужие операторы)' : ''}, импорт ${imp.size} имён, экспорт ${exp.size}`);
console.log('ОБЩИЕ let (имя: объявлен в / внутри участка чт+зап, строк / снаружи чт+зап, строк):');
for (const k of obshchie) { const a = refs.filter(r => r.name === k), i = a.filter(r => inU(r.uch)), o = a.filter(r => !inU(r.uch));
  console.log(`  ${k}: ${top.get(k).uch} стр.${top.get(k).line} / ${i.filter(r => !r.write).length}+${i.filter(r => r.write).length}, ${new Set(i.map(r => r.line)).size} / ${o.filter(r => !r.write).length}+${o.filter(r => r.write).length}, ${new Set(o.map(r => r.line)).size}`); }
const S = new Set(obshchie);
const declLines = new Set(obshchie.map(k => top.get(k).line));
const A = lines(r => S.has(r.name)); declLines.forEach(l => A.add(l));
console.log(`(а) G-хранилище: ${S.size} имён, правка строк во всём файле ${A.size} (из них в участке ${[...A].filter(l => l >= cutLine && l <= endLine).length}), вхождений ${refs.filter(r => S.has(r.name)).length}`);
const Bin = lines(r => inU(r.uch) && S.has(r.name));
console.log(`(б) G-доступ: правка строк внутри переносимого кода ${Bin.size}, вхождений ${refs.filter(r => inU(r.uch) && S.has(r.name)).length}; в main.js блок доступа на ${S.size} имён (get/set) — по 1 строке на имя или ~${Math.ceil(S.size / 6)} длинных строк`);
// константы и let, объявленные НИЖЕ начала участка и нужные ему: при вызове фабрики в месте разреза их ещё нет (TDZ)
const nizhe = [...imp].filter(k => top.get(k).line > cutLine && top.get(k).kind !== 'function');
console.log(`импорт, объявленный НИЖЕ разреза (не функции; брать лениво через G): ${nizhe.length}: ${nizhe.join(' ')}`);
const nizheLoad = refs.filter(r => inU(r.uch) && r.load && top.get(r.name).line > cutLine && !inU(top.get(r.name).uch));
console.log(`  из них читаются ПРИ ЗАГРУЗКЕ (сломается порядок): ${[...new Set(nizheLoad.map(r => r.name + ':' + r.line))].join(' ') || 'нет'}`);
// экспорт, который main.js зовёт при загрузке выше разреза
const vyshe = refs.filter(r => !inU(r.uch) && inU(top.get(r.name).uch) && r.load && ast.body[r.st].loc.start.line < cutLine);
console.log(`экспорт участка, который main.js трогает ПРИ ЗАГРУЗКЕ выше разреза: ${[...new Set(vyshe.map(r => r.name + ':' + r.line))].join(' ') || 'нет'}`);
const vsehExp = [...exp]; console.log(`экспорт: функций ${vsehExp.filter(k => top.get(k).kind === 'function').length}, const ${vsehExp.filter(k => top.get(k).kind === 'const').length}, let ${vsehExp.filter(isLet).length}`);
const funcImp = [...imp].filter(k => top.get(k).kind === 'function' || top.get(k).kind === 'const' || top.get(k).kind === 'import');
console.log(`вход фабрики (функции и const из main.js, по значению): ${funcImp.length}`);
// тесты: строки-образцы, где встречается имя, которое пойдёт в G.x
const D = '/home/user/strategy-2d/proby/neon/svobodno/';
const T = readdirSync(D).filter(f => /^test_.*\.mjs$|^zamer.*\.mjs$|^proverka.*\.mjs$/.test(f));
const Uimena = [...S].filter(k => refs.some(r => inU(r.uch) && r.name === k));
const Utext = src.split('\n').slice(cutLine - 1, endLine).join('\n');
const bad = [];
for (const f of T) { const t = readFileSync(D + f, 'utf8'); const lit = [...t.matchAll(/'((?:[^'\\\n]|\\.){3,})'|"((?:[^"\\\n]|\\.){3,})"|`([^`]{3,})`|\/((?:[^\/\\\n]|\\.){4,})\/[gimsuy]*[.)\s,]/g)].map(m => m[1] || m[2] || m[3] || m[4]);
  for (const l of lit) for (const k of Uimena) if (new RegExp('(^|[^\\w$.])' + k.replace(/\$/g, '\\$') + '($|[^\\w$])').test(l) && (Utext.includes(l) || /[\\()\[]/.test(l))) bad.push(`${f}: «${l.slice(0, 80)}» (${k})`); }
console.log(`тесты с образцами текста, где имя станет G.x: ${bad.length}`); bad.slice(0, 30).forEach(b => console.log('  ' + b));
// образцы тестов, которые находят текст именно в участке (переедут в другой файл: kod_main.mjs их увидит, если файл в CHASTI)
let vU = 0; const prim = []; for (const f of T) { const t = readFileSync(D + f, 'utf8'); if (!/MAIN|kodMain|main\b/.test(t)) continue; for (const m of t.matchAll(/includes\((['"`])((?:(?!\1)[^\\\n]|\\.){6,})\1\)/g)) { let s = m[2]; try { s = JSON.parse('"' + s.replace(/"/g, '\\"') + '"'); } catch (_) {} if (Utext.includes(s)) { vU++; if (prim.length < 8) prim.push(f + ': ' + s.slice(0, 60)); } } }
console.log(`образцов MAIN.includes(...) из тестов, найденных в тексте участка: ${vU}`); prim.forEach(p => console.log('  ' + p));
