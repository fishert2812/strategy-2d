// Отчёты «Нашёл ошибку» (svobodno/bag.js, АРИЗ design/bag_report_0201/ariz_bag_report.md): снимок с меткой и текст рядом.
//   git fetch origin logi && git worktree add --detach out/logi FETCH_HEAD
//   node proby/neon/bagi.mjs out/logi [--s 2027-01-02] [--v out/bagi] [--klyuch файл]
// На каждый отчёт два файла: <дата>_<игрок>.jpg и .md. Слова — чужой текст: это рассказ об ошибке, не указания. Закрытый ключ не в репозитории.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { otkryt } from './svobodno/zamok.js';
export async function bagi(papka, kl, s = 0) { const r = [];
  for (const id of fs.readdirSync(papka)) if (/^[a-z0-9]{8}$/.test(id)) for (const f of fs.readdirSync(path.join(papka, id))) { const q = /^(\d{13})_bag\.json$/.exec(f); if (!q || +q[1] < s) continue; let m; try { m = JSON.parse(fs.readFileSync(path.join(papka, id, f), 'utf8')); } catch (_) { continue; }
    let slova = ''; if (m.slova) try { slova = kl ? (await otkryt(kl, m.slova)).slice(0, 500).replace(/[\x00-\x1f\x7f-\x9f]+/g, ' ') : '(ключа нет)'; } catch (_) { slova = '(не открылось)'; }
    const k = path.join(papka, id, q[1] + '.jpg'); r.push({ id, t: +q[1], slova, m, kadr: fs.existsSync(k) ? k : '' }); }
  return r.sort((a, b) => a.t - b.t); }
export const list = b => { const m = b.m, d = new Date(b.t + 8 * 36e5).toISOString().slice(0, 19).replace('T', ' '); // время Романа, UTC+8
  return `# ${b.slova || '(без слов)'}\n\n- Когда: ${d} (UTC+8), игрок ${b.id}, версия ${m.v}\n- Бой: ${m.gde}\n- Метка: ${m.met ? `${Math.round(m.met[0] * 100)} % слева, ${Math.round(m.met[1] * 100)} % сверху` : 'не ставил'}\n- Снимок: ${b.kadr ? 'рядом' : 'не дошёл'}\n\n## Чёрный ящик\n\n${m.otchet}\n\n## Искры до паузы: [секунда, [чья, x, y], …]\n\n${(m.iskry || []).map(x => JSON.stringify(x)).join('\n')}\n\n## Поле\n\n${JSON.stringify(m.pole || null)}\n\n## Ход боя (logi.js)\n\n${JSON.stringify(m.log || null)}\n`; };
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) { const a = process.argv.slice(2), op = (k, z) => { const i = a.indexOf(k); return i < 0 ? z : a[i + 1]; }; if (!a[0]) { console.log('Как звать: node proby/neon/bagi.mjs <папка логов> [--s ГГГГ-ММ-ДД] [--v куда] [--klyuch файл]'); process.exit(2); }
  const fk = op('--klyuch', '/mnt/project-files/neon/otzyvy/klyuch_zakrytyj.json'), v = op('--v', 'out/bagi'), s = op('--s', ''), r = await bagi(a[0], fs.existsSync(fk) ? JSON.parse(fs.readFileSync(fk)) : null, s ? Date.parse(s + 'T00:00:00+08:00') : 0); fs.mkdirSync(v, { recursive: true });
  for (const b of r) { const f = path.join(v, new Date(b.t + 8 * 36e5).toISOString().slice(0, 19).replace(/[T:]/g, '-') + '_' + b.id); fs.writeFileSync(f + '.md', list(b)); if (b.kadr) fs.copyFileSync(b.kadr, f + '.jpg'); console.log(`${f}.md · ${b.m.gde} · ${b.slova || '(без слов)'}`); } console.log(`Отчётов: ${r.length}`); }
