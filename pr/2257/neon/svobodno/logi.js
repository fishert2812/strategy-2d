// Лог партии для разбора (Роман 12.12: «логи игры!! Чтобы каждую Партию - чтобы массив данных можно было проанализировать»).
// Самописец без экрана: правила боя не трогает, только читает поле S каждый кадр. Числа — neon.json → logi.
// Лог уходит к нам в письме партии (posylka.js), разбор — node proby/neon/logi_razbor.mjs.
// Формат лога (f = 1), время t — секунды партии:
//   meta  — что за партия (уровень, закон, расклад, вариант поля, мера игрока) — даёт main.js;
//   pole  — поле на старте: [id, x, y, вид, цвет, искр, пара червоточины или -1];
//   hody  — посылы обоих: [t, цвет, откуда, куда, искр] (цвет 1 — игрок, 2 — соперник);
//           у посыла игрока не в свою планету дальше точка пальца x, y в клетках и ширина залпа (чем дольше держал, тем уже);
//   sily  — раз в shag_s секунд: [t, искр игрока, искр соперника, планет игрока, планет соперника];
//   snimki — раз в snimok_s секунд всё поле: [t, [цвет, искр] по планетам в порядке id];
//   sob   — редкие события: [t, вид, планета или -1, цвет или 0, прочее];
//   schet — частые события счётом: { 'вид.цвет': сколько };
//   chasy — скорость роста у соперника на тех же секундах, что sily, пока работает «Дирижёр» (dirizher.js → chasy);
//   itog  — конец партии — даёт main.js.
const okr = (x, n = 1) => Math.round(x * 10 ** n) / 10 ** n;
const dom = d => [d.id, okr(d.x, 2), okr(d.y, 2), d.tip, d.vlad, Math.floor(d.n), d.para == null ? -1 : d.para];
// Силы сторон: искры на планетах и в полёте.
export function sily(S) {
  const r = [0, 0, 0, 0, 0];
  for (const d of S.doma) if (d.vlad) { r[d.vlad] += Math.floor(d.n); r[d.vlad + 2]++; }
  for (const w of S.voiny) if (w.vlad && !w.ubit) r[w.vlad]++;
  return r.slice(1);
}

export function sozdatLog() {
  let L = null, K = null, videl = new WeakSet(), silT = 0, snT = 0, domov = 0;
  const snimok = S => [okr(S.t), ...S.doma.map(d => [d.vlad, Math.floor(d.n)])];
  // S — поле новой партии (null — лог выключен), k — числа logi, meta — что за партия.
  function nachat(S, k, meta) {
    L = null; K = k || null; if (!S || !K) return; videl = new WeakSet();
    for (const d of S.doma) for (const o of d.ochered) videl.add(o); // продолженная партия: старые посылы уже были
    L = { f: 1, meta: { ...meta, s: okr(S.t) }, pole: S.doma.map(dom), hody: [], sily: [[okr(S.t), ...sily(S)]], snimki: [snimok(S)], sob: [], schet: {}, obrezano: 0 };
    silT = S.t + K.shag_s; snT = S.t + K.snimok_s; domov = S.doma.length;
  }
  // Каждый кадр до разбора событий экраном: новые посылы, события S.sob, силы по часам партии.
  function kadr(S) {
    if (!L) return;
    for (const d of S.doma) for (const o of d.ochered) if (!videl.has(o)) { videl.add(o); if (o.pr || o.ry) continue; /* o.ry — планету поднял «Ряд», не жест; порох (svob.poroh) вылетел сам: в логе он событием poroh, не посылом */
      if (L.hody.length < K.hodov_max) L.hody.push([okr(S.t), d.vlad, d.id, o.v, o.ost + (o.dar || 0), ...(d.vlad === 1 && o.tx != null && !(o.cel >= 0) ? [okr(o.tx, 2), okr(o.ty, 2), okr(o.rb || 0, 2)] : [])]); else L.obrezano++; }
    for (const e of S.sob) {
      if (K.schitat.includes(e.tip)) { const kl = e.tip + '.' + (e.vlad || 0); L.schet[kl] = (L.schet[kl] || 0) + 1; continue; }
      if (L.sob.length >= K.sob_max) { L.obrezano++; continue; }
      const { tip, dom: dm, vlad, x, y, ...dop } = e, z = [okr(S.t), tip, dm == null ? -1 : dm, vlad || 0];
      if (Object.keys(dop).length) z.push(dop); L.sob.push(z);
    }
    for (; domov < S.doma.length; domov++) L.pole.push([...dom(S.doma[domov]), okr(S.t)]); // планета родилась в бою: в поле с временем рождения
    if (S.t >= silT) { if (S.hod2) (L.chasy = L.chasy || []).push(okr(S.hod2, 2)); L.sily.push([okr(S.t), ...sily(S)]); silT = S.t + K.shag_s; }
    if (S.t >= snT) { L.snimki.push(snimok(S)); snT = S.t + K.snimok_s; }
  }
  // Конец партии: последний замер и итог. Отдаёт лог и забывает его (вторая отдача той же партии — null).
  function konec(S, itog) {
    if (!L) return null; kadr(S); const r = L; L = null;
    r.sily.push([okr(S.t), ...sily(S)]); r.snimki.push(snimok(S)); r.itog = itog; return r;
  }
  return { nachat, kadr, konec, idet: () => !!L };
}

// Разбор одного лога в числа: кто вёл, сколько раз сменился лидер, темп, законы. Для сводки и сторожа.
export function razobrat(log) {
  const s = log.sily, dol = s.map(([t, a, b]) => [t, a + b ? a / (a + b) : 0.5]);
  let smen = 0, lid = 0; for (const [, d] of dol) { const l = d >= 0.55 ? 1 : d <= 0.45 ? 2 : 0; /* перевес — от 55 % сил: дрожь у середины не в счёт */ if (l && lid && l !== lid) smen++; if (l) lid = l; }
  const hod = v => log.hody.filter(h => h[1] === v), t = Math.max(1, s[s.length - 1][0] - s[0][0]), zah = v => log.sob.filter(e => e[1] === 'zahvat' && e[3] === v).length;
  const pervyj = hod(1)[0], vid = {}; for (const e of log.sob) vid[e[1]] = (vid[e[1]] || 0) + 1;
  return { dlit: okr(t), hodov: hod(1).length, hodovSop: hod(2).length, temp: okr(hod(1).length / (t / 60)), pervyjHod: pervyj ? pervyj[0] : null,
    dolMin: okr(Math.min(...dol.map(d => d[1])), 2), dolMax: okr(Math.max(...dol.map(d => d[1])), 2), dolKonec: okr(dol[dol.length - 1][1], 2), smenLidera: smen,
    zahvatov: zah(1), zahvatovSop: zah(2), poteryano: log.sob.filter(e => e[1] === 'zahvat' && e[3] === 2 && e[4] && e[4].byl === 1).length, sobytiya: vid, schet: log.schet };
}
