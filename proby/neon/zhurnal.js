// Журнал партий для живой проверки (галочка zhurnal): одна строка на партию — узел, итог, время, доля сил, паузы между касаниями.
// Лаборатория отдаёт его текстом для чата кнопкой «Отправить журнал»: по нему подгоняем баланс и «руку» роботов.
const ITOG = { 1: 'победа', 2: 'поражение' };
// Пауза между касаниями: копим в поле партии S, чтобы сохранённая партия помнила её. t — игровое время касания.
export function kasanie(S, t) { if (S.kasPosl != null) { const p = t - S.kasPosl; S.pauzy = (S.pauzy || 0) + p; S.pauzaMax = Math.max(S.pauzaMax || 0, p); } S.kasPosl = t; }
export const okr = (x, n = 1) => x == null || !isFinite(x) ? null : Math.round(x * 10 ** n) / 10 ** n;
// Поля строки журнала из партии: nt — состояние подстройки партии (minDol, maxDol), может не быть.
export const polya = (S, nt) => ({ dolMin: okr(nt && nt.minDol, 2), dolMax: okr(nt && nt.maxDol, 2), pauzaSr: S.kasaniy > 1 ? okr((S.pauzy || 0) / (S.kasaniy - 1)) : null, pauzaMax: okr(S.pauzaMax) });
// Текст для чата: шапка и последние n строк, старые сверху.
export function zhurnalTekst(zh, n, versiya) {
  const z = zh.slice(-n), d = t => { const x = new Date(t * 1000), n = v => String(v).padStart(2, '0'); return `${n(x.getDate())}.${n(x.getMonth() + 1)} ${n(x.getHours())}:${n(x.getMinutes())}`; }; // время телефона
  return [`Журнал партий, ${versiya}, строк ${z.length}`, 'когда · узел · итог · с · касаний · доля сил мин–макс · пауза ср/макс, с',
    ...z.map(r => [d(r.kogda), r.stupen ? 'узел ' + r.stupen : 'без узла', r.brosil ? 'сдался' : ITOG[r.itog] || 'не доиграл', r.dlit, r.kasaniy ?? '—',
      r.dolMin == null ? '—' : `${r.dolMin}–${r.dolMax}`, r.pauzaSr == null ? '—' : `${r.pauzaSr}/${r.pauzaMax}`].join(' · '))].join('\n');
}
