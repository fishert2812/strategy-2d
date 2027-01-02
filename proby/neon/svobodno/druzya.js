// Друзья и «кто в сети» (план до выпуска, Ш12б; Роман 04.12: «добавлять в друзья и видели друг друга в онлайне»).
// Без регистрации: телефон сам придумывает себе невидимый номер, имя — «Игрок 1234», меняется в списке.
// В приложении для App Store (window.Capacitor или ?imena=nabor) свободного текста от игроков нет (правило Apple 1.2):
// имя — из набора слов («Синий Кит 42», imena.js), по сети идёт число `im`, чужой текст `imya` на экран не попадает, ввода имени нет.
// В браузере всё по-прежнему: имя вводят руками, друг его видит. Число `im` шлют оба, поэтому в приложении у игрока из браузера имя из набора.
// Друзья появляются сами — кто сыграл с тобой вдвоём; второй путь — ссылка «Добавь меня» (?drug_id=): игра спрашивает игрока плашкой (dvoih.js), сама никого не добавляет.
// «В сети»: открытый телефон кладёт в ящик записку «я тут» (с хранением) в трубку s2d-neon/u/<номер>/s, а ящику
// оставлено «завещание» — пропал без слов, ящик сам кладёт «не в сети». «Позвать» — письмо в трубку друга …/zov.
import { svyaz, vkladki, KOREN } from './svyaz.js';

