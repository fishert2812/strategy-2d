// Друзья и «кто в сети» (план до выпуска, Ш12б; Роман 04.12: «добавлять в друзья и видели друг друга в онлайне»).
// Без регистрации: телефон сам придумывает себе невидимый номер, имя — «Игрок 1234», меняется в списке.
// В приложении для App Store (window.Capacitor или ?imena=nabor) свободного текста от игроков нет (правило Apple 1.2):
// имя — из набора слов («Синий Кит 42», imena.js), по сети идёт число `im`, чужой текст `imya` на экран не попадает, ввода имени нет.
// В браузере всё по-прежнему: имя вводят руками, друг его видит. Число `im` шлют оба, поэтому в приложении у игрока из браузера имя из набора.
// Друзья появляются сами — кто сыграл с тобой вдвоём; второй путь — ссылка «Добавь меня» (?drug_id=).
// «В сети»: открытый телефон кладёт в ящик записку «я тут» (с хранением) в трубку s2d-neon/u/<номер>/s, а ящику
// оставлено «завещание» — пропал без слов, ящик сам кладёт «не в сети». «Позвать» — письмо в трубку друга …/zov.
import { svyaz, vkladki, KOREN } from './svyaz.js?b=9c5b822';

import { tx } from './teksty.js?b=9c5b822';
import { imya as imyaIz, chislo, godno, sluchajnoe } from './imena.js?b=9c5b822';
import { osnova } from './ssylki.js?b=9c5b822';
export function sozdatDruzej(c) { // c: D, $, Q (параметры адреса), zovut(z) — друг зовёт в партию, obnovit() — список поменялся
  const O = c.D.onlajn.druzya, sfx = c.Q.get('profil') || '', KY = 'neon_ya' + sfx, KD = 'neon_druzya' + sfx; // profil — для проверки двумя окнами
  const chitat = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (_) { return d; } }, pisat = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const nabor = !!window.Capacitor || c.Q.get('imena') === 'nabor', nm = q => imyaIz(c.D.imena, chislo(q.im, q.id)); // nabor — режим приложения: имена только из набора слов
  const chisto = s => String(s).replace(/[<>"']/g, ch => ({ '<': '‹', '>': '›', '"': '”', "'": '’' })[ch]); // имя друга — чужой текст: разметкой на экране не станет, даже если лежит в памяти с прежних версий
  const pokaz = q => nabor ? nm(q) : chisto(q.imya || tx(c.D.tekst, 'vdvoem.drug')).slice(0, 24); // имя игрока q { id, im, imya } на экране: в приложении чужой текст не показываем
  let ya = chitat(KY, null); if (!ya) { const r = crypto.getRandomValues(new Uint32Array(2)); ya = { id: r[0].toString(36) + r[1].toString(36), imya: tx(c.D.tekst, 'vdvoem.igrok', { n: 1000 + r[0] % 9000 }) }; pisat(KY, ya); }
  if (!godno(ya.im)) { ya.im = nabor ? sluchajnoe() : chislo(null, ya.id); pisat(KY, ya); } const moe = () => nabor ? nm(ya) : ya.imya; // своё имя, как его видят другие в этом режиме
  let druzya = chitat(KD, []), sv = null, gotov = false, vidno = !document.hidden; const sost = {}; // sost[id] — последняя записка друга
  const rek = {}; let rekMoj = null, naRek = null; /* рекорды уровней: rek[id] — { ключ уровня: секунды } из трубки друга …/rek; rekMoj — своё письмо, ждёт связи */ const vyz = {}; let vyzMoj = null, naVyz = null; // вызов дня: vyz[id] — письмо друга { den, t, imya } из его трубки …/vyzov; vyzMoj — своё письмо, ждёт связи
  const DS = O.doska, DT = KOREN + '/doska/', doska = {}, naDosku = !!DS && (c.Q.get('svyaz') === 'vkladki' || !navigator.webdriver); let vse = false, obT = 0, bylo = ''; // доска игроков: doska[id] — записка { v, imya, t }; роботы проверки на общую доску не пишут и не читают её (живой игрок в сети удлинял шторку и красил сторож рамки)
  const planObn = () => { if (!obT) obT = setTimeout(() => { obT = 0; const h = igrokiHtml(); if (h !== bylo) c.obnovit(); }, 200); }; // пачка записок — одна перерисовка, и только если список изменился
  const tr = (id, k) => `${KOREN}/u/${id}/${k}`, esc = s => String(s).replace(/[<>&"]/g, ch => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[ch]);
  const svoe = () => !!ya.svoe || !/^\D*\d{4}$/.test(ya.imya); /* блок 5, 5.7: имя «Игрок 1234» игрок не выбирал — в поле зовём «Твоё имя», друг видит прежнее */
  const zapiska = () => { if (!gotov) return; const m = { v: vidno ? 1 : 0, im: ya.im, imya: moe(), t: Date.now() }; sv.poslat(m, tr(ya.id, 's'), true); if (naDosku) sv.poslat(m, DT + ya.id, true); };
  function podkl() { // одна связь на всё: своя трубка приглашений и трубки «я тут» всех друзей
    if (sv) sv.zakryt(); gotov = false; if (c.Q.get('bot')) return;
    sv = (c.Q.get('svyaz') === 'vkladki' ? vkladki : svyaz)(c.D.onlajn.brokery[0], [tr(ya.id, 'zov'), ...(naDosku ? [DT + '+'] : []), ...druzya.map(d => tr(d.id, 's')), ...druzya.map(d => tr(d.id, 'vyzov')), ...druzya.map(d => tr(d.id, 'rek'))], tr(ya.id, 's'), pismo, s => { gotov = s === 'svyaz'; zapiska(); vyzSlat(); rekSlat(); }, { t: tr(ya.id, 's'), m: { v: 0, im: ya.im, imya: moe(), t: 0 } });
  }
  const vyzSlat = () => { if (vyzMoj && gotov && sv.poslat(vyzMoj, tr(ya.id, 'vyzov'), true)) vyzMoj = null; }; // с хранением: друг увидит время, когда откроет карту
  const rekSlat = () => { if (rekMoj && gotov && sv.poslat(rekMoj, tr(ya.id, 'rek'), true)) rekMoj = null; }; // с хранением: друг увидит рекорды, когда откроет карту
  function pismo(m, t) {
    if (DS && t.startsWith(DT)) { const id = t.slice(DT.length), now = Date.now(); if (!m || id === ya.id || !(m.t > 0) || m.t > now + 864e5) return; /* без времени или из будущего — не игрок */
      if (now - m.t > DS.dni * 864e5) { if (sv.steret) sv.steret(t); delete doska[id]; return planObn(); } /* доска чистит себя: старую записку стирает первый, кто её увидел */
      if (doska[id] || Object.keys(doska).length < DS.max) { doska[id] = { v: m.v === 1 ? 1 : 0, im: chislo(m.im, id), imya: pokaz({ id, im: m.im, imya: m.imya }), t: +m.t }; planObn(); } return; }
    { const d = druzya.find(q => t === tr(q.id, 'rek')); if (d) { if (m && m.rek && typeof m.rek === 'object') { const r = {}; for (const k of Object.keys(m.rek).slice(0, O.rek_urovnej)) if (+m.rek[k] > 0) r[String(k).slice(0, 6)] = +m.rek[k]; rek[d.id] = r; if (naRek) naRek(); } return; } }
    { const d = druzya.find(q => t === tr(q.id, 'vyzov')); if (d) { if (m && m.den > 0 && m.t > 0) { vyz[d.id] = { den: +m.den, t: +m.t }; if (naVyz) naVyz(); } return; } }
    if (t === tr(ya.id, 'zov')) { if (m.ot && m.ot.id && m.ot.id !== ya.id) { m.ot = { id: String(m.ot.id).slice(0, 24), im: m.ot.im, imya: pokaz(m.ot) }; dobavit(m.ot); if (m.kod && Date.now() - (m.t || 0) < O.zov_s * 1000) c.zovut(m); } return; }
    const d = druzya.find(q => t === tr(q.id, 's')); if (!d) return; sost[d.id] = m; if ((m.imya && m.imya !== d.imya) || (godno(m.im) && m.im !== d.im)) { if (m.imya) d.imya = String(m.imya).slice(0, 24); if (godno(m.im)) d.im = m.im; pisat(KD, druzya); } c.obnovit();
  }
  function dobavit(q, otvet = false) { // q: { id, im, imya }; otvet — сказать ему, чтобы и он нас добавил
    if (!q || !q.id || q.id === ya.id) return; const d = druzya.find(x => x.id === q.id);
    if (d) { if ((q.imya && d.imya !== q.imya) || (godno(q.im) && d.im !== q.im)) { if (q.imya) d.imya = String(q.imya).slice(0, 24); if (godno(q.im)) d.im = q.im; pisat(KD, druzya); } return; }
    { const id = String(q.id).slice(0, 24); druzya.push({ id, im: chislo(q.im, id), imya: String(q.imya || tx(c.D.tekst, 'vdvoem.drug')).slice(0, 24) }); } pisat(KD, druzya); podkl(); c.obnovit();
    if (otvet) setTimeout(() => sv && sv.poslat({ ot: { id: ya.id, im: ya.im, imya: moe() }, t: Date.now() }, tr(q.id, 'zov')), 1500);
  }
  function igrokiHtml() { // раздел «Игроки»: все с доски, кроме друзей; блок «в сети» сверху и подсвечен, ниже — кто был недавно
    if (!DS) return ''; const T = (k, v) => tx(c.D.tekst, 'vdvoem.' + k, v), now = Date.now(), den = t => { const a = new Date(now), b = new Date(t); return Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5); };
    const sp = Object.keys(doska).filter(id => !druzya.some(d => d.id === id)).map(id => ({ id, ...doska[id], v: doska[id].v === 1 && now - doska[id].t < O.zhiv_s * 1000 })).sort((a, b) => b.v - a.v || b.t - a.t), vs = sp.filter(q => q.v), byli = sp.filter(q => !q.v);
    const stroka = q => { const n = den(q.t); return `<div class="igr ${q.v ? 'vs' : 'nevs'}" style="display:flex;align-items:center;gap:8px;justify-content:space-between"><span class="drn"><i class="ava" style="--h:${[...q.imya].reduce((a, ch) => a + ch.charCodeAt(0) * 37, 0) % 360}">${esc([...q.imya][0] || '?')}</i><span class="igim">${esc(q.imya)}</span></span><span class="igkn">${q.v ? `<button class="vtor" data-m="dr_zov" data-id="${esc(q.id)}">${T('pozvat_odnogo')}</button>` : `<small>${n <= 0 ? T('byl_segodnya') : n === 1 ? T('byl_vchera') : T('byl_dnej', { n })}</small>`}<button class="vtor igpl" data-m="ig_plus" data-id="${esc(q.id)}" aria-label="${T('v_druzya_knopka')}">+</button></span></div>`; };
    const pok = vse ? byli : byli.slice(0, DS.pokaz);
    return bylo = `<h2 class="igz">${T('igroki')}</h2>` + (sp.length ? `<p class="tih igp">${T('plus_podskazka')}</p>` + (vs.length ? `<h3 class="igb vs">${T('v_seti', { n: vs.length })}</h3>` + vs.map(stroka).join('') : '') + (byli.length ? `<h3 class="igb">${T('byli')}</h3>` + pok.map(stroka).join('') + (byli.length > DS.pokaz ? `<button class="vtor igvse" data-m="ig_vse">${vse ? T('svernut') : T('pokazat_vseh', { n: byli.length })}</button>` : '') : '') : `<p class="tih igp">${T(gotov ? 'igrokov_net' : 'ishchu')}</p>`); }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-m^="ig_"]'); if (!b) return; if (b.dataset.m === 'ig_vse') { vse = !vse; c.obnovit(); } else { const m = doska[b.dataset.id]; if (m) dobavit({ id: b.dataset.id, im: m.im, imya: m.imya }, true); } }); // «+» — игрок сразу в друзьях, ему уходит письмо, чтобы и он добавил нас
  const vSeti = id => { const m = sost[id]; return !!m && m.v === 1 && Date.now() - m.t < O.zhiv_s * 1000; };
  document.addEventListener('visibilitychange', () => { vidno = !document.hidden; zapiska(); });
  setInterval(zapiska, O.zapiska_s * 1000); setInterval(() => c.obnovit(), 15000); // записка «я тут» свежая; кто молчит дольше zhiv_s — не в сети
  { const id = c.Q.get('drug_id'); if (id) dobavit({ id, im: c.Q.has('im') ? +c.Q.get('im') : null, imya: c.Q.get('imya') || tx(c.D.tekst, 'vdvoem.drug') }, true); }
  podkl();
  return {
    ya: () => ({ id: ya.id, im: ya.im, imya: moe() }), dobavit, vSeti, pokaz, /* pokaz — имя друга для дома-галактики (dom.js): он читает список друзей из памяти сам */ spisok: () => druzya.map(d => ({ ...d, imya: pokaz(d), v: vSeti(d.id) })),
    pozvat(id, kod, b) { return sv && sv.poslat({ ot: { id: ya.id, im: ya.im, imya: moe() }, kod, b, t: Date.now() }, tr(id, 'zov')); },
    drugoeImya() { ya.im = sluchajnoe(); pisat(KY, ya); zapiska(); return moe(); }, // приложение, кнопка у имени: другое имя из набора
    imya(s) { if (nabor) return; s = String(s || '').trim().slice(0, 24); if (!s) return; ya.imya = s; ya.svoe = 1; pisat(KY, ya); zapiska(); },
    vyzovPoslat(den, t) { vyzMoj = { den, t: Math.round(t), imya: moe() }; vyzSlat(); }, // своё лучшее время вызова дня — в свою трубку
    vyzovDruga(den) { let r = null; for (const d of druzya) { const m = vyz[d.id]; if (m && m.den === den && (!r || m.t < r.t)) r = { imya: pokaz(d), t: m.t }; } return r; }, // лучшее время друга за этот день или null
    rekPoslat(r) { rekMoj = { imya: moe(), rek: r }; rekSlat(); }, // свои лучшие времена всех уровней — в свою трубку
    rekDruzej() { const r = {}; for (const d of druzya) { const m = rek[d.id] || {}; for (const k in m) if (!r[k] || m[k] < r[k].t) r[k] = { imya: pokaz(d), t: m[k] }; } return r; }, // по каждому уровню: лучшее время среди друзей и чьё оно
    rekZhdat(fn) { naRek = fn; }, // fn — из ящика пришли рекорды друга (null — больше не ждём)
    vyzovZhdat(fn) { naVyz = fn; }, // fn — из ящика пришло время друга (null — больше не ждём)
    ssylka: () => `${osnova(c.D.ssylki)}?drug_id=${ya.id}&im=${ya.im}&imya=${encodeURIComponent(moe())}`,
    // Друг первым (АРИЗ design/neon_svobodno/vdvoem_vhod_2212/ariz_drug_pervym_2312.md): последний соперник — главная кнопка «Вдвоём». Одно касание зовёт его: в сети — письмом в игру, не в сети — ещё и ссылкой.
    glavnyj(posl, schet) { const d = druzya.find(q => q.id === posl) || druzya.slice().sort((a, b) => vSeti(b.id) - vSeti(a.id))[0]; if (!d) return null; const v = vSeti(d.id), im = pokaz(d), s = schet && schet(d.id);
      return { id: d.id, v, vnutri: `<i class="ava" style="--h:${[...im].reduce((a, ch) => a + ch.charCodeAt(0) * 37, 0) % 360}">${esc([...im][0] || '?')}</i><span class="gdim"><b>${esc(im)}</b><small class="${v ? 'v' : ''}">${tx(c.D.tekst, v ? 'vdvoem.glav_v_seti' : 'vdvoem.ne_v_seti')}</small></span>${s ? `<span class="gdsch"><u>${+s[0]}</u> : <s>${+s[1]}</s><small>${tx(c.D.tekst, 'vdvoem.glav_pobed')}</small></span>` : ''}` }; },
    html(bez = '') { const sp = druzya.filter(d => d.id !== bez).map(d => ({ ...d, imya: pokaz(d), v: vSeti(d.id) })).sort((a, b) => b.v - a.v);
      return `<div id="drsp" style="display:flex;flex-direction:column;gap:8px;align-items:stretch;min-width:260px">` + (sp.length ? sp.map(d => `<div class="${d.v ? 'vs' : 'nevs'}" style="display:flex;align-items:center;gap:10px;justify-content:space-between"><span class="drn"><i class="ava" style="--h:${[...String(d.imya)].reduce((a, ch) => a + ch.charCodeAt(0) * 37, 0) % 360}">${esc([...String(d.imya)][0] || '?')}</i><span class="tochka${d.v ? ' v' : ''}" style="display:inline-block;width:10px;height:10px;border-radius:5px;margin-right:8px;background:${d.v ? '#3dff8a;box-shadow:0 0 8px #3dff8a' : 'rgba(255,255,255,0.25)'}"></span>${esc(d.imya)}</span><button class="vtor" style="min-width:0;min-height:44px" data-m="dr_zov" data-id="${esc(d.id)}">${tx(c.D.tekst, 'vdvoem.pozvat_odnogo')}</button></div>`).join('') : bez ? '' : `<p class="tih">${tx(c.D.tekst, 'vdvoem.pusto')}</p>`) + igrokiHtml()
        + `</div><p class="tih">${tx(c.D.tekst, 'vdvoem.ty')} ${nabor ? `<button id="drimya" class="vtor" data-m="dr_imya" aria-label="${tx(c.D.tekst, 'vdvoem.drugoe_imya')}" style="width:auto !important;min-width:0;min-height:44px !important;border:0;background:transparent;color:#fff;font:inherit;text-align:right">${esc(moe())} ↻</button>` : `<input id="drimya" maxlength="24" value="${svoe() ? esc(ya.imya) : ''}" placeholder="${tx(c.D.tekst, 'vdvoem.tvoe_imya')}" style="width:150px;min-height:44px;border-radius:22px;border:1px solid rgba(255,255,255,0.4);background:transparent;color:#fff;font:inherit;text-align:center">`}</p><button class="vtor" data-m="dr_ssylka">${tx(c.D.tekst, 'vdvoem.dobavit')}</button>`; },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['9c5b822'] = 1;
