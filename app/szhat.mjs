// Сжимает собранную игру: выбрасывает из .js, .css, .json и index.html пояснения и лишние пробелы. Имена и порядок кода не меняются.
// Зовёт app/sobrat.sh; годится и для любой другой копии игры: node app/szhat.mjs <папка>
// Зачем: 23.12 пояснения занимали 1,2 МБ из 5,6 МБ приложения и треть первой загрузки.
// Исходники в proby/ не трогает. Нужен esbuild той версии, что в app/package.json: из app/node_modules или из своей папки ~/.szhat (там нет соседей: playwright шагов проверки не заденем).
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const APP = path.dirname(fileURLToPath(import.meta.url)), KUDA = path.resolve(process.argv[2] || ''), VER = JSON.parse(fs.readFileSync(path.join(APP, 'package.json'), 'utf8')).devDependencies.esbuild;
if (!process.argv[2] || !fs.existsSync(path.join(KUDA, 'index.html'))) { console.error('нет папки с игрой: ' + KUDA); process.exit(1); }
if (KUDA.startsWith(path.resolve(APP, '../proby'))) { console.error('это исходники, а не сборка: ' + KUDA); process.exit(1); }
const najti = () => { for (const d of [APP, path.join(os.homedir(), '.szhat')]) try { const m = createRequire(path.join(d, 'x.js'))('esbuild'); if (m.version === VER) return m; } catch (_) { /* ищем дальше */ } return null; };
let es = najti();
if (!es) { const d = path.join(os.homedir(), '.szhat'); fs.mkdirSync(d, { recursive: true }); execFileSync('npm', ['i', '--no-audit', '--no-fund', '--no-save', `esbuild@${VER}`], { cwd: d, stdio: 'ignore', timeout: 180000 }); es = najti(); }
if (!es) { console.error(`нет esbuild ${VER}`); process.exit(1); }
const OBSH = { minifyWhitespace: true, charset: 'utf8', legalComments: 'none' };
const kod = (s, loader) => es.transformSync(s, { ...OBSH, loader }).code;
const bezPoyasnenij = o => Array.isArray(o) ? o.map(bezPoyasnenij) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).filter(([k]) => k[0] !== '_').map(([k, v]) => [k, bezPoyasnenij(v)])) : o; // ключ с «_» в данных игры — пояснение для людей
const stranica = s => s.replace(/<style>([\s\S]*?)<\/style>/g, (_, c) => `<style>${kod(c, 'css')}</style>`)
  .replace(/<script((?![^>]*\bsrc=)[^>]*)>([\s\S]*?)<\/script>/g, (vse, a, c) => /type="(?!module)/.test(a) ? vse : `<script${a}>${kod(c, 'js')}</script>`);
let bylo = 0, stalo = 0;
for (const f of fs.readdirSync(KUDA, { recursive: true })) {
  const p = path.join(KUDA, f), t = path.extname(f); if (!['.js', '.css', '.json', '.html'].includes(t) || path.basename(f) === 'three.module.min.js') continue;
  const s = fs.readFileSync(p, 'utf8'), r = t === '.json' ? JSON.stringify(bezPoyasnenij(JSON.parse(s))) : t === '.html' ? stranica(s) : kod(s, t.slice(1));
  bylo += Buffer.byteLength(s); stalo += Buffer.byteLength(r); fs.writeFileSync(p, r);
}
console.log(`сжато: код и данные ${Math.round(bylo / 1024)} → ${Math.round(stalo / 1024)} КБ`);