import { tx } from './teksty.js';
import { imya as imyaIz, chislo, godno, sluchajnoe } from './imena.js';
import { osnova } from './ssylki.js';
import { izSekreta, goden as godenN } from './zamok_vstrechi.js';
const GODEN = /^[a-z0-9]{1,24}$/; // номер игрока, как его делает sozdatDruzej. Номер встаёт в адрес трубки, а там «#», «+» и «/» — свои знаки: с таким «другом» ящик рвёт связь снова и снова
export function sozdatDruzej(c) { // c: D, $, Q (параметры адреса), zovut(z) — друг зовёт в партию, obnovit() — список поменялся
  const O = c.D.onlajn.druzya, sfx = c.Q.get('profil') || '', KY = 'neon_ya' + sfx, KD = 'neon_druzya' + sfx, KN = 'neon_novyj' + sfx; // profil — для проверки двумя окнами
  const chitat = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (_) { return d; } }, pisat = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const nabor = !!window.Capacitor || c.Q.get('imena') === 'nabor', nm = q => imyaIz(c.D.imena, chislo(q.im, q.id)); // nabor — режим приложения: имена только из набора слов
  const chisto = s => String(s).replace(/[<>"']/g, ch => ({ '<': '‹', '>': '›', '"': '”', "'": '’' })[ch]); // имя друга — чужой текст: разметкой на экране не станет, даже если лежит в памяти с прежних версий
  const pokaz = q => nabor ? nm(q) : chisto(q.imya || tx(c.D.tekst, 'vdvoem.drug')).slice(0, 24); // имя игрока q { id, im, imya } на экране: в приложении чужой текст не показываем
  let ya = chitat(KY, null); if (!ya) { const r = crypto.getRandomValues(new Uint32Array(2)); ya = { id: r[0].toString(36) + r[1].toString(36), imya: tx(c.D.tekst, 'vdvoem.igrok', { n: 1000 + r[0] % 9000 }) }; pisat(KY, ya); pisat(KN, 1); }
  if (!godno(ya.im)) { ya.im = nabor ? sluchajnoe() : chislo(null, ya.id); pisat(KY, ya); } const moe = () => nabor ? nm(ya) : ya.imya; // своё имя, как его видят другие в этом режиме
  let druzya = chitat(KD, []); { const g = druzya.filter(d => d && GODEN.test(d.id)); if (g.length !== druzya.length) pisat(KD, druzya = g); } /* негодный номер мог лечь в память от прежних версий */ let sv = null, gotov = false, vidno = !document.hidden; const sost = {}; // sost[id] — последняя записка друга
  const rek = {}; let rekMoj = null, naRek = null; /* рекорды уровней: rek[id] — { ключ уровня: секунды } из трубки друга …/rek; rekMoj — своё письмо, ждёт связи */ const vyz = {}; let vyzMoj = null, naVyz = null; // вызов дня: vyz[id] — письмо друга { den, t, imya } из его трубки …/vyzov; vyzMoj — своё письмо, ждёт связи
  const tr = (id, k) => `${KOREN}/u/${id}/${k}`;
  // Зов под замком (АРИЗ design/pochinki_0201/ariz_vstrecha_zamok.md): у пары, которая уже встречалась под замком, есть общий секрет (его кладёт onlajn.js → sekret). Зов такой паре закрыт им: номера приглашения на сервере не видно.
  // d.ps — секрет, про который я знаю, что он есть у друга; d.pk — новый секрет хозяина встречи, пока друг его не подтвердил (ответ хозяина мог до друга не дойти: друг ушёл со встречи раньше). Подтверждение — любое письмо друга, закрытое этим секретом; друг шлёт его сам (слово 'ps').
  // Пары без секрета (друг добавлен ссылкой «Добавь меня» или встречались до этой версии) зовут открыто: kod — метка звонка для игры старой версии, nm — номер. Открытому зову от имени друга, с которым секрет есть, не верим — отвечаем закрытым 'ps', и если секреты разошлись, они сойдутся сами.
  const ZDL = c.D.onlajn.zamok.dlina, goden = k => godenN(String(k == null ? '' : k), ZDL), zmk = {}, zamS = ps => zmk[ps] || (zmk[ps] = izSekreta(ps)), metki = {}, zhdutS = {}, psT = {};
  const zakrytoe = (d, o, T) => { zamS(d.ps).then(z => z.zakryt(o, T)).then(p => { if (sv) sv.poslat({ od: ya.id, z: p.z }, T); }).catch(() => {}); }, skazatPs = d => { const t = Date.now(); if (!d || !d.ps || !sv || t - (psT[d.id] || 0) < 3000) return; psT[d.id] = t; zakrytoe(d, { ot: { id: ya.id, im: ya.im, imya: moe() }, sl: 'ps', t }, tr(d.id, 'zov')); };
  async function zovZakryt(d, m, t) { for (const k of ['ps', 'pk']) { const ps = d[k]; if (!ps) continue; const o = await (await zamS(ps)).otkryt({ z: m.z }, t).catch(() => null); if (o && o.ot && o.ot.id === d.id) { if (k === 'pk') { d.ps = d.pk; delete d.pk; pisat(KD, druzya); } if (o.sl !== 'ps') zovPrishel(o, true); return; } } skazatPs(d); /* не открылось: секреты разошлись — говорим своим */ }
  function zovPrishel(m, podZamkom) { if (!m || !m.ot || !GODEN.test(m.ot.id) || m.ot.id === ya.id) return; const d0 = druzya.find(x => x.id === m.ot.id); if (!podZamkom && d0 && d0.ps && m.kod) return skazatPs(d0); /* у кого секрет только «пока» (друг ответа хозяина не слышал), тот открытому зову верит: иначе друг до него не дозовётся */
    if (!podZamkom && goden(m.nm)) { metki[m.nm] = String(m.kod || ''); m.kod = m.nm; } delete m.nm; m.ot = { id: String(m.ot.id), im: m.ot.im, imya: pokaz(m.ot) }; dobavit(m.ot); if (m.kod && Date.now() - (m.t || 0) < O.zov_s * 1000) c.zovut(m); }
  const svoe = () => !!ya.svoe || !/^\D*\d{4}$/.test(ya.imya); /* блок 5, 5.7: имя «Игрок 1234» игрок не выбирал — в поле зовём «Твоё имя», друг видит прежнее */
  const zapiska = () => { if (!gotov) return; sv.poslat({ v: vidno ? 1 : 0, im: ya.im, imya: moe(), t: Date.now() }, tr(ya.id, 's'), true); };
  function podkl() { // одна связь на всё: своя трубка приглашений и трубки «я тут» всех друзей
    if (sv) sv.zakryt(); sv = null; gotov = false; if (c.Q.get('bot') || !druzya.length && chitat(KN, 0)) return; // новый телефон (имя создано этой версией), друзей нет, ссылки «Добавь меня» не давал: слушать некого. Кто играл раньше, слушает, как прежде: его ссылка могла уже уйти другу. Каждый зритель роликов иначе занимал бы место на общем сервере (АРИЗ design/otkrytyj_test/ariz_otzyv.md)
    sv = (c.Q.get('svyaz') === 'vkladki' ? vkladki : svyaz)(c.D.onlajn.brokery[0], [tr(ya.id, 'zov'), ...druzya.map(d => tr(d.id, 's')), ...druzya.map(d => tr(d.id, 'vyzov')), ...druzya.map(d => tr(d.id, 'rek'))], tr(ya.id, 's'), pismo, s => { gotov = s === 'svyaz'; zapiska(); vyzSlat(); rekSlat(); }, { t: tr(ya.id, 's'), m: { v: 0, im: ya.im, imya: moe(), t: 0 } });
  }
  const vyzSlat = () => { if (vyzMoj && gotov && sv.poslat(vyzMoj, tr(ya.id, 'vyzov'), true)) vyzMoj = null; }; // с хранением: друг увидит время, когда откроет карту
  const rekSlat = () => { if (rekMoj && gotov && sv.poslat(rekMoj, tr(ya.id, 'rek'), true)) rekMoj = null; }; // с хранением: друг увидит рекорды, когда откроет карту
  function pismo(m, t) {
    { const d = druzya.find(q => t === tr(q.id, 'rek')); if (d) { if (m && m.rek && typeof m.rek === 'object') { const r = {}; for (const k of Object.keys(m.rek).slice(0, O.rek_urovnej)) if (+m.rek[k] > 0) r[String(k).slice(0, 6)] = +m.rek[k]; rek[d.id] = r; if (naRek) naRek(); } return; } }
    { const d = druzya.find(q => t === tr(q.id, 'vyzov')); if (d) { if (m && m.den > 0 && m.t > 0) { vyz[d.id] = { den: +m.den, t: +m.t }; if (naVyz) naVyz(); } return; } }
    if (t === tr(ya.id, 'zov')) { if (m && typeof m.od === 'string' && typeof m.z === 'string') { const d = druzya.find(x => x.id === m.od); if (d && (d.ps || d.pk)) zovZakryt(d, m, t); return; } zovPrishel(m, false); return; }
    const d = druzya.find(q => t === tr(q.id, 's')); if (!d) return; sost[d.id] = m; if ((m.imya && m.imya !== d.imya) || (godno(m.im) && m.im !== d.im)) { if (m.imya) d.imya = String(m.imya).slice(0, 24); if (godno(m.im)) d.im = m.im; pisat(KD, druzya); } c.obnovit();
  }
  function dobavit(q, otvet = false) { // q: { id, im, imya }; otvet — сказать ему, чтобы и он нас добавил
    if (!q || !GODEN.test(q.id) || q.id === ya.id) return; const d = druzya.find(x => x.id === q.id);
    if (d) { if ((q.imya && d.imya !== q.imya) || (godno(q.im) && d.im !== q.im)) { if (q.imya) d.imya = String(q.imya).slice(0, 24); if (godno(q.im)) d.im = q.im; pisat(KD, druzya); } return; }
    { const id = String(q.id); druzya.push({ id, im: chislo(q.im, id), imya: String(q.imya || tx(c.D.tekst, 'vdvoem.drug')).slice(0, 24), ...(zhdutS[id] ? { [zhdutS[id][1] ? 'ps' : 'pk']: zhdutS[id][0] } : {}) }); const tv = zhdutS[id] && zhdutS[id][1]; delete zhdutS[id]; if (tv) setTimeout(() => skazatPs(druzya.find(x => x.id === id)), 1800); } pisat(KD, druzya); podkl(); c.obnovit();
    if (otvet) setTimeout(() => sv && sv.poslat({ ot: { id: ya.id, im: ya.im, imya: moe() }, t: Date.now() }, tr(q.id, 'zov')), 1500);
  }
  const vSeti = id => { const m = sost[id]; return !!m && m.v === 1 && Date.now() - m.t < O.zhiv_s * 1000; };
  document.addEventListener('visibilitychange', () => { vidno = !document.hidden; zapiska(); });
  setInterval(zapiska, O.zapiska_s * 1000); setInterval(() => c.obnovit(), 15000); // записка «я тут» свежая; кто молчит дольше zhiv_s — не в сети
  // Ссылка «Добавь меня»: ждёт ответа игрока. Ответил (или спрашивать не о чем) — её слова уходят из адреса, перезагрузка не спросит снова.
  let gost = null; const izAdresa = () => { try { const u = new URL(location.href); for (const k of ['drug_id', 'im', 'imya']) u.searchParams.delete(k); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (_) {} };
  { const id = c.Q.get('drug_id'); if (GODEN.test(id || '') && id !== ya.id && !druzya.some(d => d.id === id)) gost = { id, im: c.Q.has('im') ? +c.Q.get('im') : null, imya: c.Q.get('imya') || tx(c.D.tekst, 'vdvoem.drug') }; else if (id !== null) izAdresa(); }
  podkl();
  return {
    ya: () => ({ id: ya.id, im: ya.im, imya: moe() }), bezImeni: () => !nabor && !svoe(), nabor, dobavit, vSeti, pokaz, /* pokaz — имя друга для дома-галактики (dom.js): он читает список друзей из памяти сам */ spisok: () => druzya.map(({ ps, pk, ...d }) => ({ ...d, imya: pokaz(d), v: vSeti(d.id) })), /* секрет пары из памяти наружу не отдаём */
    sekret(id, ps, tverdo) { if (!GODEN.test(id) || id === ya.id || typeof ps !== 'string' || ps.length !== 43) return; const d = druzya.find(x => x.id === id); if (!d) { zhdutS[id] = [ps, tverdo]; return; } // tverdo — я друг встречи и слышал ответ хозяина: секрет у него точно есть. Хозяин кладёт секрет «пока» (pk) и ждёт моего слова
      if (tverdo) { if (d.ps !== ps || d.pk) { d.ps = ps; delete d.pk; pisat(KD, druzya); } psT[id] = 0; skazatPs(d); for (const ms of [2500, 7000]) setTimeout(() => { psT[id] = 0; skazatPs(druzya.find(x => x.id === id)); }, ms); } else if (d.ps !== ps && d.pk !== ps) { d.pk = ps; pisat(KD, druzya); } }, estSekret: id => { const d = druzya.find(x => x.id === id); return !!(d && d.ps); },
    zovi(id, kod, b, sl = '', zv = '') { if (!sv) return sv; const d = druzya.find(x => x.id === id), o = { ot: { id: ya.id, im: ya.im, imya: moe() }, kod, b, t: Date.now(), ...(sl ? { sl } : {}) }, T = tr(id, 'zov'); if (zv) metki[kod] = zv;
      if (d && d.ps) { if (!gotov) return false; zakrytoe(d, o, T); return true; }
      return sv.poslat(goden(kod) ? { ...o, kod: metki[kod] || '', nm: kod } : o, T); }, // sl — слово о зове: '' зову, 'snyat' передумал; ответы: 'vidno', 'boj', 'zanyat', 'net'
    prosit: () => { if (gost && druzya.some(d => d.id === gost.id)) { gost = null; izAdresa(); } return gost && pokaz(gost); }, // подружились, пока вопрос ждал (он позвал сам): спрашивать не о чем
    otvet(da) { const q = gost; gost = null; if (!q) return; izAdresa(); if (da) dobavit(q, true); }, // prosit — имя того, чья ссылка «Добавь меня» ждёт ответа
    ubrat(id) { druzya = druzya.filter(d => d.id !== id); pisat(KD, druzya); podkl(); },
    drugoeImya() { ya.im = sluchajnoe(); pisat(KY, ya); zapiska(); return moe(); }, // приложение, кнопка у имени: другое имя из набора
    imya(s) { if (nabor) return; s = String(s || '').trim().slice(0, 24); if (!s) return; ya.imya = s; ya.svoe = 1; pisat(KY, ya); zapiska(); },
    vyzovPoslat(den, t) { vyzMoj = { den, t: Math.round(t), imya: moe() }; vyzSlat(); }, // своё лучшее время вызова дня — в свою трубку
    vyzovDruga(den) { let r = null; for (const d of druzya) { const m = vyz[d.id]; if (m && m.den === den && (!r || m.t < r.t)) r = { imya: pokaz(d), t: m.t }; } return r; }, // лучшее время друга за этот день или null
    rekPoslat(r) { rekMoj = { imya: moe(), rek: r }; rekSlat(); }, // свои лучшие времена всех уровней — в свою трубку
    rekDruzej() { const r = {}; for (const d of druzya) { const m = rek[d.id] || {}; for (const k in m) if (!r[k] || m[k] < r[k].t) r[k] = { imya: pokaz(d), t: m[k] }; } return r; }, // по каждому уровню: лучшее время среди друзей и чьё оно
    rekZhdat(fn) { naRek = fn; }, // fn — из ящика пришли рекорды друга (null — больше не ждём)
    vyzovZhdat(fn) { naVyz = fn; }, // fn — из ящика пришло время друга (null — больше не ждём)
    ssylka: () => { pisat(KN, 0); if (!sv) podkl(); return `${osnova(c.D.ssylki)}?drug_id=${ya.id}&im=${ya.im}&imya=${encodeURIComponent(moe())}`; },
  };
}
