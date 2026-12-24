// Сверка пересчёта в игре вдвоём (19.12; design/neon_svobodno/ariz_otkat_1912.md). Роман 18.12: «некоторые выстрелы не регистрируются когда… подмогу отправляешь».
// Ход друга приходит с опозданием, onlajn.js откатывает поле к его такту и пересчитывает. Пересчёт может изменить исход: захват появился (игрок его не видел)
// или пропал (игрок видел захват, которого нет). Модуль помнит показанные захваты по тактам и после отката отдаёт:
//  — новый захват — показать сейчас (опоздание — длина отката);
//  — пропавший захват ждёт zhdat_taktov: подмога часто не отбивает захват, а только откладывает его; если тот же захват случился позже — молчим (игрок его уже видел),
//    если нет — событие otbito { dom, vlad: защитник, kto: кто брал } — кольцо цвета защитника у планеты.
// Числа — neon.json → onlajn.otbito. Без DOM и THREE: сторож test_svob_sverka.mjs гоняет модуль на выдуманных событиях.
export function sozdat(O) {
  let pokaz = [], zhdut = []; const odin = (a, b) => a.dom === b.dom && a.vlad === b.vlad, ryadom = (a, b) => odin(a, b) && Math.abs(a._T - b._T) <= O.taktov;
  return {
    sbros() { pokaz = []; zhdut = []; },
    // обычный шаг: события sob с тактами _T, tik — такт «сейчас». Вернёт, что показать: захват, который игрок уже видел до отката, второй раз не идёт; срок ожидания вышел — «отбито»
    shag(sob, tik) { const out = [];
      for (const e of sob) { if (e.tip !== 'zahvat') { out.push(e); continue; } const j = zhdut.findIndex(q => odin(q.e, e)); if (j >= 0) { zhdut.splice(j, 1); pokaz.push(e); continue; } pokaz.push(e); out.push(e); }
      for (let i = zhdut.length - 1; i >= 0; i--) if (zhdut[i].do <= tik) { const q = zhdut.splice(i, 1)[0].e; out.push({ tip: 'otbito', dom: q.dom, vlad: q.byl, kto: q.vlad }); }
      if (pokaz.length > 300) pokaz = pokaz.filter(e => e._T > tik - 300); return out; },
    // откат: t0 — с какого такта (не включая) пересчитано; pere — события пересчёта с тактами; tik — такт «сейчас». Вернёт новые захваты, которые надо показать
    otkat(t0, pere, tik) { const bylo = pokaz.filter(e => e._T > t0), novye = pere.filter(e => e.tip === 'zahvat'), out = [];
      for (const e of novye) { if (bylo.some(q => ryadom(q, e))) continue; const j = zhdut.findIndex(q => odin(q.e, e)); pokaz.push(e); if (j >= 0) { zhdut.splice(j, 1); continue; } out.push(e); }
      for (const q of bylo) if (!novye.some(e => ryadom(q, e))) { pokaz.splice(pokaz.indexOf(q), 1); if (!zhdut.some(z => odin(z.e, q))) zhdut.push({ e: q, do: tik + O.zhdat_taktov }); }
      return out; },
    zhdut: () => zhdut.length };
}
;(globalThis.__sb || (globalThis.__sb = {}))['66bef53'] = 1;
