// test_svob_slovar: одно имя — одна вещь на всю игру, по-русски и по-английски (доска, 170; список design/versiya_3/imena.md).
// Читает neon.json, en.json и имена уровней; словарь — test_svob_slovar.json. Без браузера, меньше секунды.
// 1) забытых имён («узел», «босс», «Retry»…) в текстах игрока нет; 2) одна кнопка зовётся одинаково на всех экранах;
// 3) у каждой подсказки урока есть английская пара. Самопроверка: нарочно испорченные тексты обязаны дать красное.
import fs from 'node:fs';
const D = new URL('./', import.meta.url), chitat = f => JSON.parse(fs.readFileSync(new URL(f, D), 'utf8'));
const put = (o, p) => p.split('.').reduce((q, k) => q && q[k], o);
const stroki = (o, p = '') => typeof o === 'string' ? [[p, o]] : !o || typeof o !== 'object' ? [] : Object.entries(o).filter(([k]) => k[0] !== '_').flatMap(([k, v]) => stroki(v, p ? p + '.' + k : k));
export function poroki(S, ru, en, urovni) {
  const P = [], net = (yaz, spisok) => { for (const q of S.net[yaz]) { const r = new RegExp(`(?<![\\p{L}])(?:${q})(?![\\p{L}])`, 'iu'); for (const [p, s] of spisok) if (r.test(s)) P.push(`${yaz} ${p}: «${s}» — забытое имя`); } };
  // en.json кладёт игровые данные в dannye, а тексты и соперников — в корень: берём обе стороны
  const enGde = p => put(en, p) ?? put(en.dannye, p);
  net('ru', [...S.gde.flatMap(p => stroki(put(ru, p), p)), ...stroki(urovni.ru, 'urovni')]);
  net('en', [...S.gde.flatMap(p => stroki(enGde(p), p)), ...stroki(urovni.en, 'urovni')]);
  for (const [imya, klyuchi] of Object.entries(S.raven)) { const [r, e] = imya.split('|'); for (const k of klyuchi) { if (put(ru.tekst, k) !== r) P.push(`ru ${k}: «${put(ru.tekst, k)}», а должно быть «${r}»`); if (put(en.tekst, k) !== e) P.push(`en ${k}: «${put(en.tekst, k)}», а должно быть «${e}»`); } }
  for (const k of S.bez_roda) if (/\} (?:\p{L}+(?:ял|ал|ил|ел|ен|ан)|разбит)(?!\p{L})/u.test(put(ru.tekst, k))) P.push(`ru ${k}: «${put(ru.tekst, k)}» — имена разного рода (Ядро, Страж), слово должно подходить всем`);
  for (const p of S.pary) for (const k of Object.keys(put(ru, p))) if (k[0] !== '_' && !(enGde(p) || {})[k]) P.push(`en ${p}.${k}: нет английской пары`);
  return P;
}
const S = chitat('test_svob_slovar.json'), ru = chitat('neon.json'), en = chitat('en.json');
const imena = U => U.bloki.map(b => [b.imya, ...(b.urovni || []).map(u => typeof u === 'string' ? u : u.imya || '')]);
const U = { ru: ['urovni.json', 'urovni_k.json'].map(f => imena(chitat(f))), en: imena(en.urovni) };
let krasno = 0; const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) krasno++; };
const chislo = S.gde.reduce((n, p) => n + stroki(put(ru, p)).length, 0);
nado(chislo > 500, `прочитано строк игрока по-русски: ${chislo}`);
const P = poroki(S, ru, en, U); P.forEach(p => console.log('    ' + p)); nado(!P.length, `имена единые, расхождений ${P.length}`);
const slomat = (t, f, zhdem) => { const [r, e, u] = structuredClone([ru, en, U]); f(r, e, u); const q = poroki(S, r, e, u); nado(q.length > P.length && q.some(x => x.includes(zhdem)), `самопроверка: ${t} — сторож краснеет`); };
slomat('«узел» вернулся в паузу', r => { r.tekst.pauza.uzel = 'Узел {n}'; }, 'pauza.uzel');
slomat('BOSS вернулся по-английски', (r, e) => { e.tekst.menu.boss = ' · BOSS'; }, 'menu.boss');
slomat('кнопка повтора снова «Реванш»', r => { r.tekst.itog.kn_revansh = 'Реванш'; }, 'itog.kn_revansh');
slomat('старое имя уровня', (r, e, u) => { u.ru[0][0][1] = 'Шашлык'; }, 'urovni');
slomat('«Сонное Ядро разбит»', r => { r.tekst.itog.razbit = '{imya} разбит'; }, 'itog.razbit');
slomat('подсказка урока без перевода', (r, e) => { delete e.dannye.svob.uroki_slova['1.3']; }, 'uroki_slova');
console.log(krasno ? `svob_slovar: красных ${krasno}` : 'svob_slovar: всё зелёное'); process.exit(krasno ? 1 : 0);
