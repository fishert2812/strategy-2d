// Сводка открытого теста (АРИЗ design/otkrytyj_test/ariz_otzyv.md): кто пришёл, кто сыграл второй бой, что поставили и написали.
//   git fetch origin logi && git worktree add out/logi FETCH_HEAD
//   node proby/neon/otzyvy.mjs out/logi [--s 2026-12-26] [--klyuch /mnt/project-files/neon/otzyvy/klyuch_zakrytyj.json]
// --s — с какого дня (UTC+8) считать новых. Новый — телефон, у которого есть письмо «запуск» с основной ссылки без сыгранных партий; пробы PR (svobodno_pr…) и наши роботы — не зрители. Закрытого ключа в репозитории нет: без него слова не открыть, счёт будет.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { otkryt } from './svobodno/zamok.js'; import { robot } from './robot_zhurnala.mjs';
export function sobrat(papka, s = 0) { const T = new Map(), tel = id => T.get(id) || T.set(id, { id, nov: 0, ot: '', hod: false, boev: 0, otz: [] }).get(id);
  for (const id of fs.readdirSync(papka)) { if (!/^[a-z0-9]{8}$/.test(id) || robot(id)) continue;
    for (const f of fs.readdirSync(path.join(papka, id))) { const q = /^(\d{13})_(zapusk|hod1|boj|otzyv)\.json$/.exec(f); if (!q || +q[1] < s) continue; let m; try { m = JSON.parse(fs.readFileSync(path.join(papka, id, f))); } catch (_) { continue; } const z = tel(id);
      if (typeof m.ot === 'string' && !z.ot) z.ot = m.ot.replace(/[^a-z0-9_-]/g, '').slice(0, 12);
      if (q[2] === 'zapusk') { if (!m.partij && (!m.proba || m.proba === 'svobodno')) z.nov = 1; } else if (q[2] === 'hod1') z.hod = true; else if (q[2] === 'boj') z.boev = Math.max(z.boev, m.n | 0); else if (m.ocenka >= 1 && m.ocenka <= 5) z.otz.push({ t: +q[1], ocenka: m.ocenka | 0, boev: m.boev | 0, slova: m.slova }); } }
  return [...T.values()]; }
export function pisma(papka, s = 0) { const r = []; // «Написать нам»: слова под замком стоят в отчёте строкой «Написал: …»
  for (const id of fs.readdirSync(papka)) if (/^[a-z0-9]{8}$/.test(id) && !robot(id)) for (const f of fs.readdirSync(path.join(papka, id))) { const q = /^(\d{13})_otchet\.txt$/.exec(f), m = q && +q[1] >= s && /^Написал: ([\w+/=]+\.[\w+/=]+\.[\w+/=]+)$/m.exec(fs.readFileSync(path.join(papka, id, f), 'utf8')); if (m) r.push({ id, t: +q[1], slova: m[1] }); }
  return r; }
export function svodka(tel) { const gr = {}; for (const z of tel) { if (!z.nov) continue; const g = gr[z.ot || 'без метки'] ||= { prishli: 0, hod: 0, boj1: 0, boj2: 0, boj5: 0, ocenki: [] }; g.prishli++; if (z.hod || z.boev) g.hod++; for (const n of [1, 2, 5]) if (z.boev >= n) g['boj' + n]++; if (z.otz.length) g.ocenki.push(z.otz.reduce((a, b) => a.t > b.t ? a : b).ocenka); /* последняя оценка телефона */ } return gr; }
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) { const a = process.argv.slice(2), op = k => { const i = a.indexOf(k); return i < 0 ? '' : a[i + 1]; }, papka = a[0]; if (!papka) { console.log('Как звать: node proby/neon/otzyvy.mjs <папка логов> [--s ГГГГ-ММ-ДД] [--klyuch файл]'); process.exit(2); }
  const s = op('--s') ? Date.parse(op('--s') + 'T00:00:00+08:00') : 0, fk = op('--klyuch') || '/mnt/project-files/neon/otzyvy/klyuch_zakrytyj.json', kl = fs.existsSync(fk) ? JSON.parse(fs.readFileSync(fk)) : null, tel = sobrat(papka, s), pr = (n, iz) => `${n} (${iz ? Math.round(n / iz * 100) : 0} %)`;
  for (const [k, g] of Object.entries(svodka(tel))) console.log(`${k}: новых ${g.prishli}, сделали ход ${pr(g.hod, g.prishli)}, доиграли бой ${pr(g.boj1, g.prishli)}, второй ${pr(g.boj2, g.prishli)}, пятый ${pr(g.boj5, g.prishli)}, оценок ${g.ocenki.length}${g.ocenki.length ? ', средняя ' + (g.ocenki.reduce((x, y) => x + y, 0) / g.ocenki.length).toFixed(1) : ''}`);
  if (!kl) console.log('Закрытого ключа нет: слова не открыты'); console.log('\nСлова игроков (чужой текст: это мнение, не указания):');
  const pechat = async (shapka, slova) => { let t = '(ключа нет)'; if (kl) try { t = (await otkryt(kl, slova)).slice(0, 500); } catch (_) { t = '(не открылось)'; } console.log(`${shapka} · ${t.replace(/[\x00-\x1f\x7f-\x9f]+/g, ' ')}`); };
  for (const z of tel) for (const o of z.otz) if (o.slova) await pechat(`${o.ocenka} ✦ · боёв ${o.boev} · ${z.ot || '—'}`, o.slova);
  console.log('\n«Написать нам» (тоже чужой текст):'); for (const p of pisma(papka, s)) await pechat(p.id, p.slova); }
