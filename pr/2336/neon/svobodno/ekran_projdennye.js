// ekran_projdennye.js — экран «Пройденные бои», первый выпуск: поле боя по центру, каким оно стоит в миг начала, стрелки и смахивание листают бои, одна главная кнопка (описание игры, 07_pohod, раздел 7).
// Только вид и касания. Хозяин зовёт vid(состояние) при каждой перемене, касания приходят в c.kasanie(что).
// состояние: { sektor: 1…5 | 'dalnie', vzyato, iz — «взято 1 из 16», boj — номер, luchshee: '0:41' | '' (не взят), strazh, zhdet — этот бой ждёт («Продолжить»),
//   sotretsya: номер ждущего повтора, который сотрёт вход в этот бой, | null, pervyj, posl — край списка (стрелка тусклая), pole: { doma: [{ x, y, r, vlad: 0|1|2 }] } — в клетках боя, мои внизу }
// касания: 'nazad', 'sled', 'pred' (удержал стрелку — идут по v_sek в секунду), 'glav'. Поле, слова и пустое место касаний не отдают.
// vhod(готово) — поле растёт до экрана за s.vhod, потом зовётся готово: хозяин включает бой.
import { holst } from './holst_ekranov.js?b=bc616eb';
import { berechKasanie } from './kasanie.js?b=bc616eb';
for (const f of ['ekran_dvoih.css?b=bc616eb', 'ekran_projdennye.css?b=bc616eb']) if (!document.querySelector(`link[data-ekr="${f}"], link[href*="${f}"]`)) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.ekr = f; l.href = new URL(f + new URL(import.meta.url).search, import.meta.url).href; /* стиль с тем же номером версии, что и модуль: телефон не возьмёт старый из запаса */ document.head.append(l); }
const esc = s => String(s).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[q]), ugol = d => `<svg width="13" height="22" fill="none" stroke="#c3d0e2" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`, VLEVO = ugol('M11 2 2 11l9 9'), VPRAVO = ugol('m2 2 9 9-9 9');

