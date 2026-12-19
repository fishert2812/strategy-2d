// Забрать журналы партий, которые телефоны игроков сами положили в ящик (posylka.js, Роман 08.12: «Журнал ошибок то не для меня для тебя !»).
//   node proby/neon/zabrat_zhurnaly.mjs <папка> [секунд слушать, по умолчанию 20] [test — учебная трубка]
// Пишет в папку: <игрок>/<дата-время>_<уровень>_<итог>.txt (строки событий) и рядом .jpg — снимок поля, если он был.
// Уже сохранённые письма не переписывает. В конце печатает сводку: игроков, партий, поражений, ошибок, снимков.
import fs from 'node:fs'; import path from 'node:path';
import { svyaz } from './svyaz.js';
import { TRUBKA, uderzhanie } from './posylka.js';
const D = JSON.parse(fs.readFileSync(new URL('./neon.json', import.meta.url))), K = D.posylka;
const papka = process.argv[2] || 'out/zhurnaly', sek = +(process.argv[3] || 20), TR = TRUBKA + (process.argv[4] === 'test' ? '_test' : ''); // test — учебная трубка проверки
const pis = new Map(), kadry = new Map(), otchety = new Map();
const s = svyaz(D.onlajn.brokery[K.broker || 0], TR + '/#', TR + '/nikto', (m, t) => { const k = t.slice(TR.length + 1); if (k.endsWith('/kadr')) kadry.set(k.slice(0, -5), m); else if (k.endsWith('/otchet')) otchety.set(k, m); else pis.set(k, m); }, () => {});
await new Promise(ok => setTimeout(ok, sek * 1000)); s.zakryt();
const vr = ms => new Date(ms).toISOString().replace('T', ' ').slice(0, 19);
const imya = (m, k) => `${vr(m.t).replace(/[: ]/g, '-')}_${String(m.ur || '').replace(/[^\wа-яё.]+/gi, '_')}_${m.itog === 1 ? 'pobeda' : m.itog === 2 ? 'porazh' : 'oshibka'}`;
let novyh = 0, porazh = 0, oshibok = 0, snimkov = 0; const igrokov = new Set();
for (const [k, m] of pis) {
  if (!m || !m.t) continue; const [id] = k.split('/'), dir = path.join(papka, id), f = path.join(dir, imya(m, k)); igrokov.add(id);
  if (m.itog === 2) porazh++; if (m.oshibok) oshibok++;
  if (fs.existsSync(f + '.txt')) continue; fs.mkdirSync(dir, { recursive: true }); novyh++;
  const shapka = [`Неон ${m.v} · игрок ${id} · ${vr(m.t)} UTC`, `Уровень ${m.ur} · ${m.itog === 1 ? 'победа' : m.itog === 2 ? 'поражение' : 'ошибка вне партии'}${m.brosil ? ' (сдался)' : ''} · ${m.dlit ?? '—'} с · касаний ${m.kasaniy ?? '—'} · закон ${m.zakon || 'нет'}`, `Ошибок скрипта за запуск: ${m.oshibok} · ${m.ua}`, m.plavn ? `Плавность боя: ${m.plavn.k_s} к/с, кадр середина ${m.plavn.ser_ms} мс, 95-я доля ${m.plavn.p95_ms} мс, дольше 34 мс ${m.plavn.dolshe34} %, дольше 50 мс ${m.plavn.dolshe50} % (кадров ${m.plavn.kadrov})` : 'Плавность боя: нет данных', '— События (секунды от конца партии) —'];
  fs.writeFileSync(f + '.txt', [...shapka, ...(m.sob || []).map(e => `${(e[0] / 1000).toFixed(1).padStart(7)} ${e[1]}${e[2] ? ' ' + e[2] : ''}`)].join('\n') + '\n');
  const kd = kadry.get(k); if (kd && kd.kadr) { fs.writeFileSync(f + '.jpg', Buffer.from(kd.kadr.split(',')[1], 'base64')); snimkov++; }
}
let otchetov = 0; // отчёты «Сообщить об ошибке»: <игрок>/otchety/<дата-время>.txt (в подпапке, чтобы не считались партией в удержании)
for (const [k, m] of otchety) { if (!m || !m.t || !m.otchet) continue; const dir = path.join(papka, k.split('/')[0], 'otchety'), f = path.join(dir, vr(m.t).replace(/[: ]/g, '-') + '.txt'); if (fs.existsSync(f)) continue; fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(f, m.otchet + '\n'); otchetov++; }
// Удержание (пункт 7 списка 08.12) по всем сохранённым партиям папки: день первой партии игрока и в какие дни он играл.
// D1 — доля игроков, сыгравших и на следующий день после первого; D7 — на седьмой. Считаются только игроки, у которых этот день уже прошёл.
const dni = {}; if (fs.existsSync(papka)) for (const id of fs.readdirSync(papka)) { const d = path.join(papka, id); if (!fs.statSync(d).isDirectory()) continue;
  dni[id] = new Set(fs.readdirSync(d).filter(f => f.endsWith('.txt')).map(f => Math.floor(Date.parse(f.slice(0, 10)) / 864e5))); }
const ud = uderzhanie(dni, Math.floor(Date.now() / 864e5)), udT = k => ud[k] ? `${k} ${ud[k].vernulos}/${ud[k].igrokov} (${Math.round(ud[k].vernulos / ud[k].igrokov * 100)} %)` : `${k} — рано`;
console.log(`УДЕРЖАНИЕ по папке: игроков ${Object.keys(dni).length}; ${udT('D1')}; ${udT('D7')}; дней игры по игрокам: ${Object.entries(dni).map(([i, s]) => i + ' ' + s.size).join(', ') || '—'}`);
console.log(`ПАСПОРТ забора: слушал ${sek} с; писем в ящике ${pis.size}, снимков ${kadry.size}; игроков ${igrokov.size}; новых партий сохранено ${novyh} (снимков ${snimkov}); новых отчётов об ошибке ${otchetov}; поражений ${porazh}; с ошибками скрипта ${oshibok}; папка ${papka}`);
process.exit(0);
