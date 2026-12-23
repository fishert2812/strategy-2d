// Журнал партий для живой проверки (галочка zhurnal): одна строка на партию — узел, итог, время, доля сил, паузы между касаниями.
// Лаборатория отдаёт его текстом для чата кнопкой «Отправить журнал»: по нему подгоняем баланс и «руку» роботов.
const ITOG = { 1: 'победа', 2: 'поражение' };
// Пауза между касаниями: копим в поле партии S, чтобы сохранённая партия помнила её. t — игровое время касания.
export function kasanie(S, t) { if (S.kasPosl != null) { const p = t - S.kasPosl; S.pauzy = (S.pauzy || 0) + p; S.pauzaMax = Math.max(S.pauzaMax || 0, p); } S.kasPosl = t; }
export const okr = (x, n = 1) => x == null || !isFinite(x) ? null : Math.round(x * 10 ** n) / 10 ** n;
// Поля строки журнала из партии: nt — состояние подстройки партии (minDol, maxDol), может не быть.
export const polya = (S, nt) => ({ dolMin: okr(nt && nt.minDol, 2), dolMax: okr(nt && nt.maxDol, 2), pauzaSr: S.kasaniy > 1 ? okr((S.pauzy || 0) / (S.kasaniy - 1)) : null, pauzaMax: okr(S.pauzaMax) });
// Удержание (Ш16а, мерка «ядро принято»): по всем строкам журнала. Сеанс рвётся, если между партиями дольше U.seans_min минут;
// «ещё сразу» — доля доигранных партий, после которых новая начата не позже U.srazu_s секунд; «назавтра» — из дней с игрой (кроме последнего) сколько раз играл и на следующий день.
export function uderzhanie(zh, U) {
  if (!zh.length) return null; let seansov = 1; const dni = new Set(), den = t => { const x = new Date(t * 1000); return Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / 864e5; };
  zh.forEach((r, i) => { dni.add(den(r.kogda)); if (i && r.kogda - (r.dlit || 0) - zh[i - 1].kogda > U.seans_min * 60) seansov++; });
  const dog = zh.filter(r => !r.brosil && r.itog), srazu = dog.filter(r => r.esche != null && r.esche <= U.srazu_s).length, d = [...dni].sort((a, b) => a - b).slice(0, -1);
  return { partij: zh.length, seansov, zaSeans: okr(zh.length / seansov), srazu: dog.length ? Math.round(100 * srazu / dog.length) : null, nazavtra: d.filter(x => dni.has(x + 1)).length, dnej: d.length };
}
const uderzhStroka = u => u && `Удержание: сеансов ${u.seansov}, партий за сеанс ${u.zaSeans}, ещё сразу ${u.srazu == null ? '—' : u.srazu + ' %'}, назавтра ${u.dnej ? u.nazavtra + ' из ' + u.dnej + ' дн.' : '—'}`;
// Текст для чата: шапка, последние n строк (старые сверху) и строка удержания по всему журналу (U — числа zhurnal.uderzh).
export function zhurnalTekst(zh, n, versiya, U) {
  const z = zh.slice(-n), d = t => { const x = new Date(t * 1000), n = v => String(v).padStart(2, '0'); return `${n(x.getDate())}.${n(x.getMonth() + 1)} ${n(x.getHours())}:${n(x.getMinutes())}`; }; // время телефона
  return [`Журнал партий, ${versiya}, строк ${z.length}`, 'когда · узел · итог · с · касаний · доля сил мин–макс · пауза ср/макс, с',
    ...z.map(r => [d(r.kogda), r.stupen ? 'узел ' + r.stupen : 'без узла', r.brosil ? 'сдался' : ITOG[r.itog] || 'не доиграл', r.dlit, r.kasaniy ?? '—',
      r.dolMin == null ? '—' : `${r.dolMin}–${r.dolMax}`, r.pauzaSr == null ? '—' : `${r.pauzaSr}/${r.pauzaMax}`].join(' · ')), ...(U && zh.length ? [uderzhStroka(uderzhanie(zh, U))] : [])].join('\n');
}
// «Рука» роботов из журнала живых партий (Ш7): ход робота — середина пауз между касаниями; живые победы и попытки по узлам.
// tekst — то, что игрок прислал кнопкой «Отправить журнал» (можно несколько журналов подряд). Нет пауз — руки нет (null).
export function ruka(tekst) {
  const pauzy = [], uzly = {};
  for (const s of String(tekst).split('\n')) { const c = s.split(' · '); if (c.length < 7 || !/^узел \d+$|^без узла$/.test(c[1])) continue;
    const p = parseFloat(c[6]); if (isFinite(p) && p > 0) pauzy.push(p);
    const n = +(c[1].match(/\d+/) || [0])[0]; if (n && c[2] !== 'не доиграл') { const u = uzly[n] = uzly[n] || { pobed: 0, popytok: 0 }; u.popytok++; u.pobed += c[2] === 'победа'; } }
  if (!pauzy.length) return null; pauzy.sort((a, b) => a - b);
  return { hod_s: okr(pauzy[Math.floor(pauzy.length / 2)]), partij: pauzy.length, uzly };
}
;(globalThis.__sb || (globalThis.__sb = {}))['90eaeb7'] = 1;
