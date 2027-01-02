// boj.js — режим «Без прицела»: первая версия «Неона» (proby/neon1) в нынешнем виде. Искры сами идут к выбранной планете.
// Правила — sim.js, числа — chisla.json: копии proby/neon1 знак в знак, их не правим (сверяет test_svob_bez_pricela.mjs). Вид — vid.json.
// АРИЗ: design/bez_pricela_3112/ariz_bez_pricela.md. Роман 31.12: «возьми только всю внутрянку !!! И перенеси на наши».
import { novayaPartiya, shag, poslat, sila, rng } from './sim.js';
import { sozdat, CVET } from '../rezhimy/vid.js';
import { Z, sozdatZvuk, zavesti, usypit, tiho } from '../rezhimy/zvuk.js';
import { sozdat as zhurnal } from '../rezhimy/zhurnal.js';
import { pauza as kakayaPauza } from '../pauza2/vybor.js';
import { KONTUR } from '../znaki_nabor.js';
import * as ITOG from '../itog_yasnyj.js';
import * as PAM from './pamyat.js';
import * as BK from '../bok.js';

const teksty = {}, json = u => (teksty[u] || (teksty[u] = fetch(new URL(u, import.meta.url)).then(r => { if (!r.ok) throw Error(u); return r.text(); }))).then(JSON.parse).catch(e => { delete teksty[u]; throw e; });
const el = (t, k, p) => { const e = document.createElement(t); if (k) e.className = k; p.append(e); return e; };
const SLOVA = {
  ru: { imya: 'Без прицела', zhest: 'Тяни от своей планеты к серой', cel: 'Захвати красное Ядро с короной', vmeste: 'Тяни через свои планеты к Ядру', podryad: n => `${n} подряд`, zlee: ' · соперник злее', prervalas: n => `Серия прервалась: ${n}`, vzyali: 'Твоё Ядро взяли', dalee: 'Следующее поле', novoe: 'Новое поле', dom: 'Домой', pz: 'Пауза', dal: 'Продолжить', zan: 'Заново', cena: 'держи: серия погаснет', zv: ['Звук включён', 'Звук выключен'] },
  en: { imya: 'No aim', zhest: 'Drag from your planet to a grey one', cel: 'Capture the red Core with the crown', vmeste: 'Drag across your planets to the Core', podryad: n => `${n} in a row`, zlee: ' · tougher rival', prervalas: n => `Streak ended: ${n}`, vzyali: 'Your Core was captured', dalee: 'Next field', novoe: 'New field', dom: 'Home', pz: 'Pause', dal: 'Continue', zan: 'Restart', cena: 'hold: ends the streak', zv: ['Sound: on', 'Sound: off'] } };
const FAJLY = yaz => ['chisla.json', 'vid.json', '../neon.json', ...(yaz === 'en' ? ['../en.json'] : [])];
export const zaranee = yaz => Promise.all(FAJLY(yaz).map(json));

