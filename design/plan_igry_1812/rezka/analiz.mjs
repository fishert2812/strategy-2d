// Разбор main.js по участкам: экспорт/импорт имён, запись чужих let, код верхнего уровня с побочным действием.
// node analiz.mjs [путь main.js] [участок|группа ...]   (без участков — карта всех)
import { readFileSync } from 'node:fs';
import * as acorn from 'acorn';
import { UCHASTKI, GRUPPY } from './uchastki.mjs';
const put = process.argv[2] && process.argv[2].endsWith('.js') ? process.argv[2] : '/home/user/strategy-2d/proby/neon/svobodno/main.js';
const zapros = process.argv.slice(2).filter(a => !a.endsWith('.js'));
const src = readFileSync(put, 'utf8');
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module', locations: true, allowAwaitOutsideFunction: true });
const patNames = (p, r = []) => { if (!p) return r; if (p.type === 'Identifier') r.push(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(q => patNames(q.type === 'RestElement' ? q.argument : q.value, r)); else if (p.type === 'ArrayPattern') p.elements.forEach(e => patNames(e, r)); else if (p.type === 'AssignmentPattern') patNames(p.left, r); else if (p.type === 'RestElement') patNames(p.argument, r); return r; };
// --- объявления верха
const top = new Map(); // имя -> {kind, line, st}
const stUch = []; let cur = UCHASTKI[0][0]; const anchors = new Map(UCHASTKI.slice(1).map(([u, a]) => [a, u]));
let poslePending = null;
ast.body.forEach((n, i) => {
  let im = [], kind = '';
  if (n.type === 'VariableDeclaration') { kind = n.kind; n.declarations.forEach(d => im.push(...patNames(d.id))); }
  else if (n.type === 'FunctionDeclaration') { kind = 'function'; im = [n.id.name]; }
  else if (n.type === 'ClassDeclaration') { kind = 'class'; im = [n.id.name]; }
  else if (n.type === 'ImportDeclaration') { kind = 'import'; im = n.specifiers.map(s => s.local.name); }
  if (poslePending) { cur = poslePending; poslePending = null; }
  for (const x of im) { if (anchors.has(x)) cur = anchors.get(x); if (anchors.has('@posle:' + x)) poslePending = anchors.get('@posle:' + x); }
  stUch[i] = cur;
  for (const x of im) top.set(x, { kind, line: n.loc.start.line, st: i, uch: cur });
});
// --- обход с областями видимости
const refs = []; // {name, uch, line, write, load, st}
function declsInBlock(body, set, fnScope) {
  for (const s of body) {
    if (s.type === 'VariableDeclaration' && (s.kind !== 'var' || fnScope)) s.declarations.forEach(d => patNames(d.id).forEach(x => set.add(x)));
    if (s.type === 'FunctionDeclaration' || s.type === 'ClassDeclaration') set.add(s.id.name);
  }
}
function varsInFn(node, set) { // var в теле функции, не заходя во вложенные функции
  const w = n => { if (!n || typeof n.type !== 'string') return; if (n.type === 'VariableDeclaration' && n.kind === 'var') n.declarations.forEach(d => patNames(d.id).forEach(x => set.add(x)));
    if (/Function/.test(n.type)) return; for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(w); else if (v && typeof v.type === 'string') w(v); } };
  if (node.body) (node.body.type === 'BlockStatement' ? node.body.body : [node.body]).forEach(w);
}
const resolve = (name, sc) => { for (let s = sc; s; s = s.parent) if (s.names.has(name)) return s; return null; };
let ctx = { uch: null, st: -1, fnDepth: 0 };
function ref(id, sc, write, kratko = false) { const s = resolve(id.name, sc); if (s && s.top) refs.push({ name: id.name, uch: ctx.uch, line: id.loc.start.line, write, load: ctx.fnDepth === 0, st: ctx.st, start: id.start, end: id.end, kratko }); }
function writePat(p, sc) { if (!p) return; if (p.type === 'Identifier') ref(p, sc, true); else if (p.type === 'MemberExpression') walk(p, sc); else if (p.type === 'ObjectPattern') p.properties.forEach(q => { if (q.type !== 'RestElement' && q.shorthand && q.value.type === 'Identifier') return ref(q.value, sc, true, true); if (q.type !== 'RestElement' && q.shorthand && q.value.type === 'AssignmentPattern' && q.value.left.type === 'Identifier') { ref(q.value.left, sc, true, true); return walk(q.value.right, sc); } writePat(q.type === 'RestElement' ? q.argument : q.value, sc); }); else if (p.type === 'ArrayPattern') p.elements.forEach(e => writePat(e, sc)); else if (p.type === 'AssignmentPattern') { writePat(p.left, sc); walk(p.right, sc); } else if (p.type === 'RestElement') writePat(p.argument, sc); }
function bindPat(p, sc) { if (!p) return; if (p.type === 'AssignmentPattern') { bindPat(p.left, sc); walk(p.right, sc); } else if (p.type === 'ObjectPattern') p.properties.forEach(q => { if (q.type !== 'RestElement' && q.computed) walk(q.key, sc); bindPat(q.type === 'RestElement' ? q.argument : q.value, sc); }); else if (p.type === 'ArrayPattern') p.elements.forEach(e => bindPat(e, sc)); else if (p.type === 'RestElement') bindPat(p.argument, sc); }
function fn(n, sc) {
  const s = { names: new Set(), parent: sc }; if (n.type === 'FunctionExpression' && n.id) s.names.add(n.id.name);
  n.params.forEach(p => patNames(p).forEach(x => s.names.add(x))); varsInFn(n, s.names);
  if (n.body.type === 'BlockStatement') declsInBlock(n.body.body, s.names, true);
  ctx.fnDepth++; n.params.forEach(p => bindPat(p, s));
  if (n.body.type === 'BlockStatement') n.body.body.forEach(b => walk(b, s)); else walk(n.body, s); ctx.fnDepth--;
}
function walk(n, sc) {
  if (!n || typeof n.type !== 'string') return;
  switch (n.type) {
    case 'Identifier': return ref(n, sc, false);
    case 'FunctionDeclaration': case 'FunctionExpression': case 'ArrowFunctionExpression': return fn(n, sc);
    case 'ClassDeclaration': case 'ClassExpression': walk(n.superClass, sc); return walk(n.body, sc);
    case 'MemberExpression': walk(n.object, sc); if (n.computed) walk(n.property, sc); return;
    case 'Property': if (n.computed) walk(n.key, sc); if (n.shorthand && n.value.type === 'Identifier') return ref(n.value, sc, false, true); return walk(n.value, sc);
    case 'PropertyDefinition': case 'MethodDefinition': if (n.computed) walk(n.key, sc); return walk(n.value, sc);
    case 'LabeledStatement': return walk(n.body, sc);
    case 'BreakStatement': case 'ContinueStatement': return;
    case 'AssignmentExpression': writePat(n.left, sc); if (n.operator !== '=' && n.left.type === 'Identifier') ref(n.left, sc, false); return walk(n.right, sc);
    case 'UpdateExpression': if (n.argument.type === 'Identifier') { ref(n.argument, sc, true); ref(n.argument, sc, false); } else walk(n.argument, sc); return;
    case 'VariableDeclaration': n.declarations.forEach(d => { bindPat(d.id, sc); walk(d.init, sc); }); return;
    case 'BlockStatement': case 'StaticBlock': { const s = { names: new Set(), parent: sc }; declsInBlock(n.body, s.names, false); n.body.forEach(b => walk(b, s)); return; }
    case 'ForStatement': case 'ForInStatement': case 'ForOfStatement': { const s = { names: new Set(), parent: sc }; const d = n.init || n.left; if (d && d.type === 'VariableDeclaration' && d.kind !== 'var') d.declarations.forEach(x => patNames(x.id).forEach(y => s.names.add(y)));
      if (n.type === 'ForStatement') { walk(n.init, s); walk(n.test, s); walk(n.update, s); } else { if (n.left.type === 'VariableDeclaration') walk(n.left, s); else writePat(n.left, s); walk(n.right, s); } return walk(n.body, s); }
    case 'CatchClause': { const s = { names: new Set(patNames(n.param)), parent: sc }; return walk(n.body, s); }
    case 'SwitchStatement': { walk(n.discriminant, sc); const s = { names: new Set(), parent: sc }; n.cases.forEach(c => declsInBlock(c.consequent, s.names, false)); n.cases.forEach(c => { walk(c.test, s); c.consequent.forEach(b => walk(b, s)); }); return; }
    case 'ImportDeclaration': return;
  }
  for (const k in n) { if (k === 'loc' || k === 'type') continue; const v = n[k]; if (Array.isArray(v)) v.forEach(x => walk(x, sc)); else if (v && typeof v.type === 'string') walk(v, sc); }
}
const topSc = { names: new Set(top.keys()), parent: null, top: true };
ast.body.forEach((n, i) => { ctx = { uch: stUch[i], st: i, fnDepth: 0 };
  if (n.type === 'FunctionDeclaration') return fn(n, topSc);
  if (n.type === 'VariableDeclaration') return n.declarations.forEach(d => walk(d.init, topSc));
  walk(n, topSc); });
