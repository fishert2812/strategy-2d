// Разбор логов партий, собранных logi_sbor.mjs (Роман 12.12: «массив данных можно было проанализировать. Посмотреть! Что как работало!!»).
//   node proby/neon/logi_razbor.mjs <папка>                         — сводка: игроки, уровни, законы, ошибки
//   node proby/neon/logi_razbor.mjs <папка> --igrok <игрок>         — только один игрок
//   node proby/neon/logi_razbor.mjs <папка> --partiya <игрок>/<время мс>  — ход одной партии по секундам
//   node proby/neon/logi_razbor.mjs <папка> --csv <файл>            — таблица «строка на партию» для своих расчётов
// Формат лога — в шапке logi.js. Письма без подробного лога (до Неона с логами) идут в сводку итогом и временем.
import fs from 'node:fs'; import path from 'node:path';
import { razobrat } from './logi.js';
import { voronka } from './posylka.js';
import { robot } from './robot_zhurnala.mjs';
const okr = (x, n = 1) => x == null || !isFinite(x) ? null : Math.round(x * 10 ** n) / 10 ** n, sr = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null, pc = (a, b) => b ? Math.round(100 * a / b) + ' %' : '—';
const vr = ms => new Date(ms + 8 * 36e5).toISOString().replace('T', ' ').slice(5, 16); // время Романа, UTC+8
const telefon = ua => /iPhone|iPad/.test(ua || '') ? 'iPhone' : /Android/.test(ua || '') ? 'Android' : 'другое';
// Письма до логов (Неон ≤ 168) после победы называли уже следующий уровень: возвращаем тот, на котором играли.
// Страж на двух полях и переигровка этим не чинятся — у писем с логом уровень точный (log.meta.ur).
export function urDo(u) { const m = /^(\d+)\.(\d+)$/.exec(u), c = /^с(\d)$/.exec(u); if (c) return (3 * c[1]) + '.5'; if (!m) return u; const b = +m[1], n = +m[2];
  return n > 1 ? `${b}.${n - 1}` : b > 1 && (b - 1) % 3 === 0 ? 'с' + (b - 1) / 3 : b > 1 ? `${b - 1}.5` : u; }