// c: { K — ekran_projdennye.json, yaz, kasanie(что), chas?, stop? }
export function sozdat(c) {
  const K = c.K, M = K.mesta, chas = c.chas || (() => performance.now() / 1000), kor = document.createElement('div'); kor.className = 'dv pb'; kor.style.cssText = 'position:fixed;inset:0'; /* высота экрана известна до прихода стилей */ kor.hidden = true; kor.innerHTML = '<div class="sl"></div>'; document.body.append(kor);
  const sl = kor.firstChild; let X = null, W = 0, H = 0, otkrT = -9, mesta = null, st = null, bylo = '', kadrT = 0, vhodT = 0, gotovo = null, zh = null, pov = null, smah = null, listal = 0;
  const t1 = (k, v = {}) => String((K[c.yaz] || K.ru)[k]).replace(/\{(\w+)\}/g, (_, n) => esc(v[n] ?? '')), m2 = a => a[1] + (a[0] - a[1]) * Math.max(-.35, Math.min(1.15, (H - 667) / 289));
  const razmer = () => { if (kor.hidden || W === innerWidth && H === kor.clientHeight) return; W = innerWidth; H = kor.clientHeight; if (X) X.razmer(W, H); bylo = ''; if (st) slova(); pusk(); };
  const nadpis = () => st.zhdet ? t1('prodolzhit') : st.strazh ? t1('strazh') : t1('igrat', { n: st.boj });
  function slova() { sl.style.setProperty('--v', m2(M.verh) + 'px'); const ys = m2(M.strelki), st_ = st.sotretsya != null && !st.zhdet;
    const h = `<button class="nz" data-k="nazad" aria-label="${t1('nazad')}">${VLEVO}</button><h1>${t1('zag')}</h1><p class="sk" style="top:${m2(M.sektor)}px">${t1(st.sektor === 'dalnie' ? 'dalnie' : 'sektor', { s: st.sektor, a: st.vzyato | 0, b: st.iz | 0 })}</p>`
      + `<div class="ram" style="top:${m2(M.pole)}px;width:${m2(M.pole_sh)}px;height:${m2(M.pole_v)}px"></div><button class="str l" data-k="pred" aria-label="${t1('pred')}" style="top:${ys}px"${st.pervyj ? ' disabled' : ''}>${VLEVO}</button><button class="str p" data-k="sled" aria-label="${t1('sled')}" style="top:${ys}px"${st.posl ? ' disabled' : ''}>${VPRAVO}</button>`
      + `<p class="bj${st_ ? ' st' : ''}" style="top:${m2(M.boj)}px">${st_ ? t1('sotretsya', { n: st.sotretsya }) : st.luchshee ? t1('luchshee', { n: st.boj, t: st.luchshee }) : t1('boj', { n: st.boj })}</p><button class="gl${st_ ? ' ud' : ''}" data-k="glav" style="top:${m2(M.glav)}px">${nadpis()}</button>`;
    if (h !== bylo) { bylo = h; sl.innerHTML = h; } }
  // поле: те же тела, что в бою, без чисел и знаков; на входе растёт от своей рамки до всего экрана
  const tela = q => { const sh = m2(M.pole_sh), v = m2(M.pole_v), m0 = v / K.vys, m = m0 + (H / K.vys - m0) * q, y = m2(M.pole) + v / 2 + (H / 2 - m2(M.pole) - v / 2) * q, o = [];
    for (const d of (st.pole || {}).doma || []) { const x = W / 2 + d.x * m; if (q || Math.abs(d.x * m) <= sh / 2) o.push({ x, y: y - d.y * m, r: (d.r || .62) * m * K.krupnee, vlad: d.vlad | 0, znak: null, chislo: null }); } return o; };
  function kadr() { kadrT = 0; if (kor.hidden || !st || !X) return; const t = chas(), p = vhodT ? Math.min(1, (t - vhodT) / K.s.vhod) : 0, q = p * p * (3 - 2 * p);
    if (X.moj(kor, t)) { const T = tela(q), qo = Math.min(1, (t - otkrT) / .35), gde = (v, y0) => { const d = T.filter(b => b.vlad === v).sort((a, b) => b.r - a.r)[0]; return d ? { x: d.x, y: d.y, r: d.r * 1.6 } : { x: W / 2, y: y0, r: 12 }; }, kl = (m, cvet, zerno) => ({ ...m, cvet: cvet.map(c => c * (1 - qo)), rost: 1 - qo, svet: .4 * (1 - qo), tiho: 1 - qo, zerno });
      const ya = kl(gde(1, H * .6), [.1, .72, .88], 3), dr = kl(gde(2, H * .3), [.95, .2, .44], 2); mesta = [{ x: ya.x, y: ya.y, r: ya.r }, { x: dr.x, y: dr.y, r: dr.r }]; X.zapomnit(ya, dr, t); /* клетки прежнего экрана сжимаются в два Ядра поля и гаснут; назад вырастают из них же */ X.G.ris([ya, dr], t); X.P.smena = K.s.smena; X.P.zhizn = vhodT ? null : zhizn; X.P.ris(tela(q), t, 1); X.P.zhizn = null; }
    if (vhodT && p >= 1) { const g = gotovo; gotovo = null; if (g) g(); if (!c.stop) return; }
    if (!c.stop) kadrT = requestAnimationFrame(kadr); /* в покое экран не стоит: Ядра дышат */ }
  // жизнь поля: Ядра дышат светом, каждое в своём такте с живым разбросом; тело под пальцем вспыхивает и гаснет
  let kas = null; const Z = K.zhizn, yadroR = () => Z.yadro_r * m2(M.pole_v) / K.vys * K.krupnee;
  const zhizn = (q, t) => { let sv = 1, r = 1, c = 1; const yad = q.r >= yadroR(), kz = yad ? 1 : Z.planeta; /* планеты дышат тише Ядер и каждая в своём такте: в покое поле не стоит */ { const z = yad ? q.zer || 0 : q.x * .37 + q.y * .23, f = t / (Z.vdoh_s * (1 + .15 * Math.sin(z * 3.1))) + .12 * Math.sin(t * .785 + z) + .08 * Math.sin(t * .196 + z * 2), d = .5 - .5 * Math.cos(6.2832 * f); sv = 1 + (Z.sv[0] + (Z.sv[1] - Z.sv[0]) * d - 1) * kz; c = 1 + (Z.c[0] + (Z.c[1] - Z.c[0]) * d - 1) * kz; r = 1 + Z.r * (d - .5) * kz; }
    if (kas) { const p = (t - kas.t) / Z.kas_s; if (p >= 1) kas = null; else if (Math.hypot(q.x - kas.x, q.y - kas.y) < 2) { const u = (1 - p) ** 2; sv += Z.kas_sv * u; c += Z.kas_c * u; r += Z.kas_r * u * (p < .15 ? p / .15 : 1); } } return { sv, r, c }; };
  const tknul = e => { if (!st || vhodT || !X) return; const T = tela(0); let b = null, dm = 1e9; for (const q of T) { const d = Math.hypot(e.clientX - q.x, e.clientY - q.y) / q.r; if (d < dm) { dm = d; b = q; } } if (b && dm < Z.kas_blizko) kas = { x: b.x, y: b.y, t: chas() }; const k = document.createElement('i'); k.className = 'pbkrug'; k.style.left = e.clientX + 'px'; k.style.top = e.clientY + 'px'; kor.appendChild(k); k.addEventListener('animationend', () => k.remove()); /* палец на поле: круг света в точке касания и вспышка ближнего тела — ответ виден всегда */ };
  const pusk = () => { if (c.stop) return; if (!kadrT) kadrT = requestAnimationFrame(kadr); }, list = k => { if (!st || vhodT || (k === 'sled' ? st.posl : st.pervyj)) return false; listal = chas(); c.kasanie(k); return true; };
  const brosit = () => { if (pov) { clearTimeout(pov.t); clearInterval(pov.i); pov = null; } if (zh) { clearTimeout(zh.t); zh.b.classList.remove('zh'); zh = null; } };
  kor.addEventListener('pointerdown', e => { if (!st || vhodT) return; const s = e.target.closest('.str'), g = e.target.closest('.gl.ud'), r = e.target.closest('.ram'); brosit();
    if (s && !s.disabled) { const k = s.dataset.k; pov = { bylo: false, t: setTimeout(() => { pov.bylo = true; pov.i = setInterval(() => { if (!list(k)) brosit(); }, 1000 / K.v_sek); }, K.derzhat_ms) }; }
    else if (g) { g.classList.add('zh'); zh = { b: g, t: setTimeout(() => { zh = null; c.kasanie('glav'); }, K.steret_ms) }; }
    else if (r) { smah = { x: e.clientX, id: e.pointerId }; tknul(e); } });
  addEventListener('pointerup', e => { if (smah && smah.id === e.pointerId && !kor.hidden) { const d = e.clientX - smah.x; if (Math.abs(d) > K.smah) list(d < 0 ? 'sled' : 'pred'); } smah = null; const b = pov && pov.bylo; brosit(); if (b) listal = -chas(); /* удержание уже листало: касание в конце не считается */ });
  addEventListener('pointercancel', () => { smah = null; brosit(); });
  berechKasanie(kor, window, { sel: 'button[data-k]:not(.ud):not(.str)', klyuch: 'k', zhiv: () => !kor.hidden }); /* браузер потерял касание — кнопка не молчит (kasanie.js); кнопка на удержание и стрелки с повтором — мимо */
  kor.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || !st || b.disabled || vhodT) return; const k = b.dataset.k;
    if (k === 'sled' || k === 'pred') { if (listal < 0) { listal = -listal; return; } list(k); return; }
    if (k === 'glav' && b.classList.contains('ud')) { b.classList.remove('malo'); void b.offsetWidth; b.classList.add('malo'); return; } /* короткое касание ждущий повтор не стирает */
    c.kasanie(k); });
  addEventListener('resize', razmer);
  return { kor, kadr, otkryt: () => !kor.hidden, sost: () => { const t = chas(), T = st && X ? tela(0) : []; return { vhod: !!vhodT, tel: T.length, zhizn: { yadro: zhizn({ x: -99, y: -99, r: yadroR(), zer: 1 }, t).c, planeta: zhizn({ x: -99, y: -99, r: yadroR() * .5, zer: 1 }, t).c, kas: !!kas && t - kas.t < Z.kas_s }, telo: T[0] ? [T[0].x, T[0].y] : null }; },
    vid(n) { const srazu = kor.hidden; X = holst(); st = n; kor.hidden = false; if (srazu) { vhodT = 0; kor.classList.remove('vhod'); if (X) { otkrT = chas(); X.otkryt(kor, otkrT); X.P.zabyt(); } W = H = 0; razmer(); if (c.stop) kadr(); } else { slova(); pusk(); } },
    vhod(g) { if (!st || vhodT) return; brosit(); gotovo = g; vhodT = chas(); kor.classList.add('vhod'); pusk(); },
    zakryt() { brosit(); if (X && mesta && !kor.hidden && !vhodT) X.zapomnit({ ...mesta[0] }, { ...mesta[1] }, chas()); /* следующий экран поднимет клетки с Ядер этого поля */ mesta = null; kor.hidden = true; kor.classList.remove('vhod'); st = null; bylo = ''; vhodT = 0; gotovo = null; cancelAnimationFrame(kadrT); kadrT = 0; } }; }
;(globalThis.__sb || (globalThis.__sb = {}))['bc616eb'] = 1;
