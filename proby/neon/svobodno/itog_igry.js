// itog_igry.js — хозяин итога боя с компьютером (вид и слова — ekran_itog.js, путь решающего залпа — posled_liniya.js; описание игры, раздел 06_itog; АРИЗ design/neon_svobodno/itog_2312/ariz_ekran_itog_2312.md).
// Что показать, решает по фактам игры; касания превращает в действия. Там, где итога нет (бои 1–5, первое поле стража, конец похода), поле само уходит и приходит следующее.
// o: { K — ekran_itog.json, yaz, hran, BL — blok.js, luch, vPx, radius, znak(тип), metka(id), znaki(да), ton, shoroh, drozh, S(), P(), partiya(), vzyato(), chto() — чем кончился бой похода, prichina() — слова конца, если Ядро не взято (бой на время), 
//   luchshee(b|null) — прежнее лучшее время, pohod() — первый не взятый бой, blok(b) — взятый бой ещё раз, eshchePole() — то же случайное поле, novoePole() → Promise<да|нет>, domoj(), stoj(да) — бой стоит, gotovo() }
import { sozdat } from './ekran_itog.js';
import { nuzhen as nuzhenFinal } from './final_igry.js';
import { sozdatLiniyu, snimok } from './posled_liniya.js';
import { vzyatoBoev, dalnih } from './glavnyj_igry.js';
// Бой похода по номеру 1–80: тем же шагом, каким поход идёт сам
export function bojPoNomeru(BL, n) { let b = { blok: 1, uroven: 0, proigr: 0, vBloke: 0, boss: 0 }; for (let i = 1; i < n; i++) { b = BL.posle(b, true).sost; if (b.faza) b = BL.posle(b, true).sost; } return b; }
const SCHET = 'neon_itog_schet', zhdat = s => new Promise(f => setTimeout(f, s * 1000)), telo = document.body.classList;
export function sozdatItog(o) {
  const K = o.K;
  const LN = sozdatLiniyu({ luch: o.luch }), polya = () => ['pole', 'metki'].map(q => document.getElementById(q)); let Z = null, zanyat = false;
  const EI = sozdat({ K, yaz: o.yaz, kasanie, vPx: o.vPx, ton: o.ton, shoroh: o.shoroh, drozh: o.drozh, metka: o.metka, znaki: o.znaki, lopaet: o.lopaet, pokoj: b => o.pokoj && o.pokoj(b), zahvat: id => { const d = o.S().doma[id]; if (d) d.vlad = 1; } });
  const nashe = () => { const p = o.partiya(); return !!p && !p.onlajn && !p.vyzov && !p.pobej && !p.zavtra; }; // ответ другу и бой вдвоём кончаются на своих экранах
  // Миг взятия Ядра: до того, как игра записала исход, запоминаем, что было
  function konec(b) { if (!nashe()) return false; const p = o.partiya(), sluch = p.karta != null, u = p.urBlk || b; if (!sluch && !u) return false; Z = { sluch, b: u && { blok: u.blok, uroven: u.uroven, boss: u.boss || 0, faza: 0, proigr: 0, vBloke: 0 }, pere: !!p.urBlk, urok: !!p.urok, prezhde: o.luchshee(sluch ? null : u), klyuch: sluch ? 'k' + p.karta : `${u.blok}.${u.uroven}.${u.boss || 0}` }; return true; }
  // Тот же миг, исход записан, события шага ещё целы
  function snyat() { if (!Z || Z.pole) return; const S = o.S(); try { Z.liniya = LN.itog(S, o.P()); } catch (e) { Z.liniya = { puti: [] }; o.sboj && o.sboj(e); } /* путь залпа не посчитался: итог выходит без линии, игрок не остаётся на поле */ Z.pole = snimok(S, o.radius); gasit(S); }
  function gasit(S) { const n = Math.ceil(S.voiny.length / 6), shag = () => { if (S !== o.S() || !S.voiny.length) return; S.voiny.splice(0, n); setTimeout(shag, 50); }; shag(); } // искры в полёте гаснут за 0,3 с
  function pokazat() { const z = Z; if (!z) return; Z = null; const S = o.S(), pobeda = S.itog === 1, c = o.hran(SCHET) || {}, bylo = c.k === z.klyuch ? c : { p: 0, b: null }, L = z.liniya;
    const podryad = bylo.p + (pobeda ? 0 : 1), b = L.blizhe; /* у победы — сколько поражений было перед ней */ o.hran(SCHET, pobeda ? 0 : { k: z.klyuch, p: podryad, b: b == null ? bylo.b : bylo.b == null ? b : Math.min(b, bylo.b) });
    const vzyato = o.vzyato(), nomer = z.sluch ? undefined : vzyatoBoev(z.b, false) + 1, dalshe = !z.sluch && !z.pere && pobeda && o.chto() === 'faza'; tek = { ...z, pobeda, nomer };
    if (!dalshe && pobeda && !z.sluch && o.final && nuzhenFinal(o.hran, nomer, K.pohod, pobeda)) { zanyat = true; o.final().then(da => { zanyat = false; if (!da) pokazatItog(); /* поля для сцены не пришли: обычный итог, сцена в следующий раз с главного */ }, () => { zanyat = false; pokazatItog(); }); return; } // последний бой похода взят: вместо итога конец похода, один раз; не загрузился — обычный итог
    const pokazatItog = () => EI.vid({ pobeda, strazh: !!(z.b && z.b.boss) && !z.sluch, sluchajnoe: z.sluch, projdennyj: z.pere, urok: z.urok, nomer, vzyato, dalnee: K.pohod + dalnih(o.hran) + 1 /* после повтора боя 80 кнопка зовёт в тот же бой, что и главный: 81 плюс взятые дальние поля */, vremya: S.t, prezhde: z.prezhde, pole: z.pole, liniya: L, blizhe: b, blizheProshl: bylo.b, ostalos: L.ostalos, podryad, pochemu: pobeda || !o.pochemu ? '' : o.pochemu(), prichina: L.yadro < 0 ? o.prichina().replace(/!$/, '').toLowerCase().replace(/^./, q => q.toUpperCase()) : '' });
    if (!dalshe && pokazatItog()) return;
    otlet(pobeda, pobeda && !dalshe && nomer >= K.pohod, dalshe); } // экрана нет только у последнего боя похода (домой, к финалу) и у стража, отступившего на второе поле: оно встаёт само
  let tek = null;
  const cvetno = f => { for (const e of polya()) if (e) f(e.style); };
  // Без экрана: победа относит поле к моему Ядру, поражение гасит его; следующее поле встаёт само. Дома — после пятого и после последнего боя
  // Страж отступил на второе поле (faza): бой не кончен, поле никуда не летит — гаснет на месте за K.s.faza, иначе сжатая картинка на пустом экране читается как сбой
  const dvoe = () => !!(o.dvoe && o.dvoe()); // пока поле улетало, игрок принял зов друга: идёт дуэль, одиночное поле поверх неё не ставим
  async function otlet(pobeda, dom, faza) { zanyat = true; try { telo.add('itn'); await zhdat(.5); if (dvoe()) { chisto(); return; } const m = o.S().doma.find(d => d.tip === 'hq' && d.y > 0) || { x: 0, y: 5 } /* чужое Ядро стоит сверху, на y > 0: огонёк стража и отлёт поля идут от взятого Ядра, а не от своего */, [x, y] = o.vPx(m.x, m.y), t = faza ? K.s.faza : 1.2; if (faza && o.raund) { await o.raund(x, y); if (dvoe()) { chisto(); return; } } /* страж: огонёк из взятого Ядра заливает первый круг раундов до того, как поле погаснет */
    cvetno(s => { s.transformOrigin = `${x}px ${y}px`; s.transition = `transform ${t}s cubic-bezier(.2, .7, .2, 1), opacity ${t}s ease-in`; s.opacity = 0; if (pobeda && !faza) s.transform = 'scale(.17)'; }); await zhdat(t); if (dvoe()) { chisto(); return; }
    if (dom) { o.domoj(); chisto(); return; } o.pohod(); cvetno(s => { s.transition = 'none'; s.transform = ''; }); void document.body.offsetWidth; cvetno(s => { s.transition = 'opacity .6s'; s.opacity = 1; }); telo.remove('itn'); o.gotovo(); setTimeout(chisto, 650); } catch (e) { chisto(); throw e; } finally { zanyat = false; } }
  function chisto() { telo.remove('itn', 'itnov', 'itgas'); cvetno(s => { s.transition = s.transform = s.transformOrigin = s.opacity = ''; }); }
  // Следующий бой: старое поле гаснет, новое собирается вокруг двух клеток, потом бой идёт
  async function vBoj(postavit, tozhe = false) { /* tozhe — то же поле ещё раз: оно не уезжает, а гаснет и загорается на своём месте; влёт с двумя Ядрами остаётся новому полю */ zanyat = true; try { telo.add('itgas'); cvetno(s => { s.transition = 'opacity .15s'; s.opacity = 0; }); await zhdat(.15); /* поле, линия удара и свет Ядер гаснут одним движением: раньше поле пропадало разом, а линия с кружком висела в пустоте (31.12) */ if (dvoe()) { chisto(); return; } telo.add('itnov'); const da = await postavit(); if (da === false) { domoj(); return; } if (tozhe) { EI.zakryt(); cvetno(s => { s.transition = 'none'; s.transform = ''; s.opacity = 0; }); void document.body.offsetWidth; cvetno(s => { s.transition = 'opacity .25s'; s.opacity = 1; }); o.stoj(false); o.gotovo(); setTimeout(() => { if (!EI.otkryt()) chisto(); }, 300); return; } o.stoj(true); const S = o.S();
    EI.vhod({ doma: S.doma.filter(d => d.tip !== 'hq').map(d => ({ x: d.x, y: d.y, r: d.r, vlad: d.vlad, znak: o.znak(d.tip), chislo: Math.floor(d.n) })) }, () => { chisto(); EI.zakryt(); o.stoj(false); o.gotovo(); }); } finally { zanyat = false; } }
  function domoj() { EI.zakryt(); chisto(); o.domoj(); }
  function kasanie(chto, n) { if (zanyat || !tek) return; const z = tek, vz = o.vzyato();
    if (chto === 'eshche') vBoj(() => z.sluch ? o.eshchePole() : z.pere || z.pobeda ? o.blok(z.b, z.urok) : o.pohod(), true);
    else if (chto === 'novoe' || chto === 'drugoe' || chto === 'glav' && n > K.pohod) vBoj(o.novoePole); // «Другое поле» после трёх поражений: случайное поле, бой похода ждёт
    else if (chto === 'glav' && n > vz && o.cherezSet && o.cherezSet()) domoj(); /* меню «вся сеть»: в следующий бой ведёт оно — вылет из взятой звезды в сеть и нырок в следующую */
    else if (chto === 'glav') vBoj(() => n > vz ? o.pohod() : o.blok(bojPoNomeru(o.BL, n)));
    else if (chto === 'uroki') { domoj(); if (o.uroki) o.uroki(); } // после урока: обратно в список уроков
    else if (chto === 'projdennye' && o.projdennye) { domoj(); o.projdennye(z.nomer); } // «Пройденные бои» открываются на бою, с которого пришли
    else domoj(); }
  return { konec, snyat, pokazat, ujti: () => { if (EI.otkryt()) { EI.zakryt(); chisto(); } }, shag: () => { if (nashe()) LN.shag(o.S(), o.P()); }, zhdet: () => !!Z, idet: () => EI.otkryt() || zanyat, EI };
}