// Все письма партий папки: [{ id, t, m, r }] по времени; r — разбор подробного лога или null.
export function prochitat(papka, igrok = null) { // igrok — только он, хоть бы и робот; без него роботов нет
  const vse = []; if (!fs.existsSync(papka)) return vse;
  for (const id of fs.readdirSync(papka)) { const d = path.join(papka, id); if ((igrok ? id !== igrok : robot(id)) || !fs.statSync(d).isDirectory()) continue;
    for (const f of fs.readdirSync(d)) { if (!/^\d{13}\.json$/.test(f)) continue; let m; try { m = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')); } catch (_) { continue; }
      if (m.ur === 'ошибка') continue; m.ur = m.log && m.log.meta && m.log.meta.ur || (m.itog === 1 && !m.brosil ? urDo(String(m.ur)) : m.ur); let r = null; try { r = m.log ? razobrat(m.log) : null; } catch (_) {} vse.push({ id, t: +f.slice(0, 13), m, r }); } }
  return vse.sort((a, b) => a.t - b.t);
}
// Письма счёта новичков: «запуск» и «первый ход» [{ id, t, m }].
export function prochitatZapuski(papka) {
  const vse = []; if (!fs.existsSync(papka)) return vse;
  for (const id of fs.readdirSync(papka)) { const d = path.join(papka, id); if (robot(id) || !fs.statSync(d).isDirectory()) continue;
    for (const f of fs.readdirSync(d)) { if (!/^\d{13}_(zapusk|hod1)\.json$/.test(f)) continue; try { vse.push({ id, t: +f.slice(0, 13), m: JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')) }); } catch (_) {} } }
  return vse.sort((a, b) => a.t - b.t);
}
// Письма «выход» (Свободный выстрел, posylka.js → vyhodPismo): [{ id, t, m }].
export function prochitatUhody(papka) {
  const vse = []; if (!fs.existsSync(papka)) return vse;
  for (const id of fs.readdirSync(papka)) { const d = path.join(papka, id); if (robot(id) || !fs.statSync(d).isDirectory()) continue;
    for (const f of fs.readdirSync(d)) { if (!/^\d{13}_vyhod\.json$/.test(f)) continue; try { vse.push({ id, t: +f.slice(0, 13), m: JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')) }); } catch (_) {} } }
  return vse.sort((a, b) => a.t - b.t);
}
// Раздел сводки «Уходы»: последний «выход» каждого захода каждого телефона — на каком экране и после чего игрок ушёл.
// Свернул и вернулся в том же заходе — в счёт идёт только последнее письмо захода. novichok_do — сколько первых заходов считать новичком.
// partii — письма партий (prochitat): у захода без письма «выход» (связь не успела) конец виден по последней партии с тем же номером захода (m.zahod).
export function uhody(uh, partii = [], novichok_do = 2) {
  const S = ['', '5. УХОДЫ (на каком экране и после чего игрок закрыл игру; последний «выход» каждого захода)'], posl = new Map();
  for (const u of uh) if (u.m && u.m.vid === 'vyhod') { const k = u.id + '/' + (u.m.n | 0), b = posl.get(k); if (!b || u.t >= b.t) posl.set(k, u); } // две записи одного захода (перезагрузка страницы: у замера другая метка zamer.z) — один уход, позднейший
  const bez = new Map(); for (const p of partii) { const k = p.m && p.m.zahod ? p.id + '/' + p.m.zahod : '', u = k && posl.get(k); if (!k) continue; if (u && p.t > u.t) posl.delete(k); /* партия позже записи «выход»: запись устарела, новая не дошла */ if (!posl.has(k)) bez.set(k, p); }
  const hvost = () => { if (bez.size) { const b = [...bez.values()], n = f => b.filter(f).length; S.push(`  Заходов без письма «выход» (конец по последней партии захода): ${b.length} — победа ${n(p => p.m.itog === 1 && !p.m.brosil)}, поражение ${n(p => p.m.itog === 2 && !p.m.brosil)}, бросил ${n(p => p.m.brosil || !p.m.itog)}`); } return S.join('\n'); };
  if (!posl.size) { S.push('  Писем «выход» пока нет: они идут с версии игры, где есть posylka.vyhod.'); return hvost(); }
  const posle = m => m.dvoe ? 'вдвоём' : m.partij === 0 ? 'без партий' : m.brosil ? 'бросил' : m.itog === 1 ? 'победа' : m.itog === 2 ? 'поражение' : 'без итога', tab = us => { const o = new Map(); for (const u of us) { const k = `${u.m.ekran || '—'} · ${posle(u.m)}`; o.set(k, (o.get(k) || 0) + 1); } return [...o].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k}: ${n} (${pc(n, us.length)})`).join('; '); };
  const vse = [...posl.values()], nov = vse.filter(u => (u.m.n | 0) <= novichok_do), sek = us => { const x = us.filter(u => !(u.m.boj_s > 0)).map(u => u.m.posle_s).filter(v => v >= 0).sort((a, b) => a - b); return x.length ? x[x.length >> 1] : null; };
  S.push(`  Заходов с письмом «выход»: ${vse.length}, телефонов ${new Set(vse.map(u => u.id)).size}`, `  Все: ${tab(vse)}`, `  Первые ${novichok_do} захода телефона (${nov.length}): ${nov.length ? tab(nov) : '—'}`,
    `  От конца последней партии до ухода, с (середина): все ${sek(vse) ?? '—'}, после победы ${sek(vse.filter(u => u.m.itog === 1 && !u.m.brosil)) ?? '—'}, после поражения ${sek(vse.filter(u => u.m.itog === 2 && !u.m.brosil)) ?? '—'}`,
    `  Партий за заход (середина): ${(x => x.length ? x[x.length >> 1] : '—')(vse.map(u => u.m.partij | 0).sort((a, b) => a - b))} · ушли посреди боя: ${vse.filter(u => u.m.boj_s > 0 && (u.m.ekran === 'boj' || u.m.ekran === 'pauza')).length}`);
  const kn = new Map(); for (const u of vse) if (u.m.knopka) kn.set(u.m.knopka, (kn.get(u.m.knopka) || 0) + 1); if (kn.size) S.push(`  Последняя кнопка: ${[...kn].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `${k} ${n}`).join(', ')}`);
  return hvost();
}
// Раздел сводки «Новички»: воронка и первые партии каждого новичка. Новичок по письмам «запуск»; если их ещё нет — по первой партии 1.1.
export function novichki(vse, zap, seichas = Date.now()) {
  const S = ['', '4. НОВИЧКИ (книга доводки, блок 2: открыл → первый ход → первая победа → вернулся)'], v = voronka(zap, vse, seichas);
  if (!v.otkryli) S.push('  Писем «запуск» от новых телефонов пока нет: они идут с версии игры со счётом новичков.');
  else { S.push(`  Открыли игру впервые: ${v.otkryli} · сделали первый ход: ${v.hod} (${pc(v.hod, v.otkryli)}) · взяли первую победу: ${v.pobeda} (${pc(v.pobeda, v.otkryli)}) · взяли ${v.pobed_n} побед: ${v.pobedN} (${pc(v.pobedN, v.otkryli)})`,
    `  Ушли, не сделав хода: ${v.ushliSrazu} (${pc(v.ushliSrazu, v.otkryli)}) · до первого хода, с (середина): ${v.doHodaSer ?? '—'} · вернулись в другой день: ${v.vernulis} из ${v.zhdali}, у кого следующий день уже наступил (${pc(v.vernulis, v.zhdali)})`); }
  const pervye = [...poKlyuchu(vse, p => p.id)].filter(([, ps]) => String(ps[0].m.ur).startsWith('1.1'));
  for (const [id, ps] of pervye) { const t0 = ps[0].t - ps[0].m.dlit * 1000, por = ps.find(p => p.m.itog === 2), iP = por ? ps.indexOf(por) : -1, sled = iP >= 0 ? ps[iP + 1] : null, za5 = ps.filter(p => p.t <= t0 + 300000).length, posl = ps[ps.length - 1];
    S.push(`  ${id} · первая партия ${vr(ps[0].t)}, ${ps[0].m.itog === 1 ? 'победа' : 'поражение'} за ${ps[0].m.dlit} с · партий за первые 5 минут ${za5} · первое поражение: ${por ? `${por.m.ur}, партия ${iP + 1}${sled ? `, до следующей партии ${Math.max(0, Math.round((sled.t - por.t) / 1000 - sled.m.dlit))} с` : ', больше не играл'}` : 'нет'} · всего партий ${ps.length}, последняя ${posl.m.ur}`); }
  if (!pervye.length) S.push('  Телефонов, начавших с уровня 1.1, в папке нет.');
  return S.join('\n');
}
// Сводка по группе партий: попыток, побед, сдался, средние из подробных логов.
export function gruppa(ps) {
  const dog = ps.filter(p => !p.m.brosil), sL = ps.filter(p => p.r), s = k => okr(sr(sL.map(p => p.r[k]).filter(x => x != null)), 2);
  return { partij: ps.length, pobed: dog.filter(p => p.m.itog === 1).length, porazh: dog.filter(p => p.m.itog === 2).length, sdalsya: ps.length - dog.length, dlit: okr(sr(ps.map(p => p.m.dlit).filter(x => x != null)), 0),
    sLogom: sL.length, temp: s('temp'), pervyjHod: s('pervyjHod'), dolMin: s('dolMin'), dolMax: s('dolMax'), smen: s('smenLidera'), hodovSop: s('hodovSop') };
}
const poKlyuchu = (ps, f) => { const o = new Map(); for (const p of ps) { const k = f(p); if (!o.has(k)) o.set(k, []); o.get(k).push(p); } return o; };
const urPoryadok = u => { const m = /^(\d+)\.(\d+)/.exec(u); return m ? +m[1] * 10 + +m[2] : /^с(\d)/.test(u) ? +u[1] * 30 + 39 : 9999; };
export function svodka(vse) {
  const S = [], g = gruppa(vse), versii = [...new Set(vse.map(p => p.m.v))].sort((a, b) => a - b);
  if (!vse.length) return 'СВОДКА ЛОГОВ: партий 0 — в папке нет писем партий';
  S.push(`СВОДКА ЛОГОВ: партий ${g.partij} (с подробным логом ${g.sLogom}), игроков ${new Set(vse.map(p => p.id)).size}, Неон ${versii.join(', ')}, с ${vr(vse[0].t)} по ${vr(vse[vse.length - 1].t)} (время UTC+8)`);
  S.push(`Итоги: побед ${g.pobed}, поражений ${g.porazh}, сдался ${g.sdalsya}; средняя партия ${g.dlit} с; с ошибкой скрипта ${vse.filter(p => p.m.oshibok).length}`, '', '1. ИГРОКИ (номер устройства случайный, имени нет)');
  for (const [id, ps] of poKlyuchu(vse, p => p.id)) { const q = gruppa(ps), posl = ps[ps.length - 1];
    const ks = k => okr(sr(ps.map(p => p.m[k] && p.m[k].k_s).filter(x => x != null)), 0), d50 = k => okr(sr(ps.map(p => p.m[k] && p.m[k].dolshe50).filter(x => x != null)));
    S.push(`  ${id} · ${telefon(posl.m.ua)} · партий ${q.partij} · побед ${pc(q.pobed, q.pobed + q.porazh)} · сдался ${q.sdalsya} · партия ${q.dlit} с${q.temp != null ? ` · ходов в минуту ${okr(q.temp)} · первый ход на ${okr(q.pervyjHod)} с` : ''} · последний уровень ${posl.m.ur} (${vr(posl.t)})${ks('plavn') != null ? ` · кадров в секунду: бой ${ks('plavn')} (дольше 50 мс ${d50('plavn')} %)${ks('plavn_vne') != null ? `, карта и итоги ${ks('plavn_vne')} (дольше 50 мс ${d50('plavn_vne')} %)` : ''}` : ''}`); }
  S.push('', '2. УРОВНИ (доля сил игрока: 0,5 — поровну; смен лидера — сколько раз перевес переходил)');
  const ur = [...poKlyuchu(vse, p => String(p.m.ur).replace(' переигровка', ''))].sort((a, b) => urPoryadok(a[0]) - urPoryadok(b[0]));
  for (const [u, ps] of ur) { const q = gruppa(ps), dog = q.pobed + q.porazh, metka = dog >= 3 && q.pobed / dog < 0.4 ? '  ← ТЯЖЁЛЫЙ' : dog >= 3 && q.pobed === dog && q.dolMin != null && q.dolMin >= 0.45 ? '  ← лёгкий: ни разу не отстал' : '';
    S.push(`  ${String(u).padEnd(10)} попыток ${String(q.partij).padStart(3)} · побед ${pc(q.pobed, dog).padStart(5)} · ${String(q.dlit).padStart(3)} с${q.sLogom ? ` · доля сил мин ${q.dolMin} макс ${q.dolMax} · смен лидера ${q.smen} · ходов соперника ${okr(q.hodovSop, 0)}` : ''}${metka}`); }
  const sL = vse.filter(p => p.r);
  if (sL.length) { S.push('', '3. ЗАКОНЫ И СОБЫТИЯ (в среднем на партию с этим законом; из подробных логов)');
    for (const [z, ps] of poKlyuchu(sL, p => p.m.zakon || 'без закона')) { const sob = {}; for (const p of ps) { for (const k in p.r.sobytiya) sob[k] = (sob[k] || 0) + p.r.sobytiya[k]; for (const k in p.r.schet) sob[k] = (sob[k] || 0) + p.r.schet[k]; }
      S.push(`  ${z} · партий ${ps.length} · побед ${pc(ps.filter(p => p.m.itog === 1).length, ps.length)} · ` + Object.entries(sob).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${okr(n / ps.length)}`).join(', ')); }
    S.push('  Имена событий: zahvat — захват, sshibka — сшибка, rozhd — рождение планеты, vylazka — вылазка соперника; «vystrel.2» — выстрелы Пушек соперника, «udar.1» — удары игрока по чужим планетам.'); }
  else S.push('', '3. Подробных логов пока нет: они идут с версии игры, где включена галочка «Логи партий».');
  return S.join('\n');
}
// Ход одной партии по секундам: посылы, события и силы в одну ленту.
export function hod(p) {
  const L = p.m.log, S = [`ПАРТИЯ ${p.id}/${p.t} · Неон ${p.m.v} · ${vr(p.t)} · уровень ${p.m.ur} · ${p.m.itog === 1 ? 'победа' : p.m.itog === 2 ? 'поражение' : 'не доиграна'}${p.m.brosil ? ' (сдался)' : ''} · ${p.m.dlit} с · закон ${p.m.zakon || 'нет'}`];
  if (!L) return S.concat('Подробного лога в письме нет.').join('\n');
  const kto = v => v === 1 ? 'игрок' : v === 2 ? 'соперник' : 'ничья', pl = id => { const d = L.pole.find(x => x[0] === id); return d ? `${d[3]}#${id}` : '#' + id; };
  S.push(`Мета: ${JSON.stringify(L.meta)}`, `Поле на старте: ` + L.pole.filter(d => d[7] == null).map(d => `${pl(d[0])}(${kto(d[4])} ${d[5]})`).join(' '), `Разбор: ${JSON.stringify(razobrat(L))}`, '');
  const lenta = [...L.hody.map(h => [h[0], 1, `${kto(h[1])} шлёт ${h[4]} искр: ${pl(h[2])} → ${pl(h[3])}`]), ...L.sob.map(e => [e[0], 2, `событие ${e[1]}${e[2] >= 0 ? ' ' + pl(e[2]) : ''}${e[3] ? ' (' + kto(e[3]) + ')' : ''}${e[4] ? ' ' + JSON.stringify(e[4]) : ''}`]),
    ...L.sily.map(s => [s[0], 0, `силы: игрок ${s[1]} искр на ${s[3]} планетах · соперник ${s[2]} на ${s[4]} · доля игрока ${okr(s[1] / Math.max(1, s[1] + s[2]), 2)}`])].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  for (const [t, , s] of lenta) S.push(`${t.toFixed(1).padStart(6)} с  ${s}`);
  S.push('', `Итог: ${JSON.stringify(L.itog)}`, `Частые события счётом: ${JSON.stringify(L.schet)}${L.obrezano ? ` · не влезло записей: ${L.obrezano}` : ''}`);
  return S.join('\n');
}
export function csv(vse) {
  const pol = ['igrok', 'vremya_ms', 'versiya', 'uroven', 'itog', 'sdalsya', 'dlit_s', 'kasaniy', 'zakon', 'oshibok', 'telefon', 'variant', 'mera_th', 'hodov', 'hodov_sop', 'temp', 'pervyj_hod_s', 'dol_min', 'dol_max', 'smen_lidera', 'zahvatov', 'zahvatov_sop', 'poteryano', 'k_s', 'k_s_vne', 'p95_vne_ms'];
  return [pol.join(';'), ...vse.map(p => { const r = p.r || {}, me = p.m.log ? p.m.log.meta : {};
    return [p.id, p.t, p.m.v, p.m.ur, p.m.itog, p.m.brosil ? 1 : 0, p.m.dlit, p.m.kasaniy, p.m.zakon, p.m.oshibok, telefon(p.m.ua), me.variant, okr(me.th, 2), r.hodov, r.hodovSop, r.temp, r.pervyjHod, r.dolMin, r.dolMax, r.smenLidera, r.zahvatov, r.zahvatovSop, r.poteryano, p.m.plavn ? p.m.plavn.k_s : '', p.m.plavn_vne ? p.m.plavn_vne.k_s : '', p.m.plavn_vne ? p.m.plavn_vne.p95_ms : ''].map(x => x == null ? '' : x).join(';'); })].join('\n') + '\n';
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const a = process.argv.slice(2), papka = a[0], op = k => { const i = a.indexOf(k); return i > 0 ? a[i + 1] : null; };
  if (!papka) { console.log('Как звать: node proby/neon/logi_razbor.mjs <папка> [--igrok id] [--partiya id/время] [--csv файл]'); process.exit(2); }
  const vse = prochitat(papka, op('--igrok') || (op('--partiya') || '').split('/')[0] || null);
  if (op('--partiya')) { const [id, t] = op('--partiya').split('/'), p = vse.find(x => x.id === id && String(x.t) === t); console.log(p ? hod(p) : 'Нет такой партии в папке: ' + op('--partiya')); process.exit(p ? 0 : 1); }
  console.log(svodka(vse)); if (!op('--igrok')) { console.log(novichki(vse, prochitatZapuski(papka))); console.log(uhody(prochitatUhody(papka), vse)); } if (op('--csv')) { fs.writeFileSync(op('--csv'), csv(vse)); console.log(`Таблица: ${op('--csv')}, строк ${vse.length}`); }
}
