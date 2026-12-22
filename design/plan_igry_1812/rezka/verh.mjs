// Список объявлений верхнего уровня main.js: строка, вид, имена, размер. node verh.mjs [путь]
import { readFileSync } from 'node:fs';
import * as acorn from 'acorn';
const put = process.argv[2] || '/home/user/strategy-2d/proby/neon/svobodno/main.js';
const src = readFileSync(put, 'utf8');
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module', locations: true, allowAwaitOutsideFunction: true });
const names = d => { const r = []; const w = p => { if (!p) return; if (p.type === 'Identifier') r.push(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(q => w(q.value || q.argument)); else if (p.type === 'ArrayPattern') p.elements.forEach(w); else if (p.type === 'AssignmentPattern') w(p.left); else if (p.type === 'RestElement') w(p.argument); }; w(d); return r; };
for (const n of ast.body) {
  let vid = n.type, im = [];
  if (n.type === 'VariableDeclaration') { vid = n.kind; n.declarations.forEach(d => im.push(...names(d.id))); }
  else if (n.type === 'FunctionDeclaration') { vid = n.async ? 'async function' : 'function'; im = [n.id.name]; }
  else if (n.type === 'ClassDeclaration') { vid = 'class'; im = [n.id.name]; }
  else if (n.type === 'ImportDeclaration') { vid = 'import'; im = n.specifiers.map(s => s.local.name); }
  else if (n.type === 'ExpressionStatement') { const e = n.expression; vid = 'expr:' + (e.type === 'CallExpression' ? (src.slice(e.callee.start, e.callee.end).slice(0, 40)) : e.type); }
  console.log([n.loc.start.line, n.loc.end.line, n.end - n.start, vid, im.join(',')].join('\t'));
}