// --- отчёт
const kb = (a, b) => (a / 1024).toFixed(1);
const uchList = UCHASTKI.map(u => u[0]);
const stat = Object.fromEntries(uchList.map(u => [u, { l0: 1e9, l1: 0, bytes: 0, fn: 0, arrow: 0, let: 0, st: 0 }]));
ast.body.forEach((n, i) => { const s = stat[stUch[i]]; s.st++; s.l0 = Math.min(s.l0, n.loc.start.line); s.l1 = Math.max(s.l1, n.loc.end.line); s.bytes += Buffer.byteLength(src.slice(n.start, n.end));
  if (n.type === 'FunctionDeclaration') s.fn++; if (n.type === 'VariableDeclaration') { n.declarations.forEach(d => { if (d.init && /Function/.test(d.init.type)) s.arrow++; }); if (n.kind === 'let') s.let += n.declarations.length; } });
const resolveGroup = q => GRUPPY[q] || [q];
export { top, refs, stUch, ast, src };
if (process.env.REZKA_LIB) { /* как библиотека */ } else {
if (!zapros.length) {
  console.log('участок\tстроки(с комментариями)\tКБ\tоператоров\tfunction\tconst-стрелок\tlet-имён');
  const SL = src.split('\n'); const L0 = uchList.map((u, j) => { if (!j) return 1; let l = stat[u].l0; while (l > 1 && l - 1 > stat[uchList[j - 1]].l1 && !/^\s*$/.test(SL[l - 2])) l--; return l; });
  uchList.forEach((u, j) => { const s = stat[u], l0 = L0[j], l1 = j < uchList.length - 1 ? L0[j + 1] - 1 : SL.length; const by = Buffer.byteLength(SL.slice(l0 - 1, l1).join('\n')); console.log([u, l0 + '–' + l1, kb(by), s.st, s.fn, s.arrow, s.let].join('\t')); });
  console.log('всего байт файла', Buffer.byteLength(src), 'объявлений верха', top.size, 'операторов', ast.body.length);
  const lets = [...top].filter(([, v]) => v.kind === 'let' || v.kind === 'var');
  console.log('let/var верха:', lets.length);
  process.exit(0);
}
for (const q of zapros) {
  const U = new Set(resolveGroup(q)), inU = u => U.has(u);
  const mine = [...top].filter(([, v]) => inU(v.uch));
  console.log(`\n===== ${q} (${[...U].join('+')}) =====`);
  const byName = (arr) => { const m = new Map(); for (const r of arr) { const k = r.name; if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return m; };
  // экспорт
  const outRefs = refs.filter(r => !inU(r.uch) && top.has(r.name) && inU(top.get(r.name).uch));
  const ex = byName(outRefs);
  console.log(`ЭКСПОРТ (имя участка, читают/пишут снаружи): ${ex.size} из ${mine.length} объявленных`);
  for (const [k, a] of [...ex].sort((x, y) => y[1].length - x[1].length)) { const t = top.get(k); const kto = [...new Set(a.map(r => r.uch))].join(','); const w = a.filter(r => r.write); console.log(`  ${k}\t${t.kind}\tстр.${t.line}\tвхожд.${a.length}\tкто:${kto}${w.length ? '\tПИШУТ СНАРУЖИ: ' + w.map(r => r.uch + ':' + r.line).join(' ') : ''}`); }
  // импорт
  const inRefs = refs.filter(r => inU(r.uch) && !inU(top.get(r.name).uch));
  const im = byName(inRefs);
  const imp = [...im].map(([k, a]) => ({ k, t: top.get(k), a })).sort((x, y) => (x.t.uch > y.t.uch ? 1 : -1));
  console.log(`ИМПОРТ (внешние имена, которые участок использует): ${im.size}`);
  const poUch = {}; for (const x of imp) (poUch[x.t.uch + '/' + x.t.kind] ||= []).push(x.k);
  for (const [k, v] of Object.entries(poUch)) console.log(`  ${k} (${v.length}): ${v.join(' ')}`);
  // запись чужих let
  const wr = byName(inRefs.filter(r => r.write));
  console.log(`БЛОКЕР: участок ПРИСВАИВАЕТ внешние let: ${wr.size} имён, мест ${[...wr.values()].reduce((s, a) => s + a.length, 0)}`);
  for (const [k, a] of wr) { const t = top.get(k); const vsego = refs.filter(r => r.name === k && r.write); console.log(`  ${k}\t${t.kind} из ${t.uch} стр.${t.line}\tзаписей в участке ${a.length} (стр. ${[...new Set(a.map(r => r.line))].join(',')})\tзаписей всего в файле ${vsego.length}, участки-писатели: ${[...new Set(vsego.map(r => r.uch))].join(',')}\tчтений всего ${refs.filter(r => r.name === k && !r.write).length}`); }
  // let участка, которые пишут снаружи
  const wrIn = byName(outRefs.filter(r => r.write));
  console.log(`БЛОКЕР: let участка присваивают снаружи: ${wrIn.size} имён`);
  for (const [k, a] of wrIn) console.log(`  ${k}\tстр.${top.get(k).line}\tмест ${a.length}: ${a.map(r => r.uch + ':' + r.line).join(' ')}`);
  // let участка, которые только читают снаружи (нужен геттер, если переносить)
  const rdIn = [...ex].filter(([k, a]) => ['let', 'var'].includes(top.get(k).kind) && !a.some(r => r.write));
  console.log(`let участка, которые снаружи только ЧИТАЮТ (живая привязка импорта это допускает): ${rdIn.map(([k, a]) => k + '(' + a.length + ')').join(' ')}`);
  // код верхнего уровня
  console.log('КОД ПРИ ЗАГРУЗКЕ (операторы верха, не чистые объявления):');
  ast.body.forEach((n, i) => { if (!inU(stUch[i])) return; let kind = null;
    const zov = x => { let f = false; const w = m => { if (f || !m || typeof m.type !== 'string') return; if (/Function/.test(m.type)) return; if (/^(CallExpression|NewExpression|AwaitExpression|ImportExpression|TaggedTemplateExpression)$/.test(m.type)) { f = true; return; } for (const k in m) { const v = m[k]; if (Array.isArray(v)) v.forEach(w); else if (v && typeof v.type === 'string') w(v); } }; w(x); return f; };
    if (n.type === 'VariableDeclaration') { const lr0 = refs.filter(r => r.st === i && r.load && !inU(top.get(r.name).uch)); if (!n.declarations.some(d => zov(d.init)) && !lr0.length) return; kind = n.kind + ' ' + n.declarations.map(d => patNames(d.id).join(',')).join(',') + (n.declarations.some(d => zov(d.init)) ? ' [вызов при загрузке]' : ''); }
    else if (n.type === 'FunctionDeclaration') return;
    else kind = n.type === 'ExpressionStatement' ? 'выражение ' + src.slice(n.start, Math.min(n.end, n.start + 50)).replace(/\s+/g, ' ') : n.type;
    const lr = refs.filter(r => r.st === i && r.load && !inU(top.get(r.name).uch));
    const pozdno = refs.filter(r => r.st === i && r.load && top.get(r.name).st > i).map(r => r.name);
    console.log(`  стр.${n.loc.start.line}\t${kind}\tпри загрузке читает чужие: ${[...new Set(lr.map(r => r.name + (r.write ? '=' : '')))].join(' ') || '—'}${pozdno.length ? '\tобъявлены НИЖЕ: ' + [...new Set(pozdno)].join(' ') : ''}`); });
}
}
