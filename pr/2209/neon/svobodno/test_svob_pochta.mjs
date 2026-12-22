// test_svob_pochta: почта у моей звезды (pochta.js, доска строка 20) — без браузера.
// Письмо кладётся; второе от того же друга заменяет первое; шестое вытесняет самое старое; письмо старше 48 часов уходит; взятое исчезает; письмо студии приходит один раз.
// Самопроверка: почта с правилом «писем 2» обязана дать другое число — проверка числа писем не слепая.
// Запуск: node proby/neon/svobodno/test_svob_pochta.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { sozdat } from './pochta.js';
const tut = path.dirname(fileURLToPath(import.meta.url)), Z = JSON.parse(fs.readFileSync(path.join(tut, 'galaktika.json'), 'utf8')).dom.pochta, NV = JSON.parse(fs.readFileSync(path.join(tut, 'novosti.json'), 'utf8'));
let n = 0, plohih = 0, T = 1e12; const ok = (u, t) => { n++; console.log((u ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!u) plohih++; };
const pam = {}, mem = { getItem: k => k in pam ? pam[k] : null, setItem: (k, v) => { pam[k] = String(v); } }, P = sozdat({}, { mem, klyuch: 'p', chas: () => T });
ok(Z.max === 5 && Z.chasov === 48 && Array.isArray(NV.pisma) && NV.pisma.length === 0, `правила из galaktika.json: писем ${Z.max}, часов ${Z.chasov}; писем студии в novosti.json ${NV.pisma.length}`);
ok(P.spisok(Z).length === 0, 'пустая почта: писем нет');
const id = P.polozhit({ rod: 'drug', ot: 'd1', imya: 'Давид' }); ok(id === 'drug:d1' && P.spisok(Z).length === 1 && P.spisok(Z)[0].imya === 'Давид', 'зов друга лёг письмом');
T += 60e3; P.polozhit({ rod: 'drug', ot: 'd1', imya: 'Давид' }); ok(P.spisok(Z).length === 1 && P.spisok(Z)[0].t === T, 'второй зов того же друга заменил первый');
ok(P.polozhit({ rod: 'drug', imya: 'Никто' }) === '' && P.spisok(Z).length === 1, 'письмо без отправителя не кладётся');
for (let i = 2; i <= 7; i++) { T += 1e3; P.polozhit({ rod: 'drug', ot: 'd' + i, imya: 'Друг ' + i }); }
const s5 = P.spisok(Z); ok(s5.length === 5 && s5[0].ot === 'd3' && s5[4].ot === 'd7', `семь писем: на небе ${s5.length}, самые старые ушли (первое от ${s5[0].ot})`);
ok(P.spisok({ ...Z, max: 2 }).length === 2, 'самопроверка: при правиле «писем 2» их 2, а не 5');
const p = P.vzyat('drug:d7'); ok(p && p.ot === 'd7' && P.spisok(Z).length === 1 && !P.vzyat('drug:d7'), 'взятое письмо исчезло, второй раз его не взять');
T += 49 * 3600e3; ok(P.spisok(Z).length === 0 && JSON.parse(pam.p).length === 0, 'через 49 часов письма улетели сами');
ok(P.novosti([{ kod: 'n1', imya: 'Неон' }]) === 1 && P.novosti([{ kod: 'n1', imya: 'Неон' }]) === 0 && P.spisok(Z).length === 1 && P.spisok(Z)[0].rod === 'studiya', 'письмо студии пришло один раз');
pam.p = 'мусор'; ok(P.spisok(Z).length === 0, 'испорченная запись не роняет почту');
console.log(plohih ? `svob_pochta: ПРОВАЛ ${plohih} из ${n}` : `svob_pochta: ок, проверок ${n}`); process.exit(plohih ? 1 : 0);
