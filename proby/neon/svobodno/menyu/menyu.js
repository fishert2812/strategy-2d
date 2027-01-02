// Проба меню «вся сеть»: поход — карта из одной живой вселенной, «Вдвоём» и «Игры» — другие места той же сети.
const hyp = Math.hypot, el = (t, k, h = '') => { const e = document.createElement(t); if (k) e.className = k; e.innerHTML = h; return e; };

// sozdatMenyu(гнездо, { koren, sost, na }) — меню ничего не знает про бой: зовёт хозяина и ждёт ответа.
//   yaz — 'ru' или 'en'. sost — { n: взято боёв (после похода 81, 82…), zvuk, prodolzhit: ждёт недоигранный бой, druzya: [{ imya, kod, vSeti, schet: [мои, его] }] }.
//   na — что зовёт меню: igrat(бой с нуля, повтор), vyzvat(друг, поле), otmena(), duel(друг, поле), pozvat(), igra(ключ), nastrojki().
//   Ответы хозяина: M.vernulsya({ pobeda }) после боя похода, M.otvetil() когда друг принял зов, M.vernulsyaVdvoem({ pobeda }),
//   M.sbros() если вместо боя открыт другой экран, M.igrat() — нажать главную кнопку,
//   M.obnovit(sost) когда данные сменились, M.pokazat() и M.skryt() — рисовать или спать, M.ubrat() — освободить холст и слушателей.
export async function sozdatMenyu(gnezdo, { sost, na = {}, yaz = 'ru', skryt = [] }) {
const adres = f => new URL(f + new URL(import.meta.url).search, import.meta.url).href; // файлы меню идут с номером версии модуля
const [K, UZ, { sozdatSet }, { RAZMETKA }, { KONTUR }] = await Promise.all([...['menyu.json', 'uzly.json'].map(f => fetch(adres(f)).then(r => r.json())), import(adres('set.js')), import(adres('razmetka.js')), import(adres('../znaki_nabor.js'))]);
const S = K.slova[yaz] || K.slova.ru, P = K.put, KM = K.kamera;
if (!document.querySelector('link[data-mn]')) for (let i = 0; ; i++) { const l = el('link'); l.rel = 'stylesheet'; l.href = adres('menyu.css'); l.dataset.mn = 1; document.head.append(l); if (await new Promise(r => { l.onload = () => r(true); l.onerror = () => r(false); })) break; l.remove(); if (i >= 2) throw new Error('нет menyu.css'); await new Promise(r => setTimeout(r, 400 * (i + 1))); } /* вид меню не пришёл: просим ещё, до трёх раз; раньше ошибка сходила за успех, и до перезагрузки стоял прежний главный (проверка 25.12, А7). Не пришёл совсем — хозяин откроет игру заново (main.js, neon_menyu_slom) */
const mn = el('div', 'mn', RAZMETKA); mn.dataset.tab = 'pohod'; gnezdo.append(mn);
const $ = q => mn.querySelector(q);

// ——— дорога похода по узлам картины: растёт от первого боя вверх, каждый десятый — крупный узел-страж
const vse = UZ.uzly.map(([x, y, w]) => ({ x, y: y * 2, w })).filter(q => q.x > 0.07 && q.x < 0.93 && q.y > 0.14 && q.y < 1.86);
const blizh = (q, sp) => sp.reduce((m, o) => Math.min(m, hyp(o.x - q.x, o.y - q.y)), 9);
const boi = [vse.filter(q => q.w > 9).sort((a, b) => hyp(a.x - P.start[0], a.y - P.start[1]) - hyp(b.x - P.start[0], b.y - P.start[1]))[0]];
const db = new Map(vse.map(q => [q, 9])), vzyat = b => { for (const q of vse) db.set(q, Math.min(db.get(q), hyp(b.x - q.x, b.y - q.y))); }; vzyat(boi[0]); // до ближайшего выбранного боя: пересчитываем только от нового, а не от всех заново
while (boi.length < P.boev) {
  const i = boi.length, st = P.strazhi.includes(i + 1); let l = null, lc = 9;
  for (const krup of [st ? 11 : 0, 0]) { if (l) break; for (const q of vse) { if (q.w < krup) continue; const d = db.get(q); if (d < P.shag) continue; const c = d + P.vverh * (q.y - boi[0].y) + 0.07 * Math.abs(q.x - 0.5) - P.ves * (st ? 5 : 1) * Math.log(q.w); if (c < lc) { lc = c; l = q; } } }
  boi.push(l); vzyat(l);
}
boi.forEach((q, i) => { q.strazh = P.strazhi.includes(i + 1); q.rost = 0; q.vsp = 0; });
// друзья живут в той же сети: их клетки стоят у моего первого узла
const ya = boi[0], mesta = []; for (const q of vse.filter(q => !boi.includes(q) && q.w > 6 && q.y < ya.y - 0.04).sort((a, b) => Math.abs(hyp(a.x - ya.x, a.y - ya.y) - 0.17) - Math.abs(hyp(b.x - ya.x, b.y - ya.y) - 0.17))) { if (mesta.length < 4 && blizh(q, mesta) > 0.13 && blizh(q, boi.slice(1)) > 0.045) mesta.push(q); }

// ——— состояние
sost = { n: 0, zvuk: true, prodolzhit: false, druzya: [], ...sost }; sost.n = Math.max(0, sost.n | 0);
let vIgre = false, fon = false, fonKam = null, tab = 'pohod', vybran = null, zanyat = false, svetGryaz = true, T0 = 0;
let druzya = [], drug = 0, pole = 0, zhdu = false;
const rasstavit = () => { const kto = sost.vybrat || druzya[drug] && druzya[drug].kod; delete sost.vybrat; /* выбор после боя — на один раз: дальше решает рука игрока */ /* sost.vybrat — друг, с которым только что сыграли (его мог позвать и не игрок): после боя выбран он */ /* выбранного друга помним по его коду: хозяин после боя ставит последнего соперника первым, и номер в списке указывал на другого */ druzya = sost.druzya.slice(0, mesta.length).map((d, i) => ({ ...d, seti: !!(d.vSeti ?? d.seti), schet: [...(d.schet || [0, 0])], x: mesta[i].x, y: mesta[i].y, vsp: 0 })); const gde = kto ? druzya.findIndex(d => d.kod === kto) : -1; drug = gde >= 0 ? gde : Math.min(drug, Math.max(0, druzya.length - 1)); };
rasstavit();
// ——— два режима одной сети: sost.bez — «Без прицела». Там горят победы подряд (sost.n = серия + 1: первая клетка — я), стражей нет, краски свои
const CV0 = { ...K.cvet }, STR = boi.map(q => q.strazh), BZ = K.bez, chis = n => sost.bez ? n - 1 : n, schT = () => sost.bez ? sost.seriya || 0 : sost.n;
const hx3 = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); let kras = 0; const krasCel = () => +(!!sost.bez && tab === 'pohod'), krasit = u => { kras = u; for (const k in BZ.cvet) { const a = hx3(CV0[k]), b = hx3(BZ.cvet[k]); K.cvet[k] = '#' + a.map((v, i) => Math.round(v + (b[i] - v) * u).toString(16).padStart(2, '0')).join(''); } }; // краска режима живёт на первой вкладке: «Вдвоём» и «Игры» режима не касаются
const oblik = () => { boi.forEach((q, i) => { q.strazh = STR[i] && !sost.bez; }); mn.classList.toggle('bez', !!sost.bez); mn.classList.toggle('sinij', !!krasCel()); mn.querySelectorAll('.dvarez button').forEach((b, i) => { b.innerHTML = `<svg viewBox="0 0 24 24">${KONTUR[BZ.znaki[i]].map(d => `<path d="${d}"/>`).join('')}</svg>${S.rezhimy[i]}`; b.setAttribute('aria-pressed', !!i === !!sost.bez); }); };

