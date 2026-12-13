// Друзья и «кто в сети» (план до выпуска, Ш12б; Роман 04.12: «добавлять в друзья и видели друг друга в онлайне»).
// Без регистрации: телефон сам придумывает себе невидимый номер, имя — «Игрок 1234», меняется в списке.
// Друзья появляются сами — кто сыграл с тобой вдвоём; второй путь — ссылка «Добавь меня» (?drug_id=).
// «В сети»: открытый телефон кладёт в ящик записку «я тут» (с хранением) в трубку s2d-neon/u/<номер>/s, а ящику
// оставлено «завещание» — пропал без слов, ящик сам кладёт «не в сети». «Позвать» — письмо в трубку друга …/zov.
import { svyaz, vkladki } from './svyaz.js';

import { tx } from './teksty.js';
export function sozdatDruzej(c) { // c: D, $, Q (параметры адреса), zovut(z) — друг зовёт в партию, obnovit() — список поменялся
  const O = c.D.onlajn.druzya, sfx = c.Q.get('profil') || '', KY = 'neon_ya' + sfx, KD = 'neon_druzya' + sfx; // profil — для проверки двумя окнами
  const chitat = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (_) { return d; } }, pisat = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  let ya = chitat(KY, null); if (!ya) { const r = crypto.getRandomValues(new Uint32Array(2)); ya = { id: r[0].toString(36) + r[1].toString(36), imya: tx(c.D.tekst, 'vdvoem.igrok', { n: 1000 + r[0] % 9000 }) }; pisat(KY, ya); }
  let druzya = chitat(KD, []), sv = null, gotov = false, vidno = !document.hidden; const sost = {}; // sost[id] — последняя записка друга
  const rek = {}; let rekMoj = null, naRek = null; /* рекорды уровней: rek[id] — { ключ уровня: секунды } из трубки друга …/rek; rekMoj — своё письмо, ждёт связи */ const vyz = {}; let vyzMoj = null, naVyz = null; // вызов дня: vyz[id] — письмо друга { den, t, imya } из его трубки …/vyzov; vyzMoj — своё письмо, ждёт связи
  const tr = (id, k) => `s2d-neon/u/${id}/${k}`, esc = s => String(s).replace(/[<>&"]/g, ch => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[ch]);
  const svoe = () => !!ya.svoe || !/^\D*\d{4}$/.test(ya.imya); /* блок 5, 5.7: имя «Игрок 1234» игрок не выбирал — в поле зовём «Твоё имя», друг видит прежнее */
  const zapiska = () => gotov && sv.poslat({ v: vidno ? 1 : 0, imya: ya.imya, t: Date.now() }, tr(ya.id, 's'), true);
  function podkl() { // одна связь на всё: своя трубка приглашений и трубки «я тут» всех друзей
    if (sv) sv.zakryt(); gotov = false; if (c.Q.get('bot')) return;
    sv = (c.Q.get('svyaz') === 'vkladki' ? vkladki : svyaz)(c.D.onlajn.brokery[0], [tr(ya.id, 'zov'), ...druzya.map(d => tr(d.id, 's')), ...druzya.map(d => tr(d.id, 'vyzov')), ...druzya.map(d => tr(d.id, 'rek'))], tr(ya.id, 's'), pismo, s => { gotov = s === 'svyaz'; zapiska(); vyzSlat(); rekSlat(); }, { t: tr(ya.id, 's'), m: { v: 0, imya: ya.imya, t: 0 } });
  }
  const vyzSlat = () => { if (vyzMoj && gotov && sv.poslat(vyzMoj, tr(ya.id, 'vyzov'), true)) vyzMoj = null; }; // с хранением: друг увидит время, когда откроет карту
  const rekSlat = () => { if (rekMoj && gotov && sv.poslat(rekMoj, tr(ya.id, 'rek'), true)) rekMoj = null; }; // с хранением: друг увидит рекорды, когда откроет карту
  function pismo(m, t) {
    { const d = druzya.find(q => t === tr(q.id, 'rek')); if (d) { if (m && m.rek && typeof m.rek === 'object') { const r = {}; for (const k of Object.keys(m.rek).slice(0, O.rek_urovnej)) if (+m.rek[k] > 0) r[String(k).slice(0, 6)] = +m.rek[k]; rek[d.id] = r; if (naRek) naRek(); } return; } }
    { const d = druzya.find(q => t === tr(q.id, 'vyzov')); if (d) { if (m && m.den > 0 && m.t > 0) { vyz[d.id] = { den: +m.den, t: +m.t }; if (naVyz) naVyz(); } return; } }
    if (t === tr(ya.id, 'zov')) { if (m.ot && m.ot.id !== ya.id) { dobavit(m.ot); if (m.kod && Date.now() - (m.t || 0) < O.zov_s * 1000) c.zovut(m); } return; }
    const d = druzya.find(q => t === tr(q.id, 's')); if (!d) return; sost[d.id] = m; if (m.imya && m.imya !== d.imya) { d.imya = m.imya; pisat(KD, druzya); } c.obnovit();
  }
  function dobavit(q, otvet = false) { // q: { id, imya }; otvet — сказать ему, чтобы и он нас добавил
    if (!q || !q.id || q.id === ya.id) return; const d = druzya.find(x => x.id === q.id);
    if (d) { if (q.imya && d.imya !== q.imya) { d.imya = String(q.imya).slice(0, 24); pisat(KD, druzya); } return; }
    druzya.push({ id: String(q.id).slice(0, 24), imya: String(q.imya || tx(c.D.tekst, 'vdvoem.drug')).slice(0, 24) }); pisat(KD, druzya); podkl(); c.obnovit();
    if (otvet) setTimeout(() => sv && sv.poslat({ ot: { id: ya.id, imya: ya.imya }, t: Date.now() }, tr(q.id, 'zov')), 1500);
  }
  const vSeti = id => { const m = sost[id]; return !!m && m.v === 1 && Date.now() - m.t < O.zhiv_s * 1000; };
  document.addEventListener('visibilitychange', () => { vidno = !document.hidden; zapiska(); });
  setInterval(zapiska, O.zapiska_s * 1000); setInterval(() => c.obnovit(), 15000); // записка «я тут» свежая; кто молчит дольше zhiv_s — не в сети
  { const id = c.Q.get('drug_id'); if (id) dobavit({ id, imya: c.Q.get('imya') || tx(c.D.tekst, 'vdvoem.drug') }, true); }
  podkl();
  return {
    ya: () => ({ id: ya.id, imya: ya.imya }), dobavit, vSeti, spisok: () => druzya.map(d => ({ ...d, v: vSeti(d.id) })),
    pozvat(id, kod, b) { return sv && sv.poslat({ ot: { id: ya.id, imya: ya.imya }, kod, b, t: Date.now() }, tr(id, 'zov')); },
    imya(s) { s = String(s || '').trim().slice(0, 24); if (!s) return; ya.imya = s; ya.svoe = 1; pisat(KY, ya); zapiska(); },
    vyzovPoslat(den, t) { vyzMoj = { den, t: Math.round(t), imya: ya.imya }; vyzSlat(); }, // своё лучшее время вызова дня — в свою трубку
    vyzovDruga(den) { let r = null; for (const d of druzya) { const m = vyz[d.id]; if (m && m.den === den && (!r || m.t < r.t)) r = { imya: d.imya, t: m.t }; } return r; }, // лучшее время друга за этот день или null
    rekPoslat(r) { rekMoj = { imya: ya.imya, rek: r }; rekSlat(); }, // свои лучшие времена всех уровней — в свою трубку
    rekDruzej() { const r = {}; for (const d of druzya) { const m = rek[d.id] || {}; for (const k in m) if (!r[k] || m[k] < r[k].t) r[k] = { imya: d.imya, t: m[k] }; } return r; }, // по каждому уровню: лучшее время среди друзей и чьё оно
    rekZhdat(fn) { naRek = fn; }, // fn — из ящика пришли рекорды друга (null — больше не ждём)
    vyzovZhdat(fn) { naVyz = fn; }, // fn — из ящика пришло время друга (null — больше не ждём)
    ssylka: () => `${location.origin}${location.pathname}?drug_id=${ya.id}&imya=${encodeURIComponent(ya.imya)}`,
    html() { const sp = druzya.map(d => ({ ...d, v: vSeti(d.id) })).sort((a, b) => b.v - a.v);
      return `<div id="drsp" style="display:flex;flex-direction:column;gap:8px;align-items:stretch;min-width:260px">` + (sp.length ? sp.map(d => `<div style="display:flex;align-items:center;gap:10px;justify-content:space-between"><span class="drn"><i class="ava" style="--h:${[...String(d.imya)].reduce((a, ch) => a + ch.charCodeAt(0) * 37, 0) % 360}">${esc([...String(d.imya)][0] || '?')}</i><span class="tochka${d.v ? ' v' : ''}" style="display:inline-block;width:10px;height:10px;border-radius:5px;margin-right:8px;background:${d.v ? '#3dff8a;box-shadow:0 0 8px #3dff8a' : 'rgba(255,255,255,0.25)'}"></span>${esc(d.imya)}</span>${d.v ? `<button class="vtor" style="min-width:0;min-height:44px" data-m="dr_zov" data-id="${esc(d.id)}">${tx(c.D.tekst, 'vdvoem.pozvat_odnogo')}</button>` : `<small style="opacity:0.6">${tx(c.D.tekst, 'vdvoem.ne_v_seti')}</small>`}</div>`).join('') : `<p class="tih">${tx(c.D.tekst, 'vdvoem.pusto')}</p>`)
        + `</div><p class="tih">${tx(c.D.tekst, 'vdvoem.ty')} <input id="drimya" maxlength="24" value="${svoe() ? esc(ya.imya) : ''}" placeholder="${tx(c.D.tekst, 'vdvoem.tvoe_imya')}" style="width:150px;min-height:44px;border-radius:22px;border:1px solid rgba(255,255,255,0.4);background:transparent;color:#fff;font:inherit;text-align:center"></p><button class="vtor" data-m="dr_ssylka">${tx(c.D.tekst, 'vdvoem.dobavit')}</button>`; },
  };
}