export async function nachat(k, { konec = () => {}, yaz = 'ru', seed = 0 } = {}) {
  const [D, W, NJ, EJ] = await Promise.all(FAJLY(yaz).map(json)), F = SLOVA[yaz] || SLOVA.ru, P = { shir: D.pole.shir, vys: D.pole.vys }, { vid: vidPauzy, vernut } = await kakayaPauza(NJ.opyty, new URL(import.meta.url).search);
  const vz = (k, put) => put.split('.').reduce((o, q) => o && o[q], (NJ.opyty.find(o => o.k === k) || {}).pravka), B = vz('sv_vid_broska', 'svob.vid.brosok'), SB = vz('sv_set_boj', 'svob.vid.set_boj'), I = B.iskra; // искры, брызги и сеть под полем — те же числа, что у основного боя
  const kor = el('div', 'rz bz', document.body);
  const masshtab = () => { const H = kor.clientHeight || innerHeight; P.vys = D.pole.vys * H / (H - 30) - 1.2; }; masshtab(); // масштаб первой версии: ширина поля 9 клеток, над и под полем 30 точек. Искра идёт по экрану с прежней скоростью
  const V = sozdat(kor, P, W.chetkost), cisla = V.cisla = el('div', 'rz-cisla', kor), verh = el('div', 'rz-verh', kor), slovo = el('div', 'rz-shag', kor), knP = el('button', 'rz-pz', kor), fin = el('div', 'rz-fin', kor); el('i', '', verh); knP.setAttribute('aria-label', F.pz); V.svetPod(); V.kapli(W.kaplya.zapas); V.setK = SB;
  // Телефон на боку: поле остаётся на стекле, как в походе (bok.js, ariz_na_boku_bez.md). Стоя и на компьютере — null, формулы прежние
  const vyrez = s => { const e = el('i', '', kor); e.style.cssText = `position:absolute;visibility:hidden;height:env(safe-area-inset-${s},0px)`; const h = e.offsetHeight; e.remove(); return h; }, KB = NJ.risovanie.bok;
  V.steklo = (w, h) => { const b = BK.storona(w, h, screen.orientation ? screen.orientation.angle : window.orientation, matchMedia('(pointer: coarse)').matches && KB); return b ? { b, ...BK.vpisat(b, w, h, D.pole, { verh: KB.verh + vyrez('top'), niz: vyrez('bottom'), lev: vyrez('left'), prav: vyrez('right') }) } : null; }; V.razmer();
  let S, X = [], T = 0, chas = 0, raf = 0, pred = 0, zhiv = true, stoit = false, itog = null, konecT = -1, sdacha = [], palec = null, vystrely = [], ekran = false, ZH = null, shtP = null, otmP = null, zerno = seed || Date.now() % 1e9, dolya = 0.5, bylaSeriya = 0, novichok = false, sluch = null, slT = 0, vmeste = false, otboj = [], posle = 0, pamT = 2;
  const vybran = new Set();
  const radius = d => (d.tip === 'hq' ? W.radius[0] : W.radius[1]) + Math.min(W.radius[3], d.n) * W.radius[2];
  // Случай боя считаем: по зерну и числу взятых чисел начатый бой встаёт ровно тем же (pamyat.js)
  const nit = (x, y, x2, y2, yark, mer = 1, k = CVET[1]) => { for (const q of [[x, y, x2, y2], [x2, y2, x, y]]) V.luch(...q, W.luch[0] * mer, k, W.luch[1] * yark); }; // луч жеста ровный от планеты до пальца, как в первой версии: один луч к концу гаснет, два навстречу дают ровный
  const schitat = (z, n) => { const r = rng(z); for (let i = 0; i < n; i++) r(); sluch = { z, n }; return () => { sluch.n++; return r(); }; };

  const skazat = (t, s) => { slovo.textContent = t; slovo.classList.add('on'); slT = s; }; // строка внизу поля, s — сколько секунд боя видна
  function partiya(iz) {
    const M = PAM.chitat(); novichok = M.partij < W.podskazok; ITOG.ubrat(fin); fin.className = 'rz-fin'; ekran = false; itog = null; konecT = -1; sdacha = []; vystrely = []; palec = null; vybran.clear(); otboj = []; posle = 0; vmeste = novichok && M.partij > 0; T = iz ? iz.T : 0; pamT = T + 2; dolya = 0.5; if (!iz) PAM.zabytBoj(); /* вернулся в бой: запись живёт, пока её не сменит новая */
    if (iz) { S = { ...iz.S, r: schitat(iz.z, iz.n), sob: [] }; zerno = iz.z + 1; } else { const z = zerno++; S = novayaPartiya(D, z, M.seriya); const r = rng(z); let n = 0; const proba = novayaPartiya(D, z, M.seriya), cel = proba.r(); while (r() !== cel) n++; S.r = schitat(z, n); } /* сколько случайных чисел ушло на само поле: ищем то же число в том же ряду */
    cisla.innerHTML = ''; X = S.doma.map((d, i) => { const R = radius(d), zn = el('i', 'bz-zn', cisla), b = el('b', '', cisla), imya = W.znaki[d.tip]; zn.innerHTML = `<svg viewBox="0 0 24 24" fill="${W.zalit.includes(imya) ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${KONTUR[imya].map(q => `<path d="${q}"/>`).join('')}</svg>`;
      return { d, x: d.x, y: d.y, R, vlad: d.vlad, byl: d.vlad, a: 0, tip: d.tip === 'hq' ? 1 : 0, klyuv: 0, seed: (i * 2.399 + d.x) % 6.28, en: 0, ud: 0, zal: 1, zug: 0, svetit: 0, son: d.vlad ? 0 : B.nichya_son, tolch: 0, udUg: 0, zn, b, tx: null, kl: null }; });
    V.pole(SB.fon, X); slovo.classList.remove('on'); slT = 0; if (uchit()) skazat(F.zhest, 1e9);
    ZH = zhurnal('bez_pricela', F.imya, { get pl() { return S.doma; }, get iskry() { return S.voiny; }, get sob() { return sobZ; } }, { sila: S.uroven, partij: M.partij }); }
  const uchit = () => !S.poslano && novichok && !S.itog;
  // Подсказка смотрит на поле: серых нет — зовёт к Ядру; планет у игрока уже несколько, а вместе он их не вёл — главный приём режима
  function podskazka(dt) { if (slT > 0 && (slT -= dt) <= 0) slovo.classList.remove('on'); if (slT > 0 && slovo.textContent === F.zhest && !S.doma.some(d => !d.vlad)) slovo.textContent = F.cel;
    if (vmeste && S.poslano && slT <= 0 && S.doma.filter(d => d.vlad === 1).length >= W.vmeste[0]) { vmeste = false; skazat(F.vmeste, W.vmeste[1]); } }

  // ── События правил → свет, звук, счёт ──
  let sobZ = [];
  function sobytiya() { sobZ = S.sob.map(e => ({ tip: e.tip, id: e.dom, vlad: e.vlad, byl: e.byl, kto: e.kto })); ZH.kadr(T);
    for (const e of S.sob) { const q = e.dom != null ? X[e.dom] : null, moj = e.vlad === 1;
      if (e.tip === 'vyhod') q.tolch = Math.max(q.tolch, 0.07);
      else if (e.tip === 'udar') { q.tolch = Math.max(q.tolch, 0.14); q.ud = Math.min(B.udar[1], q.ud + B.udar[0]); V.bryzgi(q.x, q.y, 2, 3, e.vlad); Z.udar(moj); if (q.tip) V.tryas = Math.max(V.tryas, W.shchit_s[0]); }
      else if (e.tip === 'podmoga') { q.svetit = Math.min(1, q.svetit + B.svoj); if (moj) Z.svoj(); }
      else if (e.tip === 'vystrel') { vystrely.push({ x: q.x, y: q.y, x1: e.x, y1: e.y, t: W.vystrel_s, k: CVET[e.vlad] }); V.bryzgi(e.x, e.y, 5, 2.5, e.vlad); q.tolch = Math.max(q.tolch, 0.12); Z.shchit(); }
      else if (e.tip === 'zahvat') { const br = q.tip ? B.bryzgi.yadro : B.bryzgi.planeta; q.byl = e.byl; q.vlad = e.vlad; q.zal = 0; q.zug = q.udUg; q.tolch = 0.5; V.bryzgi(q.x, q.y, br[0], br[1], e.vlad); V.kolco(q.x, q.y, 0.7, q.tip ? 3.2 : 1.9, 0.5, e.vlad, 1.4); V.tryas = Math.max(V.tryas, W.shchit_s[q.tip ? 2 : 1]); if (q.tip) V.vsp = Math.max(V.vsp, B.vspyshka); else V.vsp = Math.max(V.vsp, W.vspyshka[0]); Z.zahvat(moj); }
      else if (e.tip === 'kombo') { const p = V.naEkran(q.x, q.y), m = el('em', 'v1', cisla); m.textContent = `×${e.n} +${e.bonus}`; m.style.color = W.zoloto_css; m.style.left = p.x + 'px'; m.style.top = p.y - (q.R + 0.75) * V.m + 'px'; setTimeout(() => m.remove(), 900); V.kolca.push({ x: q.x, y: q.y, r0: 0.9, r1: 2 + Math.min(7, e.n) * 0.3, t: 0, z: 0.7, k: W.zoloto, yarch: 1.4 }); V.bryzgi(q.x, q.y, 10 + Math.min(7, e.n) * 5, 6, 1); for (const c of V.chastichki.slice(-(10 + Math.min(7, e.n) * 5))) c.k = W.zoloto; V.vsp = Math.max(V.vsp, W.vspyshka[1] + Math.min(7, e.n) * W.vspyshka[2]); Z.zveno(Math.min(8, e.n)); }
      else if (e.tip === 'podarok') { const m = el('em', 'v' + q.vlad, cisla), p = V.naEkran(q.x, q.y), n = q.tx - Math.floor(q.d.n); if (n > 0) m.textContent = '−' + n; m.style.left = p.x + 'px'; m.style.top = p.y - (q.R + 0.35) * V.m + 'px'; setTimeout(() => m.remove(), 900); /* защитники разбежались: видно, сколько ушло */ q.tolch = 0.3; V.kolco(q.x, q.y, 0.7, 1.7, 0.5, 0, 1); V.bryzgi(q.x, q.y, 12, 3.5, q.vlad); }
      else if (e.tip === 'konec') { konecT = W.konec_s; palec = null; vybran.clear(); const M = PAM.chitat(); bylaSeriya = M.seriya; itog = { vzyal: e.kto === 1, t: S.t, ...PAM.konecBoya(e.kto === 1) }; ZH.konec(e.kto); if (e.kto === 1) Z.pobeda(); else Z.porazh(); S.doma.forEach((d, i) => { if (d.vlad && d.vlad !== e.kto) sdacha.push({ q: X[i], t: W.gasnut[0] + i * W.gasnut[1], kto: e.kto }); }); }
    } S.sob.length = 0; }

  function ekranKonca() { ekran = true; const pob = itog.vzyal, verhStup = D.bot.dumaet_s.length - 1; slovo.classList.remove('on');
    ITOG.pokazat(fin, { vid: 'igra', pobeda: pob, imya: F.imya, vremya: S.t, pochti: F.vzyali, vyroslo: pob ? F.podryad(itog.seriya) + (itog.seriya <= verhStup ? F.zlee : '') : bylaSeriya ? F.prervalas(bylaSeriya) : '', gl: { k: 'esche', t: pob ? F.dalee : F.novoe }, vtor: [{ k: 'domoj', t: F.dom }] }, EJ ? { ...NJ, tekst: EJ.tekst } : NJ, k => k === 'domoj' ? zakryt() : partiya()); fin.className = 'rz-fin ity-est on ' + (pob ? 'pob' : 'por'); }

  // ── Палец: правила первой версии. Потянул от своей к цели, по дороге собрал ещё свои; или коснулся своей, потом цели ──
  const pod = (x, y) => { let l = null, best = W.kasanie; for (const d of S.doma) { const L = Math.hypot(d.x - x, d.y - y); if (L < best) { best = L; l = d; } } return l; }, gde = e => { const q = V.vPole(e.clientX, e.clientY); return [q.x, q.y]; };
  function otpravit(ist, cel) { let k = 0; const kto = []; for (const id of ist) if (id !== cel.id && S.doma[id].vlad === 1) { const n = poslat(S, D, id, cel.id); if (n) { kto.push(id); ZH.hod(1, id, n, ist.size, cel.id); V.kolco(X[id].x, X[id].y, 0.6, 1.3, 0.35, 1, 1); } k += n; } if (k) { Z.zalp(Math.min(1, k / 40)); V.kolco(cel.x, cel.y, 0.7, 1.6, 0.4, 1, 1.2); if (kto.length > 1) { vmeste = false; if (slovo.textContent === F.vmeste) slT = Math.min(slT, 0.01); } if (novichok && S.poslano === kto.length) skazat(F.cel, W.cel_s); } else Z.pusto(); return k; }
  const vniz = e => { zavesti(); if (stoit || S.itog || itog) return; ZH.kasanie(); const [x, y] = gde(e), d = pod(x, y);
    if (vybran.size && d && !vybran.has(d.id)) { otpravit(vybran, d); vybran.clear(); return; } vybran.clear();
    if (d && d.vlad === 1) { palec = { ist: new Set([d.id]), x, y, cel: null, id: e.pointerId }; try { V.el.setPointerCapture(e.pointerId); } catch (_) {} Z.vzyal(1); } };
  const dvig = e => { if (!palec || e.pointerId !== palec.id) return; const [x, y] = gde(e), d = pod(x, y); palec.x = x; palec.y = y; if (d && d.vlad === 1 && !palec.ist.has(d.id)) { palec.ist.add(d.id); Z.vzyal(palec.ist.size); } palec.cel = d && !(palec.ist.size === 1 && palec.ist.has(d.id)) ? d : null; };
  const vverh = e => { if (!palec || e.pointerId !== palec.id) return; const g = palec; palec = null; for (const id of [...g.ist]) if (S.doma[id].vlad !== 1) g.ist.delete(id); if (e.type === 'pointercancel' || S.itog) return;
    if (g.cel) otpravit(g.ist, g.cel); else { const d = pod(...gde(e)); if (d && g.ist.has(d.id)) for (const id of g.ist) vybran.add(id); else { for (const id of g.ist) otboj.push({ q: X[id], x: g.x, y: g.y, t: 1 }); if (g.ist.size) Z.pusto(); } } }; // отпустил в пустоте: выстрела по правилам нет, луч втягивается в планету

  // ── Кадр ──
  function ris(dt) { chas += dt; const cel = palec && palec.cel;
    for (const q of X) { const d = q.d; q.tolch = Math.max(0, q.tolch - dt * 1.8); q.R = radius(d) * (1 + Math.sin(q.tolch * 22) * q.tolch * 0.55); q.en += (Math.min(1, d.n / (q.tip ? B.polno[1] : B.polno[0])) - q.en) * Math.min(1, dt * 6); q.ud = Math.max(0, q.ud - dt * 3); q.zal = Math.min(1, q.zal + dt * B.zaliv); q.svetit = Math.max(0, q.svetit - dt * 2.4); q.son = q.vlad ? 0 : B.nichya_son;
      if (d.tip === 'katushka' && q.vlad) { const r = D.doma.katushka.radius * 2.32; V.svet(q.x, q.y, 0, r, r, CVET[q.vlad], W.zona[d.strel > 0 ? 1 : 0], 1); }
      const ist = palec ? palec.ist.has(d.id) && d !== cel : vybran.has(d.id); if (cel === d || ist) { const r = q.R * W.cel[cel === d ? 0 : 1] * (1 + 0.03 * Math.sin(chas * 8)); V.svet(q.x, q.y, 0, r, r, cel === d ? W.zoloto : CVET[1], cel === d ? 1.5 : 0.9, 1); if (cel === d) q.svetit = Math.max(q.svetit, B.cel.svetit); }
      const n = Math.floor(d.n + 1e-6), kl = `v${q.vlad}${q.tip ? ' hq' : ''}`; if (q.tx !== n) { q.b.textContent = n; q.tx = n; } if (q.kl !== kl) { q.b.className = kl; q.zn.className = 'bz-zn ' + kl; q.kl = kl; }
      const r0 = q.tip ? W.radius[0] : W.radius[1], c = V.naEkran(q.x, q.y), p = { x: c.x, y: c.y + r0 * W.chislo * V.m }, z = { x: c.x, y: c.y - r0 * W.znak[2] * V.m }, rz = Math.round(r0 * W.znak[q.tip ? 0 : 1] * V.m); q.b.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%) scale(${((1 + q.tolch * 0.6) * Math.min(1, V.m / W.chislo_ot)).toFixed(3)})`; const tz = `translate(${z.x.toFixed(1)}px,${z.y.toFixed(1)}px) translate(-50%,-50%)`; if (q.tz !== tz) { q.tz = tz; q.zn.style.transform = tz; q.zn.style.width = q.zn.style.height = rz + 'px'; } }
    if (uchit() && !palec && !vybran.size && !stoit && !otboj.length) { const A = X[0], C = X.filter(q => !q.vlad).sort((p, q) => Math.hypot(p.x - A.x, p.y - A.y) - Math.hypot(q.x - A.x, q.y - A.y))[0]; if (C || X[1]) { const c = C || X[1], f = Math.min(1, chas % W.zhest[0] / W.zhest[1]), e = f * f * (3 - 2 * f), x = A.x + (c.x - A.x) * e, y = A.y + (c.y - A.y) * e; nit(A.x, A.y, x, y, 1); V.svet(x, y, 0, 1.1, 1.1, [1, 1, 1], 0.9, 1); V.svet(x, y, 0, 1, 1, [1, 1, 1], 0.7, 2); } }
    if (palec) for (const id of palec.ist) { const d = S.doma[id]; if (d === cel) continue; const kx = cel ? cel.x : palec.x, ky = cel ? cel.y : palec.y; if (Math.hypot(kx - d.x, ky - d.y) > X[id].R) nit(kx, ky, d.x, d.y, cel ? W.luch[2] : 1, 1 + 0.12 * Math.sin(chas * 12), cel ? W.zoloto : CVET[1]); }
    otboj = otboj.filter(o => (o.t -= dt / W.otboj_s) > 0); for (const { q, x, y, t } of otboj) nit(q.x + (x - q.x) * t, q.y + (y - q.y) * t, q.x, q.y, 1);
    if (S.itog) posle += dt; const zh = Math.max(0, 1 - posle / W.iskry_gasnut_s); // бой кончен: искры долетают и гаснут, а не висят
    vystrely = vystrely.filter(f => (f.t -= dt) > 0); for (const f of vystrely) V.luch(f.x, f.y, f.x1, f.y1, 0.3, f.k, 1.8 * f.t / W.vystrel_s);
    if (zh > 0) for (const w of S.voiny) { const c = S.doma[w.v], a = Math.atan2(c.y - w.y, c.x - w.x), k = CVET[w.vlad], ca = Math.cos(a), sa = Math.sin(a); X[w.v].udUg = a + Math.PI; if (S.itog) { w.x += ca * w.sk * dt; w.y += sa * w.sk * dt; } const Q = W.kaplya, mer = 1 + Q.mig[0] * Math.sin(S.t * Q.mig[1] + w.id); V.kaplya(w.x, w.y, a, Q.dlina * mer, Q.shir * mer, k.map(q => q + (1 - q) * Q.belyj), zh); }
    const a = sila(S, 1), b = sila(S, 2), f = a + b ? a / (a + b) : 0.5; dolya += (f - dolya) * Math.min(1, dt * 5); verh.firstChild.style.transform = `scaleX(${dolya.toFixed(3)})`; V.kadr(dt, X); }
  function kadr(t) { if (!zhiv) return; raf = requestAnimationFrame(kadr); const dt = Math.max(0, Math.min(W.shag_max, (t - pred) / 1000)); pred = t; if (stoit) return; T += dt; if (T >= pamT && !itog) { pamT = T + 2; zapomnit(); } /* вкладка упала — бой ждёт, как в походе (02.01) */ shag(S, D, dt); if (S.sob.length || ZH) sobytiya(); podskazka(dt);
    for (const s of sdacha) if ((s.t -= dt) <= 0) { const q = s.q; q.byl = q.vlad; q.vlad = q.d.vlad = s.kto; q.zal = 0; q.tolch = 0.4; V.bryzgi(q.x, q.y, 26, 6, s.kto); V.kolco(q.x, q.y, 0.7, 2.2, 0.5, s.kto, 1.2); V.tryas = Math.max(V.tryas, 0.3); Z.zahvat(s.kto === 1); } sdacha = sdacha.filter(s => s.t > 0);
    if (konecT > 0 && (konecT -= dt) <= 0) konecT = 0; if (konecT === 0 && !sdacha.length && !ekran) ekranKonca(); ris(dt); }

  // ── Пауза, уход, возврат ──
  const snyat = () => { if (otmP) otmP(); otmP = null; if (shtP) shtP.remove(); shtP = null; };
  const zapomnit = () => !S.itog && T > 1 && PAM.zapisatBoj({ z: sluch.z, n: sluch.n, T, S: { ...S, r: undefined, sob: undefined } });
  const pusk = () => { otmP = null; stoit = false; pred = performance.now(); }, ruka = () => { const q = X[0], p = V.naEkran(q.x, q.y); stoit = true; otmP = vernut({ mesto: () => ({ x: p.x, y: p.y, r: q.R * V.m }), ms: W.otschet_ms, pusk }); };
  function pauza() { if (!zhiv || itog || shtP) return; snyat(); stoit = true; palec = null; usypit(); zapomnit(); shtP = el('div', 'pzf', kor); const cena = T > W.porazhenie_s && PAM.chitat().seriya ? F.cena : '';
    const ri = () => { shtP.innerHTML = vidPauzy({ zag: F.pz, pod: '<p></p>', glav: { m: 'dalshe', t: F.dal }, prochie: [{ m: 'novaya', t: F.zan, cena, teryaet: !!cena }, { m: 'dom', t: F.dom }], zvuk: { m: 'zvukp', t: F.zv[tiho() ? 1 : 0] }, ...(window.__bag ? { bag: { m: 'bag', t: window.__bag.imya } } : {}) }); shtP.querySelector('p').textContent = F.imya; }; ri();
    shtP.onclick = e => { const b = e.target.closest('button'), m = b && b.dataset.m; if (!m || m === 'bag') return; /* жука берёт bag.js */ if (m === 'zvukp') { try { localStorage.setItem('neon_tiho', JSON.stringify(!tiho())); } catch (_) {} dispatchEvent(new Event('neon-tiho')); ri(); } else if (m === 'dom') { ZH.konec(0, 'zhdet'); zakryt(); } else if (m === 'novaya') { ZH.konec(0, true); if (T > W.porazhenie_s) PAM.oborvat(); snyat(); zavesti(); partiya(); pusk(); } else { snyat(); zavesti(); ruka(); } }; }
  const skryt = () => { if (document.hidden) { if (!itog) pauza(); usypit(); } else if (stoit) ris(0); else zavesti(); }, razmer = () => { masshtab(); V.razmer(); ris(0); };
  const zakryt = () => { if (!zhiv) return; if (!itog && !stoit) zapomnit(); zhiv = false; cancelAnimationFrame(raf); removeEventListener('resize', razmer); document.removeEventListener('visibilitychange', skryt); snyat(); usypit(); V.ubrat(); kor.remove(); if (window.rz === ya) window.rz = null; konec(itog || { vzyal: null }); };
  const ya = window.rz = { bez: true, zakryt, pauza, V, D, get S() { return S; }, get itog() { return itog; }, get stoit() { return stoit; }, get ekran() { return ekran; }, get zerno() { return sluch.z; }, get otboj() { return otboj.length; }, get posle() { return posle; } };
  V.gotov = () => { if (stoit) ris(0); }; V.el.addEventListener('pointerdown', vniz); V.el.addEventListener('pointermove', dvig); for (const t of ['pointerup', 'pointercancel']) V.el.addEventListener(t, vverh); knP.onclick = pauza; addEventListener('resize', razmer); document.addEventListener('visibilitychange', skryt);
  sozdatZvuk(); const zh = PAM.boj(); if (zh) try { partiya(zh); ruka(); } catch (e) { console.warn('начатый бой не открылся', e); partiya(); } else partiya(); ris(0); pred = performance.now(); raf = requestAnimationFrame(kadr); return ya;
}