// ——— звук: короткие щипки, без музыки
let ac = null; const NOTY = [0, 3, 5, 7, 10, 12, 15, 17];
// Движок меню спит, когда молчит: после zvuk_son_s секунд тишины и сразу при сворачивании. Раньше он шёл весь бой и в свёрнутой игре, пока движок похода спал (проверка 26.12, И2). Будит его следующий щипок.
let acT = 0, acDo = 0; const acSon = () => { clearTimeout(acT); acT = 0; if (ac && ac.state === 'running') try { ac.suspend(); } catch (e) { /* без звука */ } }, acZhdat = () => { clearTimeout(acT); acT = setTimeout(acSon, Math.max(0, acDo - ac.currentTime + K.zvuk_son_s) * 1000); };
document.addEventListener('visibilitychange', () => { if (document.hidden) acSon(); });
const nota = (pol, dl = 0.5, gr = 0.07, kogda = 0, tip = 'sine') => { if (!sost.zvuk || na.tiho && na.tiho()) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running' && ac.state !== 'closed') ac.resume(); /* iPhone после сворачивания ставит ещё и 'interrupted' (как в main.js → zvukiVkl): будим из любого сна. Проверка 25.12, А11 — догадка, на телефоне не повторена */ const t = ac.currentTime + kogda, o = ac.createOscillator(), g = ac.createGain(); o.type = tip; o.frequency.value = 196 * 2 ** (pol / 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gr, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dl); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dl + 0.05); acDo = Math.max(acDo, t + dl); acZhdat(); } catch (e) { /* без звука */ } };
const zvKas = i => nota(NOTY[i % NOTY.length] + 12, 0.45, 0.06), zvTab = () => nota(19, 0.18, 0.04);
const zvNyrok = () => { for (let i = 0; i < 6; i++) nota(NOTY[i] + 5, 0.5, 0.05, i * 0.13, 'triangle'); };
const zvPobeda = st => { [0, 7, 12, 16, 19].forEach((p, i) => nota(p + 12, 1.4, 0.06, i * 0.07)); if (st) nota(-12, 2, 0.09, 0, 'triangle'); };

// ——— вид
const holst = $('.set'), KARTINA = new URL('../kartiny/dal.webp', import.meta.url).href /* та же картина и тот же адрес, что у фона боя: полмегабайта едут один раз */, A = await sozdatSet(holst, K, KARTINA);
let W = 1, H = 1; let bezRazmera = false; const razmer = () => { W = mn.clientWidth || innerWidth; H = mn.clientHeight || innerHeight; if (!W || !H) { W = H = 1; bezRazmera = true; } /* окно открылось без размера: деление на ноль навсегда увело бы камеру в NaN, сеть осталась бы чёрной */ A.razmer(W, H, Math.min(devicePixelRatio || 1, K.pokoj.chetkost)); };
razmer();
const asp = () => H / W, cam = { x: 0.5, y: 1, s: 1.6 }, cel = { x: 0.5, y: 1, s: 1 };
const zerk = () => sost.bez ? -1 : 1; // изнанка сети: в «Без прицела» холст отражён (menyu.css → .bez .set), палец и подписи считаем так же
const vMir = (px, py) => [cam.x + (px / W - 0.5) * cam.s * zerk(), cam.y + (py / H - 0.5) * cam.s * asp()];
const naEkran = (x, y) => [((x - cam.x) / cam.s * zerk() + 0.5) * W, ((y - cam.y) / (cam.s * asp()) + 0.5) * H];
const navesti = (x, y, s, f = KM.fokus) => { cel.x = x; cel.y = y + (0.5 - f) * s * asp(); cel.s = s; };
let dalnie = null; const posle = () => { if (sost.n < P.boev) return null; dalnie = dalnie || vse.filter(q => !boi.includes(q) && blizh(q, boi) > P.posle.ot && q.w > P.posle.ves).sort((a, b) => blizh(b, boi) - blizh(a, boi)).slice(0, P.posle.skolko); return dalnie.length ? dalnie[(sost.n * 7) % dalnie.length] : boi[1 + (sost.n * 37) % (P.boev - 1)]; }; /* поход пройден: следующий бой зовёт красной звездой за краем взятого, на спящем узле сети */
const domKam = () => {
  if (sost.n >= P.boev) { const c = posle(); return navesti(c.x * 0.7 + 0.15, c.y * 0.7 + 0.3, KM.dom * 1.35); }
  const c = boi[sost.n], pr = boi.slice(Math.max(0, sost.n - 4), sost.n); let x = c.x, y = c.y;
  if (pr.length) { const mx = pr.reduce((a, q) => a + q.x, 0) / pr.length, my = pr.reduce((a, q) => a + q.y, 0) / pr.length; x = x * 0.8 + mx * 0.2; y = y * 0.8 + my * 0.2; }
  navesti(x, y, KM.dom);
};
const kamTaba = () => { if (tab === 'pohod') domKam(); else if (tab === 'vdvoem') { const d = druzya[drug] || ya; navesti((ya.x + d.x) / 2, (ya.y + d.y) / 2 - 0.03, 0.4, 0.4); } else navesti(0.5, 1, KM.vsya, 0.5); };

const U = K.uzel;
const ves = q => 0.8 + Math.min(1, q.w / 45) * 0.6;
const sobratTochki = () => {
  const t = [], pohod = tab === 'pohod', ps = pohod && !(rod && rod.k && !rod.otkryt) ? posle() : null /* на запуске красная цель приходит после последнего огня */, blStrazh = pohod ? boi.findIndex((q, i) => i > sost.n && q.strazh) : -1;
  boi.forEach((q, i) => { const k = (q.strazh ? U.strazh : 1) * ves(q), v = Math.max(q.vsp, i === vybran ? 0.45 + 0.15 * Math.sin(T0 * 5) : 0); if (q === ps) t.push([q.x, q.y, U.zovet * 1.5 * zovK(), 1, 2, +q.strazh, 0]); else if (i < sost.n) t.push([q.x, q.y, (i ? U.moj * (i === sost.n - 1 ? U.svezhij : 1) : U.zovet * 0.8) * k, 0.4 + 0.6 * q.rost + v * 0.8, i ? 1 : 4, +q.strazh, v]); /* первый узел — я: цвет моего Ядра */ else if (i === sost.n && pohod) t.push([q.x, q.y, U.zovet * k * zovK(), 1, 2, +q.strazh, 0]); else t.push([q.x, q.y, U.spit * k * (i === blStrazh ? 1.8 : 1), 1, i === blStrazh ? 6 : 0, +q.strazh, q.bliz || 0]); });
  if (ps && !boi.includes(ps)) t.push([ps.x, ps.y, U.zovet * 1.5 * zovK(), 1, 2, 0, 0]);
  if (pohod && vybran != null) t.push([boi[vybran].x, boi[vybran].y, U.moj * 2.1, 1, 7, 0, 0]); /* выбранный бой в кольце */
  druzya.forEach((d, i) => t.push([d.x, d.y, U.zovet * (pohod ? 0.42 : i === drug ? 1 : 0.7), 1, 3, d.seti ? 1 : 0, d.vsp]));
  if (!pohod && sost.n === 0) t.push([ya.x, ya.y, U.zovet * 0.8, 1, 4, 0, 0]);
  if (rod) { for (const q of t) q[2] *= rodK({ x: q[0], y: q[1] }) * (q[4] === 2 && !rod.k ? Math.min(1, Math.max(0, rod.t) / VZ.zov_s) ** 2 : 1); /* красный зов первого боя проступает после вспышки */ if (rod.t >= 0) { const r = 1 - Math.exp(-rod.t * VZ.pyl_skor), a = (1 - Math.exp(-rod.t * 2.4)) ** 2 * 1.6 * Math.exp(-rod.t * VZ.pyl_gasnet) /* крупинки проступают, когда уже разлетелись: в ядре взрыва они сыпью не лежат */; for (const [dx, dy, v] of pyl) t.push([ya.x + dx * r, ya.y + dy * r, VZ.pyl_r * v, 1, 5, a * Math.min(1, v), 0]); } }
  A.put = pohod && sost.n > 0 && sost.n < P.boev && zovT >= 0 ? [boi[sost.n - 1].x, boi[sost.n - 1].y, boi[sost.n].x, boi[sost.n].y] : [0, 0, 0, 0];
  if (iskra >= 0 && pohod && sost.n > 0 && sost.n < P.boev) { const a = boi[sost.n - 1], b = boi[sost.n], gde = e => { const nx = -(b.y - a.y), ny = b.x - a.x, w = Math.sin(e * Math.PI * 3) * 0.045 * (1 - e) * e * 4; return [a.x + (b.x - a.x) * e + nx * w, a.y + (b.y - a.y) * e + ny * w]; }, e0 = plav(iskra); /* искра от взятой звезды бежит к следующему бою: её приход его и будит */
    for (let j = 0; j < 12; j++) { const e = e0 - j * 0.02; if (e <= 0) break; const [x, y] = gde(e); t.push([x, y, U.moj * (j ? 0.8 - j * 0.05 : 1.5), 1, 1, 0, j ? 0.2 : 1]); } /* яркая голова и тонкий хвост, а не пятно */ const [px, py] = gde(e0); A.put = [a.x, a.y, px, py]; }
  if (sost.bez && pohod && !rod && !zanyat && iskra < 0) { const a = boi[sost.n - 1], b = boi[sost.n], u = T0 % BZ.potok[0] / BZ.potok[1]; for (let j = 0; j < 12; j++) { const e = plav(Math.min(1, u)) - j * 0.02; if (u > 1 || e <= 0) break; t.push([a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e, U.moj * (0.62 - j * 0.04), 1, 1, 0, j ? 0.1 : 0.4]); } } /* режим показывает себя сам: искра идёт прямо в цель, целиться не надо */
  A.tochki(t); A.zov = pohod && rod && !rod.otkryt ? [0, 0, 0] : pohod && sost.n < P.boev ? [boi[sost.n].x, boi[sost.n].y, zovT >= 0 ? 1 : iskra >= 0 ? 0.6 : 0] : ps ? [ps.x, ps.y, 1] : tab === 'vdvoem' && zhdu && druzya[drug] ? [druzya[drug].x, druzya[drug].y, 1] : [0, 0, 0];
};
const sobratSvet = () => { const p = []; boi.forEach((q, i) => { if (i < sost.n) p.push([q.x, q.y, K.svet.r * (q.strazh ? 1.25 : 1) * q.rost, 0, 1]); }); druzya.forEach(d => p.push([d.x, d.y, 0.1, 1, d.seti ? 1 : 0.4])); if (sost.n === 0) p.push([ya.x, ya.y, 0.07, 0, 0.7]); A.svet(p); svetGryaz = false;
  boi.forEach((q, i) => { q.bliz = i <= sost.n ? 0 : Math.max(0, 1 - blizh(q, boi.slice(0, Math.max(1, sost.n))) / (K.svet.r * K.svet.bliz)); }); /* спящий узел у края моего света вздрагивает */ };
boi.forEach((q, i) => { q.rost = i < sost.n ? 1 : 0; }); A.dom = [boi[0].x, boi[0].y];

const vsp = $('.vspyshka');
const plav = u => u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
let hod = null; // { t, dl, ot, k, f, konec }: камера едет сама
let zamokT = 0, pobIdet = false, pobBystro = false; /* касание во время возврата с победой: показ доигрывает быстро */ let iskra = -1, zovT = 9; const zovK = () => { const u = Math.min(1, zovT / K.pobeda.zov_s); return u <= 0 ? 0 : 1 + 0.45 * Math.sin(u * Math.PI) * (1 - u) + (u - 1) * (1 - u); }; /* следующий бой просыпается после победы: вырастает с перелётом и встаёт */
const ehat = (k, dl, f, konec) => { hod = { t: 0, dl, ot: { ...cam }, k, f, konec }; };
// ——— слова и кнопки
const bN = $('b.n'), gl = $('.igrat');
const podpisi = () => {
  const izT = () => sost.bez ? S.podryad[((n, r) => yaz !== 'ru' ? +(n !== 1) : r === 1 && n % 100 !== 11 ? 0 : r > 1 && r < 5 && (n % 100 < 11 || n % 100 > 14) ? 1 : 2)(schT(), schT() % 10)] + (sost.rekord > (sost.seriya || 0) ? ' · ' + S.rekord.replace('{n}', sost.rekord) : '') : S.iz; $('.taby [data-t=pohod]').lastElementChild.textContent = sost.bez ? S.seriya : S.pohod;
  bN.textContent = schT(); $('.iz').textContent = sost.bez ? izT() : sost.n > P.boev ? '' : sost.n === P.boev ? S.vsya_tvoya : S.iz;
  const [b, i] = gl.children; mn.classList.toggle('nol', sost.n === 0); mn.classList.toggle('vsyo', sost.n === P.boev);
  gl.classList.toggle('povtor', vybran != null);
  if (vybran != null) { b.textContent = S.pereigrat; i.textContent = `${S.boj} ${vybran + 1}`; }
  else if (sost.bez) { b.textContent = sost.prodolzhit ? S.prodolzhit : S.igrat; i.textContent = sost.prodolzhit ? '' : S.novoe; }
  else if (sost.prodolzhit && sost.prodolzhitN) { b.textContent = S.prodolzhit; i.textContent = `${S.boj} ${sost.prodolzhitN}`; } /* недоигранный бой не следующий по походу: на кнопке его номер, она его и открывает */
  else if (sost.n >= P.boev) { b.textContent = sost.prodolzhit ? S.prodolzhit : S.igrat; i.textContent = `${S.boj} ${sost.n + 1} · ${S.bez_konca}`; }
  else { b.textContent = sost.prodolzhit ? S.prodolzhit : S.igrat; const q = boi[sost.n], ds = P.strazhi.find(k => k > sost.n) - 1 - sost.n; i.textContent = sost.n === P.boev - 1 ? S.serdce : q.strazh ? `${S.boj} ${sost.n + 1} · ${S.strazh}` : `${S.boj} ${sost.n + 1} · ${S.do_strazha[ds === 1 ? 0 : ds < 5 ? 1 : 2].replace('{k}', ds)}`; }
  const d = druzya[drug], [vb, vi] = $('.vyzvat').children;
  $('.zag_v').innerHTML = S.vdvoem + (d ? `<div class="sch2"><i>${S.ty}</i><b>${d.schet[0]} : ${d.schet[1]}</b><i></i></div>` : ''); if (d) $('.zag_v .sch2').lastChild.textContent = d.imya;
  mn.classList.toggle('vseti', druzya.some(q => q.seti)); vb.textContent = zhdu ? S.zhdem : d && d.seti ? S.vyzvat : S.ssylkoj; vi.textContent = zhdu ? S.otmena : d && d.seti ? (S.polya.length > 1 ? S.polya[pole] : d.imya) : '';
  $('.vyzvat').classList.toggle('zhdu', !!zhdu);
};
$('.nachalo').textContent = S.nachalo; let imena = [];
const podpisatDruzej = () => { imena.forEach(e => e.remove()); imena = [...druzya, { imya: S.ty, ya: 1 }].map(d => { const e = el('div', d.ya ? 'imya ya' : 'imya'); e.textContent = d.imya; mn.insertBefore(e, $('.vspyshka')); return e; }); };
const vybratDruga = i => { if (zhdu || zanyat) return; drug = i; druzya[i].vsp = 0.8; chipy(); podpisi(); kamTaba(); zvKas(i + 2); A.volna(druzya[i].x, druzya[i].y, 0.9); };
$('.zag_i').textContent = S.igry;
mn.querySelectorAll('.taby button').forEach(b => { b.lastElementChild.textContent = S[b.dataset.t]; b.onclick = () => smenitTab(b.dataset.t); });
const smenitTab = t => { if (!zanyat && t === tab && tab === 'pohod') { vybran = null; metka(null); domKam(); podpisi(); zvTab(); return; } /* касание уже открытого «Похода»: домой, к своему бою */ if (zanyat || t === tab) return; otmenaZova(); tab = t; oblik(); vybran = null; mn.dataset.tab = t; mn.querySelectorAll('.taby button').forEach(b => b.setAttribute('aria-current', b.dataset.t === t)); kamTaba(); podpisi(); zvTab(); const [x, y] = vMir(W / 2, H * 0.4); A.volna(x, y, 0.5); };
const chipy = () => {
  const r = $('.druzya'); r.innerHTML = '';
  druzya.forEach((d, i) => { const c = el('button', 'chip', `${d.seti ? '<u></u>' : ''}<span></span><small>${d.seti ? S.v_seti : ''}</small>`); c.querySelector('span').textContent = d.imya; c.setAttribute('aria-pressed', i === drug); c.onclick = () => vybratDruga(i); r.append(c); });
  if (!druzya.length) return void (r2 => { r2.innerHTML = ''; r2.style.display = 'none'; })($('.polya')); /* друзей ещё нет: приглашает одна большая кнопка, второй такой же рядом не надо */
  const p = el('button', 'chip', `+ ${S.pozvat}`); p.onclick = () => { zvKas(5); na.pozvat && na.pozvat(); }; r.append(p);
  const r2 = $('.polya'); r2.innerHTML = ''; r2.style.display = S.polya.length > 1 ? '' : 'none'; /* одно поле — выбирать нечего, ряда нет */ S.polya.forEach((n, i) => { const c = el('button', 'chip pole', n); c.setAttribute('aria-pressed', i === pole); c.onclick = () => { pole = i; chipy(); podpisi(); zvKas(i); }; r2.append(c); });
};
// окна игр: куски той же сети, каждый в своём свете
const TONA = [['#ff7f5e', '#fff1c4', 0.18, 0.2], ['#2fd0c8', '#eafffb', 0.6, 0.42], ['#ff4d8a', '#ffe9a8', 0.78, 0.7], ['#8f7dff', '#f3ecff', 0.3, 0.86]];
{ const im = new Image(), krasit = S.igry_spisok.some(g => !skryt.includes(g.k) && !K.igry_kadry.includes(g.k)); if (krasit) { im.src = KARTINA; await im.decode(); } /* картину читаем, только если у игры нет своего кадра: раньше красили все четыре окна и тут же заменяли кадрами — впустую на каждом запуске */ const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  S.igry_spisok.forEach((g, i) => { if (skryt.includes(g.k)) return; /* игра спрятана: neon.json → svob.menyu.skryt */ const k = el('button', 'kart', `<b>${g.imya}</b><span>${g.sut}</span>`); if (!K.igry_kadry.includes(g.k)) { const [ca, cb, u, v] = TONA[i], R = 360, h = document.createElement('canvas'); h.width = h.height = R; const x = h.getContext('2d'); x.drawImage(im, u * im.width - R / 2, v * im.height - R / 2, R, R, 0, 0, R, R); const d = x.getImageData(0, 0, R, R), a = hx(ca), b = hx(cb);
    for (let j = 0; j < d.data.length; j += 4) { const q = Math.min(1, Math.max(0, (d.data[j] / 255 - 0.05) / 0.5)), e = q ** 0.7 * 1.15, m = q * q; for (let k = 0; k < 3; k++) d.data[j + k] = Math.min(255, (a[k] * (1 - m) + b[k] * m) * e + 6); }
    x.putImageData(d, 0, 0); k.style.backgroundImage = `url(${h.toDataURL('image/jpeg', 0.85)})`; k.style.backgroundSize = 'cover'; } else { k.style.backgroundImage = `url(${adres(`igry/${g.k}.webp`)})`; k.classList.add('ris'); k.style.setProperty('--akc', (K.igry_cvet || {})[g.k] || '#fff'); k.style.backgroundRepeat = 'no-repeat'; k.style.backgroundPosition = '50% 0%'; k.style.backgroundColor = '#08061a'; } /* на окне игры её настоящий кадр */ k.dataset.k = g.k; k.onclick = () => { if (zanyat) return; zvNyrok(); const [wx, wy] = vMir(W / 2, H / 2); A.volna(wx, wy, 1.2); zanyato(true); vIgre = true; /* нырок в игру идёт: ни настройки, ни вкладки, ни вторая плитка не нажимаются */ na.igra && na.igra(g.k); if (mn.style.pointerEvents !== 'none') { vIgre = false; zanyato(false); } /* хозяин без своей блокировки (проба меню): не запираем */ }; $('.igry').append(k); }); }
// зов друга: меню показывает ожидание, отвечает хозяин (M.otvetil)
const zanyato = da => { zanyat = da; mn.classList.toggle('zanyat', da); };
const spokojno = matchMedia('(prefers-reduced-motion: reduce)'); /* «Уменьшение движения» в телефоне: камера не ныряет, вместо вспышки тихое затемнение светом */
const nyrnut = (c, potom, dl = K.nyrok_s) => ehat(spokojno.matches ? { ...cam } : { x: c.x, y: c.y + (vsp.classList.contains('vrag') ? 0.25 * K.nyrok_do * asp() : 0) /* чужая звезда встаёт туда, где в бою будет Ядро соперника: вспышка выходит из неё */, s: K.nyrok_do }, dl, u => { vsp.style.opacity = Math.max(0, (u - 0.55) / 0.45) ** 2 * (spokojno.matches ? K.vspyshka_tiho : 0.88); }, potom);
const vynyrnut = (dl = K.vozvrat_s, potom = () => zanyato(false)) => { vsp.classList.remove('vrag'); kamTaba(); ehat({ ...cel }, dl, u => { vsp.style.opacity = (1 - u) ** 3 * (spokojno.matches ? K.vspyshka_tiho : 1); }, potom); };
const otmenaZova = () => { if (zhdu) { zhdu = false; podpisi(); na.otmena && na.otmena(); } };
$('.vyzvat').onclick = () => {
  const d = druzya[drug]; if (zanyat) return; if (zhdu) { otmenaZova(); return nota(-5, 0.3, 0.06, 0, 'triangle'); }
  if (!d || !d.seti) { zvKas(5); return na.pozvat && na.pozvat(d ? d.kod ?? drug : undefined); } // друг не в сети: ссылка именно ему
  zvNyrok(); A.volna(ya.x, ya.y, 1.4, 0.3, 1.6); zhdu = true; podpisi(); na.vyzvat && na.vyzvat(d.kod ?? drug, pole);
};
$('.shest').onclick = () => { if (zanyat) return; /* нырок в бой уже идёт: настройки поверх вспышки не открываем */ zvTab(); na.nastrojki && na.nastrojki(); };
$('.nazad').onclick = () => { vybran = null; domKam(); podpisi(); zvTab(); };

// ——— палец на сети: свет под пальцем, волна от касания, карта тянется и щиплется
const pal = new Map(); let sdvig = 0, shchip = 0;
const ogran = () => { cel.s = Math.max(KM.blizko, Math.min(KM.daleko, cel.s)); cel.x = Math.max(0.2, Math.min(0.8, cel.x)); cel.y = Math.max(0.35, Math.min(1.75, cel.y)); };
holst.addEventListener('pointerdown', e => { if (pobIdet && hod) { pobBystro = true; hod.dl = Math.min(hod.dl, hod.t + 0.3); } holst.setPointerCapture(e.pointerId); pal.set(e.pointerId, [e.clientX, e.clientY]); if (pal.size === 1) { sdvig = 0; A.palec = vMir(e.clientX, e.clientY); } else { A.palec = null; const [a, b] = [...pal.values()]; shchip = hyp(a[0] - b[0], a[1] - b[1]); sdvig = 99; } });
holst.addEventListener('pointermove', e => {
  const p = pal.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pal.set(e.pointerId, [e.clientX, e.clientY]);
  if (zanyat) return;
  if (pal.size === 1) { sdvig += hyp(dx, dy); A.palec = vMir(e.clientX, e.clientY); if (sdvig > 8 && tab === 'pohod') { cel.x = cam.x -= dx / W * cam.s * zerk(); cel.y = cam.y -= dy / W * cam.s; cel.s = cam.s; ogran(); cam.x = cel.x; cam.y = cel.y; } }
  else if (pal.size === 2 && tab === 'pohod') { const [a, b] = [...pal.values()], d = hyp(a[0] - b[0], a[1] - b[1]); if (shchip > 0) { cel.s = cam.s * shchip / d; ogran(); cam.s = cel.s; } shchip = d; }
});
// подпись узла: что это за бой и когда он откроется; держится пару секунд у самого узла
const mt = el('div', 'metka', '<b></b><i></i>'); mn.append(mt); let mtUzel = null, mtDo = 0; const metka = (q, a = '', b = '') => { mtUzel = q; mtDo = T0 + K.uzel.metka_s; mt.firstChild.textContent = a; mt.lastChild.textContent = b; mt.classList.toggle('vid', !!q); };
const otpustil = e => {
  const p = pal.get(e.pointerId); pal.delete(e.pointerId); A.palec = null; if (!p || zanyat || sdvig > 8) return;
  const [x, y] = vMir(p[0], p[1]); A.volna(x, y, 1);
  if (tab === 'vdvoem') { const i = druzya.findIndex(d => hyp(d.x - x, d.y - y) < U.kasanie); if (i >= 0 && i !== drug) return vybratDruga(i); }
  if (tab !== 'pohod') return zvKas(Math.floor(x * 40));
  let l = -1, ld = U.kasanie * Math.max(1, cam.s / KM.dom); boi.forEach((q, i) => { const d = hyp(q.x - x, q.y - y); if (d < ld) { ld = d; l = i; } });
  const cp = posle(), kCel = cp ? hyp(cp.x - x, cp.y - y) < U.kasanie * Math.max(1, cam.s / KM.dom) : l === sost.n; /* касание красной цели: первый раз подводит к ней, у неё — начинает бой */
  if (kCel) { const doma = vybran == null && hyp(cam.x - cel.x, cam.y - cel.y) < 0.02 && Math.abs(cam.s - cel.s) < 0.02 * cel.s; vybran = null; if (doma && sost.n > 0) { metka(null); podpisi(); if (!(sost.prodolzhit && sost.prodolzhitN)) return gl.onclick(); if (!zanyat) { zanyato(true); vBoj(undefined, true); } return; } /* ждёт недоигранная переигровка: кнопка «Продолжить» открывает её, а касание красной звезды — свой бой, переигровку хозяин бросает */ domKam(); zvKas(l < 0 ? 7 : l); }
  else if (l < 0) { vybran = null; zvKas(Math.floor(y * 30)); }
  else if (sost.bez && l !== sost.n) { vybran = null; if (l < sost.n) { boi[l].vsp = 0.6; zvKas(l); metka(l ? boi[l] : null, S.pobeda_n.replace('{n}', l)); } else { const c = boi[sost.n]; A.volna(c.x, c.y, 1.4, 0.25, 1.2); } podpisi(); return; } // серию не переигрывают
  else if (l < sost.n) { vybran = l; navesti(boi[l].x, boi[l].y, Math.min(cam.s, KM.dom)); boi[l].vsp = 0.6; zvKas(l); }
  else if (l === sost.n) { vybran = null; domKam(); zvKas(l); }
  else { vybran = null; const c = boi[sost.n]; A.volna(c.x, c.y, 1.4, 0.25, 1.2); } // спящий узел: зовёт тот, что на очереди
  if (l > sost.n) { const k = l - sost.n, f = S.cherez; metka(boi[l], `${S.boj[0].toUpperCase() + S.boj.slice(1)} ${l + 1}${boi[l].strazh ? ' · ' + S.strazh : ''}`, f[yaz === 'ru' ? (k % 10 === 1 && k % 100 !== 11 ? 0 : k % 10 >= 2 && k % 10 <= 4 && (k % 100 < 12 || k % 100 > 14) ? 1 : 2) : k === 1 ? 0 : 1].replace('{k}', k)); boi[l].vsp = 0.5; nota(-12 + (l % 5), 0.5, 0.05, 0, 'triangle'); navesti(boi[l].x, boi[l].y, Math.min(cam.s, KM.dom)); /* камера подъезжает к тому, о ком спросили; «Поход» или стрелка вернут к своему бою */ } else if (l >= 0 && l < sost.n) metka(boi[l], `${S.boj[0].toUpperCase() + S.boj.slice(1)} ${l + 1}`, S.vzyat); else metka(null);
  podpisi();
};
holst.addEventListener('pointerup', otpustil); holst.addEventListener('pointercancel', e => { pal.delete(e.pointerId); A.palec = null; });

// ——— вход в бой: нырок в узел, дальше бой ведёт хозяин и отвечает M.vernulsya
let vBoyu = null; // { c, novaya }
let dalsheRaz = 0; // сколько раз за запуск игрок уже пролетел с итога в следующий бой: первые разы полёт полный, дальше короткий
const vBoj = (dl, svoj = false) => { // svoj — ждёт брошенная переигровка, а игрок выбрал свой бой: хозяин бросит её (na.igrat, третий довод)
  const povtor = vybran != null, vsyo = sost.n >= P.boev, i = povtor ? vybran : sost.n, c = vsyo && !povtor ? posle() : boi[i]; // после похода бои идут дальше по той же сети
  vsp.classList.toggle('vrag', !povtor); /* нырок в невзятую звезду раскрывается красным светом чужого Ядра сверху, а не тёплым светом победы */
  zvNyrok(); if (!povtor && !vsyo && i > 0) { const o = boi.slice(0, i).sort((a, b) => hyp(a.x - c.x, a.y - c.y) - hyp(b.x - c.x, b.y - c.y))[0]; A.volna(o.x, o.y, 1.6, 0.2, 1.2); }
  nyrnut(c, () => { vBoyu = { c, novaya: !povtor, rost: !povtor && !vsyo }; na.igrat && na.igrat(i, povtor, svoj); }, dl);
};
// Переключение: камера ныряет в мою клетку, общую для двух режимов, и выходит с другой стороны сети. Что горит там, отвечает хозяин (na.rezhim)
let pereklN = 0; const perekl = bez => { if (zanyat || rod && !rod.otkryt /* кнопки уже открыты, а волна запуска ещё идёт до 12 с: касание не теряем */ || !!sost.bez === bez || !na.rezhim) return; zanyato(true); const nov = na.rezhim(bez) /* выбор записан сразу: закрыли игру посреди нырка — он цел */, k = pereklN++ ? BZ.bystro : 1; vybran = null; metka(null); mn.querySelectorAll('.dvarez button').forEach((b, i) => b.setAttribute('aria-pressed', !!i === bez)); vsp.classList.remove('vrag'); vsp.classList.toggle('sin', bez); for (let i = 0; i < 4; i++) nota(NOTY[bez ? i : 3 - i] + 8, 0.4, 0.05, i * 0.09, 'triangle'); A.volna(ya.x, ya.y, 1.4, 0.4, 1.2);
  nyrnut(ya, () => { if (rod) { rod = null; pyl = []; A.rod = [0, 0, -1]; A.vsp = [0, 0, 0]; } /* остаток волны снят под вспышкой */ M.obnovit(nov); krasit(krasCel()); boi.forEach(q => { q.rost = 0; }); svetGryaz = true; mn.classList.remove('fin'); A.volna(ya.x, ya.y, 1.8, 0.5, 2); vynyrnut(BZ.vyhod_s * k, () => { vsp.classList.remove('sin'); zanyato(false); }); }, BZ.vhod_s * k); };
mn.querySelectorAll('.dvarez button').forEach((b, i) => { b.onclick = () => perekl(!!i); });
gl.onclick = () => { if (zanyat) return; zanyato(true); vBoj(); };

// ——— кадр
let tp = performance.now();
let vidno = true, gasnet = 0;
// ——— рождение: первый вход — темнота и взрыв из ролика «Вспышка», и из взрыва растёт эта самая сеть (числа menyu.json → vzryv)
const VZ = K.vzryv; let rod = null, pyl = [], zvVz = null; const tmaS = el('div', 'tma_s', S.kosnis); mn.append(tmaS);
const novPyl = () => Array.from({ length: VZ.pyl }, () => { const u = Math.random() * 6.2832, v = VZ.razlet * (0.12 + Math.random() ** 0.6); return [Math.cos(u) * v, Math.sin(u) * v * 1.25, 0.5 + Math.random()]; });
const tma = (korotko = false) => { if (korotko) { const Q = VZ.korotko, n = Math.min(sost.n, P.boev), moi = boi.slice(0, Math.min(P.boev, n + 1)), xs = moi.map(q => q.x), ys = moi.map(q => q.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    rod = { t: 0, k: Q, otkryt: false, x: ya.x, y: ya.y, n, zazh: 0, shag: Math.min(Q.shag_s, Q.cep_max_s / Math.max(1, n)) }; rod.vse = sost.n >= P.boev; rod.konec = Q.cep_s + rod.shag * n + (rod.vse ? Q.final_s : 0); pyl = novPyl(); zanyato(true); mn.classList.add('tmaK');
    boi.forEach(q => { q.rost = 0; q.gorit = false; }); svetGryaz = true; /* сеть раскрывается спящей, мои победы загораются следом, одна за другой, в том порядке, как были взяты */
    rod.vid = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, s: Math.min(KM.vsya, Math.max(KM.dom, (x1 - x0) * 1.5 + 0.12, ((y1 - y0) * 1.3 + 0.2) / asp())) }; if (rod.vid.s >= KM.vsya) { rod.vid.x = 0.5; rod.vid.y = 1; } /* вид на всё моё: видно, как оно загорается */
    cam.x = cel.x = ya.x; cam.y = cel.y = ya.y; cam.s = cel.s = KM.dom; rod.mas = rod.vid.s / KM.dom; /* вспышка в середине экрана, там же, где искра заставки; потом камера отъезжает */
    A.rod = [ya.x, ya.y, 0]; A.vsp = [1, 0, 0]; if (sost.zvuk && !(na.tiho && na.tiho())) import(adres('../zvuk_vspyshki.js')).then(z => { z.zavesti(K.zvuk_son_s); setTimeout(() => zhiv && rod && z.Z.vzryv(Q.zvuk), 60); }, () => {}); /* удар слышен, если звук уже разрешён касанием; иначе модуль молчит сам */ return; } /* запуск игрока с победами: без темноты и касания, сеть раскрывается из середины экрана быстрой вспышкой */
  tmaS.textContent = S.kosnis; rod = { t: -1 }; pyl = []; zanyato(true); mn.classList.add('tma'); cam.x = cel.x = ya.x; cam.y = cel.y = ya.y; cam.s = cel.s = VZ.kamera; A.rod = [ya.x, ya.y, 0]; A.vsp = [0, 1, 0]; import(adres('../zvuk_vspyshki.js')).then(z => { zvVz = z; }, () => {}); };
const vzorvat = () => { if (!rod || rod.t >= 0) return; rod.t = 0; mn.classList.remove('tma'); if (sost.zvuk && zvVz) { zvVz.zavesti(); zvVz.Z.vzryv(1.2); }
  pyl = novPyl();
  domKam(); hod = { t: 0, dl: VZ.otezd_s, ot: { ...cam }, k: { ...cel }, f() {}, konec() {} }; };
mn.addEventListener('pointerdown', e => { vnizu.add(e.pointerId); if (rod && rod.t < 0) { e.stopPropagation(); vzorvat(); } else if (rod && rod.k && !rod.otkryt) { e.stopPropagation(); if (rod.t > rod.k.propusk_s) { glotatDo(); rodKonec(); } else rod.pr = true; /* касание в первые доли секунды не теряется: показ кончится, как только вспышку стало видно */ } }, true); let glotok = 0, svezho = 0, gluho = 0, posl = null, tut = null /* меню только что вернулось: место прошлого касания глухо, пока не нарисован первый кадр и ещё gluho_ms; остальное отвечает сразу */; const ryadom = e => tut && Math.hypot(e.clientX - tut[0], e.clientY - tut[1]) < K.gluho_px; addEventListener('pointerdown', e => { if (!vidno) posl = [e.clientX, e.clientY]; }, true); const vnizu = new Set(), glotatDo = () => { glotok = vnizu.size ? Infinity : performance.now() + 450; }; /* палец ещё лежит: его click придёт после подъёма, хоть через секунду — глотаем до подъёма и ещё чуть */
const podnyal = e => { vnizu.delete(e.pointerId); if (glotok === Infinity && !vnizu.size) glotok = performance.now() + 350; }; for (const k of ['pointerup', 'pointercancel']) addEventListener(k, podnyal, true);
mn.addEventListener('click', e => { if (performance.now() < glotok || (svezho || performance.now() < gluho) && ryadom(e)) { e.stopPropagation(); e.preventDefault(); } }, true); /* касание, которым пропустили показ, не нажимает кнопку, вставшую под пальцем */
const rodKonec = () => { boi.forEach((q, i) => { q.gorit = true; if (i < sost.n) q.rost = 1; }); svetGryaz = true; mn.classList.remove('tmaK', 'schetVid', 'fin'); podpisi(); rod = null; pyl = []; A.rod = [0, 0, -1]; A.vsp = [0, 0, 0]; domKam(); zanyato(false); na.vzryv && na.vzryv(); }; // касание во время раскрытия: сразу готовое меню
const rodShag = dt => { if (!rod || rod.t < 0) return; if (rod.pr && rod.k && !rod.otkryt && rod.t > rod.k.propusk_s) { glotatDo(); rodKonec(); return; } const q = rod.k, u = q ? q.skor * rod.mas : 1, t = (rod.t += dt) * u, tf = Math.max(0, rod.t - VZ.front_s) * u /* сначала сам взрыв, сеть открывается следом */, k = VZ.front[0] * (1 - Math.exp(-tf * 6)) + VZ.front[1] * tf; A.rod = [rod.x ?? ya.x, rod.y ?? ya.y, k]; A.vsp = [(q ? rod.t * q.skor : t) < VZ.dl ? (q ? q.sila : 1) : 0, 0, q ? rod.t : t];
  if (q) { if (rod.t >= q.otezd_s && !rod.otezd) { rod.otezd = true; hod = { t: 0, dl: q.otezd_dl, ot: { ...cam }, k: { ...rod.vid }, f() {}, konec() {} }; }
    if (rod.t >= q.cep_s && !rod.schet) { rod.schet = true; mn.classList.add('schetVid'); bN.textContent = 0; if (!sost.bez) $('.iz').textContent = S.iz; } /* счёт идёт вместе с огнями: видно, сколько моего */
    while (rod.zazh < rod.n && rod.t >= q.cep_s + rod.zazh * rod.shag) { const b = boi[rod.zazh]; bN.textContent = chis(rod.zazh + 1); b.gorit = true; b.vsp = Math.max(b.vsp, b.strazh ? 1 : 0.6); if (rod.zazh % Math.max(1, Math.ceil(0.07 / rod.shag)) === 0 || b.strazh) nota(NOTY[rod.zazh % NOTY.length] + (b.strazh ? 0 : 12), 0.35, b.strazh ? 0.07 : 0.035); if (b.strazh) A.volna(b.x, b.y, 0.7); rod.zazh++; }
    if (rod.vse && rod.t >= rod.konec - q.final_s && !rod.fin) { rod.fin = true; const c = boi[P.boev - 1]; boi.forEach(b => { b.fd = Math.hypot(b.x - c.x, b.y - c.y) / q.final_skor; b.fz = false; }); A.volna(c.x, c.y, 1.6, K.volna.skor * 0.8, K.volna.zhizn * 1.6); setTimeout(() => zhiv && A.volna(c.x, c.y, 1.2, K.volna.skor * 0.8, K.volna.zhizn * 1.6), 350); tmaS.textContent = S.vsya_tvoya[0].toUpperCase() + S.vsya_tvoya.slice(1); mn.classList.add('fin'); zvPobeda(true); bN.classList.remove('pryg'); void bN.offsetWidth; bN.classList.add('pryg'); } /* поход пройден весь: от Сердца по всей сети идёт золотая волна */
    if (rod.fin) boi.forEach(b => { if (!b.fz && rod.t >= rod.konec - q.final_s + b.fd) { b.fz = true; b.vsp = 1; } });
    if (rod.t >= rod.konec && !rod.dom) { rod.dom = true; const ot = { ...cam }; domKam(); hod = { t: 0, dl: q.kamera_s, ot, k: { ...cel }, f() {}, konec() {} }; if (sost.n < P.boev) A.volna(boi[sost.n].x, boi[sost.n].y, 0.9); } }
  if (rod.t >= (q ? Math.max(q.slova_s, rod.konec + q.kamera_s * 0.6) : VZ.slova_s) && !rod.otkryt) { rod.otkryt = true; mn.classList.remove('tmaK', 'schetVid', 'fin'); podpisi(); zanyato(false); na.vzryv && na.vzryv(); }
  if (k > VZ.front[2]) { rod = null; pyl = []; A.rod = [0, 0, -1]; A.vsp = [0, 0, 0]; } };
const rodK = q => !rod ? 1 : rod.t < 0 ? 0 : plav(Math.min(1, Math.max(0, (A.rod[2] - hyp(q.x - A.rod[0], q.y - A.rod[1])) / 0.07))); // узел встаёт, когда до него дошёл фронт
// Сеть стоит: камера доехала, пальца нет, волн, вспышек и показов нет. Тогда рисуем реже (menyu.json → pokoj): меню — самый тяжёлый экран в покое
const stoit = () => kras === krasCel() && !hod && !rod && !zanyat && !svetGryaz && !vnizu.size && !A.volny.length && Math.abs(cel.x - cam.x) + Math.abs(cel.y - cam.y) + Math.abs(cel.s - cam.s) < 0.002 && Math.abs((fon ? K.fon.gas : tab === 'igry' ? 0.62 : 0) - A.gas) < 0.01 && !boi.some(q => q.vsp > 0) && !druzya.some(d => d.vsp > 0);
const kadr = tn => { if (vIgre && vidno && mn.style.pointerEvents !== 'none') { vIgre = false; zanyato(false); } /* хозяин вернул касания: игра кончилась или не загрузилась */
  if (!zhiv) return; requestAnimationFrame(kadr); if (!vidno) { tp = tn; return; } if (svezho && !--svezho) gluho = performance.now() + K.gluho_ms; if (!svezho && stoit() && tn - tp < K.pokoj.kadr_ms[fon ? 1 : 0] - 5) return; /* сеть только дышит: рисуем реже, часы идут дальше */ const nast = Math.max(0, (tn - tp) / 1000), dt = Math.min(0.05, nast), dtZ = Math.min(K.zamok.shag_s, nast) /* показы, что запирают касания, идут по настоящим часам: на медленной машине запуск не растягивается на минуту */; tp = tn; T0 += dt;
  if (zanyat && !hod && !rod && !vIgre) { /* пока грузится другая игра, касания держит хозяин, срок у него свой */ if ((zamokT += nast) > K.zamok.srok_s) { zamokT = 0; vBoyu = null; pobIdet = false; vsp.style.opacity = 0; zanyato(false); kamTaba(); podpisi(); } } else zamokT = 0; /* у замка есть срок: хозяин не увёл в бой и не вернул — меню снова принимает касания */ /* первый кадр после показа: метка времени кадра бывает раньше прежней, назад время не идёт */
  if (hod) { hod.t += dtZ; const u = Math.min(1, hod.t / hod.dl), e = plav(u); cam.x = hod.ot.x + (hod.k.x - hod.ot.x) * e; cam.y = hod.ot.y + (hod.k.y - hod.ot.y) * e; cam.s = hod.ot.s * (hod.k.s / hod.ot.s) ** e; hod.f(u); if (u >= 1) { const h = hod; hod = null; Object.assign(cel, h.k); h.konec(); } }
  else { const a = 1 - Math.exp(-dt * KM.myagko); cam.x += (cel.x - cam.x) * a; cam.y += (cel.y - cam.y) * a; cam.s *= (cel.s / cam.s) ** a; }
  boi.forEach((q, i) => { if (i < sost.n && q.rost < 1 && !(rod && rod.k && !q.gorit)) { q.rost = Math.min(1, q.rost + dt / (rod && rod.k ? rod.k.rost_s : K.svet.rost_s)); svetGryaz = true; } if (q.vsp > 0) q.vsp = Math.max(0, q.vsp - dt * 0.9); }); druzya.forEach(d => { d.vsp = Math.max(0, d.vsp - dt * 0.9); });
  if (zovT >= 0 && zovT < 9) zovT += dt; rodShag(dtZ); if (svetGryaz) sobratSvet(); sobratTochki();
  if (kras !== krasCel()) { const c = krasCel(), d = dt / BZ.krasit_s; krasit(kras < c ? Math.min(c, kras + d) : Math.max(c, kras - d)); }
  const gas = fon ? K.fon.gas : tab === 'igry' ? 0.62 : 0; A.gas += (gas - A.gas) * (1 - Math.exp(-dt * 4));
  A.ris(cam, T0, dt);
  if (tab === 'vdvoem') [...druzya, ya].forEach((q, i) => { const [x, y] = naEkran(q.x, q.y); imena[i].style.transform = `translate(${Math.min(x + 22, W - imena[i].offsetWidth - 10)}px,${y - 30}px)`; imena[i].style.opacity = i === drug || q === ya ? 1 : 0.8; });
  if (mtUzel) { if (T0 > mtDo || zanyat || tab !== 'pohod') metka(null); else { const [x, y] = naEkran(mtUzel.x, mtUzel.y); mt.style.transform = `translate(${Math.round(Math.min(W - mt.offsetWidth - 10, Math.max(10, x - mt.offsetWidth / 2)))}px,${Math.round(y - mt.offsetHeight - (mtUzel === boi[vybran] ? 30 : 22))}px)` /* подпись стоит прямо над своим узлом, а не у соседа */; } }
  if (tab === 'pohod' && sost.n < P.boev) { const [x, y] = naEkran(boi[sost.n].x, boi[sost.n].y); $('.nazad').classList.toggle('vid', !zanyat && vybran == null && (x < -20 || x > W + 20 || y < 60 || y > H - 200 || cam.s > KM.dom * 1.5)); }
};
oblik(); krasit(krasCel()); podpisatDruzej(); chipy(); podpisi(); kamTaba(); $('.taby button').setAttribute('aria-current', true);
const poRazmeru = () => { if (!vidno) return; const byl = bezRazmera; bezRazmera = false; razmer(); if (byl && !bezRazmera && !hod && !(rod && rod.t < 0)) { kamTaba(); Object.assign(cam, cel); if (rod) { rod.x = cel.x; rod.y = cel.y; A.rod = [cel.x, cel.y, A.rod[2]]; } } /* размер пришёл: камера встаёт заново */ }; addEventListener('resize', poRazmeru); let zhiv = true;
if (sost.vzryv) tma(sost.vzryv === 'korotko');
mn.classList.add('gotovo'); requestAnimationFrame(kadr);
const M = {
  koren: mn, K, perekl, boi, cam, cel, get sost() { return sost; }, get druzya() { return druzya; }, smenitTab, celEkran() { const c = posle() || boi[sost.n]; return naEkran(c.x, c.y); }, /* где на экране красная цель: для проверок касанием */
  // скрыться — плавно: бой проступает сквозь тёплую вспышку нырка, а не встаёт стыком
  pokazat(da = true) { clearTimeout(gasnet); const st = mn.style; if (da) { if (!vidno) { svezho = 2; tut = posl; } /* второе касание «Домой» на итоге попадало в кнопку меню под ним: открывало «Вдвоём» или начинало бой (31.12) */ vidno = true; st.display = ''; st.transition = 'none'; st.opacity = 1; st.pointerEvents = ''; razmer(); return; } if (!vidno) return; st.transition = `opacity ${K.gasnet_s}s`; st.opacity = 0; st.pointerEvents = 'none'; gasnet = setTimeout(() => { vidno = false; st.display = 'none'; }, K.gasnet_s * 1000); },
  skryt() { this.pokazat(false); },
  vybrat(i) { if (zanyat || sost.bez || !(i >= 0 && i < sost.n)) return false; if (tab !== 'pohod') smenitTab('pohod'); vybran = i; navesti(boi[i].x, boi[i].y, KM.dom); boi[i].vsp = 0.6; podpisi(); return true; }, /* хозяин показывает взятый бой: с итога переигровки — «К пройденным боям» */
  kas() { zvTab(); }, /* нота касания для экранов хозяина поверх сети (строки настроек): та же, что у вкладок */
  fon(da = true) { if (da === fon) return; fon = da; mn.classList.toggle('fon', da); if (da) { this.pokazat(); fonKam = { ...cel }; navesti(cel.x, Math.min(cel.y + K.fon.vyshe, 1.9), cel.s * K.fon.dalshe); } else if (fonKam) { navesti(fonKam.x, fonKam.y, fonKam.s); fonKam = null; } }, /* экран хозяина (настройки) открыт поверх: сеть остаётся за ним тихим фоном, кнопок и касаний нет */
  ubrat() { zhiv = false; removeEventListener('resize', poRazmeru); for (const k of ['pointerup', 'pointercancel']) removeEventListener(k, podnyal, true); A.ubrat(); mn.remove(); if (ac) ac.close().catch(() => {}); },
  obnovit(nov) { Object.assign(sost, nov); sost.n = Math.max(0, sost.n | 0); boi.forEach((q, i) => { q.rost = i < sost.n ? 1 : 0; }); svetGryaz = true; vybran = null; oblik(); rasstavit(); podpisatDruzej(); chipy(); podpisi(); if (!zanyat) kamTaba(); },
  // бой похода кончился: победа в новом бою будит сеть вокруг узла
  // dalshe: игрок на итоге выбрал следующий бой — камера вылетает из взятой звезды в сеть, свет доходит, и она сама ныряет в следующую
  vernulsya({ pobeda, nomer, dalshe, vyhod }) {
    if (sost.bez && vBoyu && !pobeda && nomer < sost.n) { const n0 = sost.n, s = Math.min(BZ.shag_s, BZ.gasnet_s / (n0 - nomer)); vBoyu = null; sost.prodolzhit = false; podpisi(); bN.textContent = chis(n0); nota(-7, 0.7, 0.06, 0, 'triangle'); /* серия прервалась: звёзды гаснут по одной до моей клетки, счёт падает вместе с ними */
      const shagG = () => { if (!zhiv) return; if (sost.n > nomer) { const q = boi[--sost.n]; q.rost = 0; q.vsp = 0.7; svetGryaz = true; bN.textContent = chis(sost.n); nota(NOTY[sost.n % NOTY.length], 0.3, 0.05, 0, 'triangle'); setTimeout(shagG, s * 1000); return; } sost.seriya = nomer - 1; podpisi(); kamTaba(); vynyrnut(BZ.vyhod_s); };
      vsp.classList.remove('vrag'); kamTaba(); ehat({ ...cel }, K.vozvrat_s, u => { vsp.style.opacity = (1 - u) ** 3; }, shagG); return; }
    const v = vBoyu; vBoyu = null; if (!v) return; const { c } = v, novaya = pobeda && v.novaya, rost = pobeda && v.rost; vybran = null; sost.prodolzhit = false;
    if (novaya) sost.n = nomer ?? sost.n + 1; if (rost) c.rost = 0; if (pobeda) { c.vsp = 1; zvPobeda(c.strazh); A.volna(c.x, c.y, 2, 0.5, 2); } else if (pobeda === false && !vyhod) nota(-7, 0.7, 0.06, 0, 'triangle'); else zvTab(); /* ушёл из начатого боя: он ждёт, это не поражение */
    podpisi(); if (novaya && tab === 'pohod') bN.textContent = chis(sost.n - 1); /* счёт прибавится, когда искра дойдёт до следующего боя */
    const PB = K.pobeda, prosnis = () => { zovT = 0; setTimeout(() => mn.classList.remove('schetVid'), 900); /* счёт виден, пока прибавляется */ if (novaya) { bN.textContent = schT(); bN.classList.remove('pryg'); void bN.offsetWidth; bN.classList.add('pryg'); nota(24, 0.5, 0.05); } if (sost.n < P.boev && tab === 'pohod') { const q = boi[sost.n]; A.volna(q.x, q.y, 1.1, 0.3, 1.4); nota(q.strazh ? -12 : -5, 0.9, 0.06, 0, 'triangle'); } };
    const sPobedoj = (derzh, dl, potom) => { pobIdet = true; pobBystro = false; zovT = -1; hod = null; cam.x = c.x; cam.y = c.y; cam.s = K.nyrok_do; vsp.classList.remove('vrag'); ehat({ x: c.x, y: c.y, s: PB.derzh_do }, derzh, u => { vsp.style.opacity = (1 - u) ** 2 * 0.9; }, () => { A.volna(c.x, c.y, 1.2, 0.35, 2.2); kamTaba(); mn.classList.add('schetVid'); ehat({ ...cel }, pobBystro ? Math.min(dl, 0.45) : dl, u => { vsp.style.opacity = 0; iskra = sost.n < P.boev && u > PB.iskra_ot ? (u - PB.iskra_ot) / (1 - PB.iskra_ot) : -1; }, () => { iskra = -1; pobIdet = false; prosnis(); potom(); }); }); }; // взятая звезда разгорается вблизи, потом камера уходит, свет идёт по нитям, и просыпается следующий бой
    if (dalshe && pobeda && tab === 'pohod') { const D = ++dalsheRaz > K.dalshe.polnyh ? K.dalshe.korotko : K.dalshe; sPobedoj(D === K.dalshe ? PB.derzh_s : PB.derzh_s * 0.5, D.vylet_s, () => { setTimeout(() => { if (zhiv && vidno && zanyat && !vBoyu) vBoj(D.nyrok_s); }, D.pauza_s * 1000); }); return; } /* кнопки молчат весь полёт: меню занято от вылета до нырка */
    if (novaya && tab === 'pohod') sPobedoj(PB.derzh_s, PB.vylet_s, () => zanyato(false)); else vynyrnut();
  },
  // хозяин увёл игрока в свой экран вместо боя: меню встаёт как было, без возврата с итогом
  sbros() { vBoyu = null; zhdu = false; hod = null; vsp.style.opacity = 0; zanyato(false); vybran = null; kamTaba(); Object.assign(cam, cel); podpisi(); },
  igrat() { gl.click(); },
  zaranee() { for (const g of S.igry_spisok) if (K.igry_kadry.includes(g.k) && !skryt.includes(g.k)) new Image().src = adres(`igry/${g.k}.webp`); }, // кадры окон «Игр»: хозяин зовёт, когда меню стоит
  vzryv(korotko) { tma(!!korotko); }, get rozhdenie() { return rod ? rod.t : null; }, // снова с темноты; секунд от касания, -1 в темноте, null — сеть открыта
  otvetil() { const d = druzya[drug]; if (!zhdu || !d) return; zhdu = false; zanyato(true); podpisi(); nota(24, 0.8, 0.06); A.volna(d.x, d.y, 1.4, 0.3, 1.4); nyrnut(d, () => { na.duel && na.duel(d.kod ?? drug, pole); }); },
  // pobeda: true, false или null — бой не состоялся: счёт и свет не меняются
  vernulsyaVdvoem({ pobeda }) { if (pobeda == null) { zhdu = false; podpisi(); return vynyrnut(); } const d = druzya[drug]; if (d) { d.schet[pobeda ? 0 : 1]++; sost.druzya[drug].schet = [...d.schet]; d.vsp = pobeda ? 0 : 1; } if (pobeda) { zvPobeda(false); A.volna(ya.x, ya.y, 2, 0.5, 2); } else if (d) A.volna(d.x, d.y, 2, 0.5, 2); podpisi(); vynyrnut(); },
};
return M;
}
