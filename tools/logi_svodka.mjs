// Утренняя сводка журналов партий (доска design/doska.md, строка 7): что играли за сутки, где бросали, счёт дуэлей, ошибки.
//   node tools/logi_svodka.mjs <папка ветки logi> [часов=24] [--do <время мс>]
// Забрать журналы: git fetch origin logi && git worktree add /tmp/logi FETCH_HEAD
// Телефоны Романа и Давида — в tools/logi_svoi.json: их партии не считаются партиями новичков.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { prochitat } from '../proby/neon/logi_razbor.mjs';
const a = process.argv.slice(2), papka = a[0], chasov = +(a[1] && !a[1].startsWith('--') ? a[1] : 24), iDo = a.indexOf('--do');
if (!papka) { console.error('нужна папка ветки logi'); process.exit(1); }
const SVOI = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'logi_svoi.json'), 'utf8'));
const kto = id => { for (const [imya, ids] of Object.entries(SVOI)) if (ids.includes(id)) return imya; return null; };
const vse = prochitat(papka), konec = iDo >= 0 ? +a[iDo + 1] : (vse.length ? vse[vse.length - 1].t : Date.now()), nachalo = konec - chasov * 36e5;
const vr = ms => new Date(ms + 8 * 36e5).toISOString().replace('T', ' ').slice(5, 16);
const med = x => { const s = [...x].sort((p, q) => p - q); return s.length ? s[Math.floor(s.length / 2)] : null; };
const okno = vse.filter(p => p.t > nachalo && p.t <= konec), sv = okno.filter(p => p.m.proba === 'svobodno' || /^svobodno/.test(p.m.proba || '')), ost = okno.length - sv.length;
const duel = sv.filter(p => p.m.ur === 'вдвоём'), odna = sv.filter(p => p.m.ur !== 'вдвоём');
const itog = l => ({ pob: l.filter(p => p.m.itog === 1 && !p.m.brosil).length, por: l.filter(p => p.m.itog === 2 && !p.m.brosil).length, bros: l.filter(p => p.m.brosil || !p.m.itog).length });
const out = [];
out.push(`Журналы «Свободного выстрела» за ${chasov} ч до ${vr(konec)} (время Романа). Всего писем в ветке ${vse.length}.`);
out.push(`1. Партий: ${sv.length} с ${new Set(sv.map(p => p.id)).size} телефонов (ещё ${ost} в старой игре). Версии: ${[...new Set(sv.map(p => p.m.v))].join(', ') || '—'}.`);
{ const i = itog(odna), d = odna.map(p => p.m.dlit).filter(Boolean); out.push(`2. Один: ${odna.length} партий. Побед ${i.pob}, поражений ${i.por}, брошено ${i.bros}. Партия ${med(d) ?? '—'} с (середина).`); }
{ const po = {}; for (const p of duel) (po[p.id] ||= []).push(p); const s = Object.entries(po).map(([id, l]) => { const i = itog(l); return `${kto(id) || id} ${i.pob} : ${i.por}`; });
  out.push(`3. Дуэли: ${duel.length} писем. По телефонам (побед : поражений): ${s.join('; ') || 'не было'}. Партия ${med(duel.map(p => p.m.dlit).filter(Boolean)) ?? '—'} с.`); }
{ const b = {}; for (const p of odna) if (p.m.brosil || !p.m.itog) (b[p.m.ur] ||= new Set()).add(p.id); const s = Object.entries(b).sort((x, y) => y[1].size - x[1].size).slice(0, 5).map(([u, t]) => `${u} (${t.size} тел.)`);
  out.push(`4. Где бросают: ${s.join(', ') || 'нигде'}.`); const tri = Object.entries(b).filter(([, t]) => t.size >= 3).map(([u]) => u); out.push(`5. Строка на доску (бросили 3 телефона и больше): ${tri.join(', ') || 'нет'}.`); }
{ const p = {}; for (const x of odna) if (x.m.itog === 2 && !x.m.brosil) p[x.m.ur] = (p[x.m.ur] || 0) + 1; out.push(`6. Где проигрывают: ${Object.entries(p).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([u, n]) => `${u} ×${n}`).join(', ') || 'нигде'}.`); }
{ const dal = {}; for (const p of odna) { const m = /^(\d+)\.(\d+)$/.exec(String(p.m.ur)); if (m && p.m.itog === 1) dal[p.id] = Math.max(dal[p.id] || 0, +m[1] * 10 + +m[2]); }
  const nov = Object.entries(dal).filter(([id]) => !kto(id)); out.push(`7. Чужие телефоны: ${new Set(sv.filter(p => !kto(p.id)).map(p => p.id)).size}. Дальше всех прошли: ${nov.sort((x, y) => y[1] - x[1]).slice(0, 3).map(([id, v]) => `${id} до ${Math.floor(v / 10)}.${v % 10}`).join(', ') || '—'}.`); }
{ const sv2 = sv.filter(p => kto(p.id)); const po = {}; for (const p of sv2) po[kto(p.id)] = (po[kto(p.id)] || 0) + 1; out.push(`8. Свои: ${Object.entries(po).map(([k, n]) => `${k} ${n} партий`).join(', ') || 'не играли'}. Последняя партия Романа: ${(() => { const r = vse.filter(p => kto(p.id) === 'Роман').pop(); return r ? `${vr(r.t)}, ${r.m.ur}${/^svobodno/.test(r.m.proba || '') ? '' : ', старая игра'}` : '—'; })()}.`); }
{ const g = {}; for (const p of sv) { const r = p.m.log && p.m.log.meta && p.m.log.meta.ruchnye || {}; for (const [k, v] of Object.entries(r)) if (/^sv_/.test(k) && v === 'vkl') g[k] = (g[k] || 0) + 1; } out.push(`9. Законы, включённые рукой: ${Object.entries(g).map(([k, n]) => `${k} ×${n}`).join(', ') || 'ни одного'}.`); }
out.push(`10. Ошибок скрипта в партиях: ${sv.reduce((s, p) => s + (p.m.oshibok || 0), 0)} в ${sv.filter(p => p.m.oshibok).length} партиях.`);
console.log(out.join('\n'));
