// Проба меню «вся сеть»: поход — карта из одной живой вселенной, «Вдвоём» и «Игры» — другие места той же сети.
import { sozdatSet } from './set.js?b=5b2befc';
const $ = s => document.querySelector(s), el = (t, k, h = '') => { const e = document.createElement(t); if (k) e.className = k; e.innerHTML = h; return e; };
const zapros = new URLSearchParams(location.search);
const [K, UZ] = await Promise.all(['menyu.json?b=5b2befc', 'uzly.json?b=5b2befc'].map(f => fetch(f).then(r => r.json())));
const S = K.slova.ru, P = K.put, KM = K.kamera, hyp = Math.hypot;

// ——— дорога похода по узлам картины: растёт от первого боя вверх, каждый десятый — крупный узел-страж
const vse = UZ.uzly.map(([x, y, w]) => ({ x, y: y * 2, w })).filter(q => q.x > 0.07 && q.x < 0.93 && q.y > 0.14 && q.y < 1.86);
const blizh = (q, sp) => sp.reduce((m, o) => Math.min(m, hyp(o.x - q.x, o.y - q.y)), 9);
const boi = [vse.filter(q => q.w > 9).sort((a, b) => hyp(a.x - P.start[0], a.y - P.start[1]) - hyp(b.x - P.start[0], b.y - P.start[1]))[0]];
while (boi.length < P.boev) {
  const i = boi.length, st = i % P.strazh === P.strazh - 1; let l = null, lc = 9;
  for (const krup of [st ? 11 : 0, 0]) { if (l) break; for (const q of vse) { if (boi.includes(q) || q.w < krup) continue; const d = blizh(q, boi); if (d < P.shag) continue; const c = d + P.vverh * (q.y - boi[0].y) + 0.07 * Math.abs(q.x - 0.5) - P.ves * (st ? 5 : 1) * Math.log(q.w); if (c < lc) { lc = c; l = q; } } }
  boi.push(l);
}
boi.forEach((q, i) => { q.strazh = i % P.strazh === P.strazh - 1; q.rost = 0; q.vsp = 0; });
// друзья живут в той же сети: их клетки стоят у моего первого узла
const ya = boi[0], mesta = []; for (const q of vse.filter(q => !boi.includes(q) && q.w > 6 && q.y < ya.y - 0.04).sort((a, b) => Math.abs(hyp(a.x - ya.x, a.y - ya.y) - 0.17) - Math.abs(hyp(b.x - ya.x, b.y - ya.y) - 0.17))) { if (mesta.length < 2 && blizh(q, mesta) > 0.13 && blizh(q, boi.slice(1)) > 0.045) mesta.push(q); }

// ——— состояние пробы
const KL = 'menyu_proba';
let sost = { n: K.proba.boj, zvuk: true }; try { Object.assign(sost, JSON.parse(localStorage.getItem(KL) || '{}')); } catch (e) { /* закрытое хранилище */ }
if (zapros.has('n')) sost.n = Math.max(0, Math.min(P.boev, +zapros.get('n') || 0));
const sohr = () => { try { localStorage.setItem(KL, JSON.stringify(sost)); } catch (e) { /* то же */ } };
let tab = 'pohod', vybran = null, zanyat = false, svetGryaz = true, T0 = 0;
const druzya = [{ imya: K.proba.drug, seti: true, schet: [...K.proba.schet] }, { imya: 'Димон', seti: false, schet: [3, 4] }]; let drug = 0, pole = 0, zhdu = 0;
druzya.forEach((d, i) => { Object.assign(d, { x: mesta[i].x, y: mesta[i].y, vsp: 0 }); });

// ——— звук: короткие щипки, без музыки
let ac = null; const NOTY = [0, 3, 5, 7, 10, 12, 15, 17];
const nota = (pol, dl = 0.5, gr = 0.07, kogda = 0, tip = 'sine') => { if (!sost.zvuk) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime + kogda, o = ac.createOscillator(), g = ac.createGain(); o.type = tip; o.frequency.value = 196 * 2 ** (pol / 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gr, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dl); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dl + 0.05); } catch (e) { /* без звука */ } };
const zvKas = i => nota(NOTY[i % NOTY.length] + 12, 0.45, 0.06), zvTab = () => nota(19, 0.18, 0.04);
const zvNyrok = () => { for (let i = 0; i < 6; i++) nota(NOTY[i] + 5, 0.5, 0.05, i * 0.13, 'triangle'); };
const zvPobeda = st => { [0, 7, 12, 16, 19].forEach((p, i) => nota(p + 12, 1.4, 0.06, i * 0.07)); if (st) nota(-12, 2, 0.09, 0, 'triangle'); };

// ——— вид
const holst = $('#set'), A = await sozdatSet(holst, K, 'set.webp');
let W = 1, H = 1; const razmer = () => { W = innerWidth; H = innerHeight; A.razmer(W, H, Math.min(devicePixelRatio || 1, 2)); };
razmer(); addEventListener('resize', razmer);
const asp = () => H / W, cam = { x: 0.5, y: 1, s: 1.6 }, cel = { x: 0.5, y: 1, s: 1 };
const vMir = (px, py) => [cam.x + (px / W - 0.5) * cam.s, cam.y + (py / H - 0.5) * cam.s * asp()];
const naEkran = (x, y) => [((x - cam.x) / cam.s + 0.5) * W, ((y - cam.y) / (cam.s * asp()) + 0.5) * H];
const navesti = (x, y, s, f = KM.fokus) => { cel.x = x; cel.y = y + (0.5 - f) * s * asp(); cel.s = s; };
const domKam = () => {
  if (sost.n >= P.boev) return navesti(0.5, 0.98, KM.vsya, 0.46);
  const c = boi[sost.n], pr = boi.slice(Math.max(0, sost.n - 4), sost.n); let x = c.x, y = c.y;
  if (pr.length) { const mx = pr.reduce((a, q) => a + q.x, 0) / pr.length, my = pr.reduce((a, q) => a + q.y, 0) / pr.length; x = x * 0.8 + mx * 0.2; y = y * 0.8 + my * 0.2; }
  navesti(x, y, KM.dom);
};
const kamTaba = () => { if (tab === 'pohod') domKam(); else if (tab === 'vdvoem') { const d = druzya[drug]; navesti((ya.x + d.x) / 2, (ya.y + d.y) / 2, 0.4, 0.4); } else navesti(0.5, 1, KM.vsya, 0.5); };

const U = K.uzel;
const ves = q => 0.8 + Math.min(1, q.w / 45) * 0.6;
const sobratTochki = () => {
  const t = [], pohod = tab === 'pohod';
  boi.forEach((q, i) => { const k = (q.strazh ? U.strazh : 1) * ves(q), v = Math.max(q.vsp, i === vybran ? 0.45 + 0.15 * Math.sin(T0 * 5) : 0); if (i < sost.n) t.push([q.x, q.y, U.moj * k, 0.4 + 0.6 * q.rost + v * 0.8, 1, +q.strazh, v]); else if (i === sost.n && pohod) t.push([q.x, q.y, U.zovet * k, 1, 2, +q.strazh, 0]); else t.push([q.x, q.y, U.spit * k, 1, 0, +q.strazh, 0]); });
  druzya.forEach((d, i) => t.push([d.x, d.y, U.zovet * (i === drug && !pohod ? 1 : 0.7), 1, 3, d.seti ? 1 : 0, d.vsp]));
  if (!pohod && sost.n === 0) t.push([ya.x, ya.y, U.zovet * 0.8, 1, 1, 0, 0]);
  A.tochki(t); A.zov = pohod && sost.n < P.boev ? [boi[sost.n].x, boi[sost.n].y, 1] : tab === 'vdvoem' && zhdu ? [druzya[drug].x, druzya[drug].y, 1] : [0, 0, 0];
};
const sobratSvet = () => { const p = []; boi.forEach((q, i) => { if (i < sost.n) p.push([q.x, q.y, K.svet.r * (q.strazh ? 1.25 : 1) * q.rost, 0, 1]); }); druzya.forEach(d => p.push([d.x, d.y, 0.1, 1, d.seti ? 1 : 0.4])); if (sost.n === 0) p.push([ya.x, ya.y, 0.07, 0, 0.7]); A.svet(p); svetGryaz = false; };
boi.forEach((q, i) => { q.rost = i < sost.n ? 1 : 0; }); A.dom = [boi[0].x, boi[0].y];

const vsp = $('#vspyshka');
let hod = null; // { t, dl, ot, k, f, konec }: камера едет сама
const ehat = (k, dl, f, konec) => { hod = { t: 0, dl, ot: { ...cam }, k, f, konec }; };
// ——— слова и кнопки
const bN = $('#n'), gl = $('#igrat');
const podpisi = () => {
  bN.textContent = sost.n; $('#iz').textContent = S.iz;
  const [b, i] = gl.children; document.body.classList.toggle('nol', sost.n === 0);
  if (vybran != null) { b.textContent = S.pereigrat; i.textContent = `${S.boj} ${vybran + 1}`; }
  else if (sost.n >= P.boev) { b.textContent = S.sluchajnyj; i.textContent = S.vse; }
  else { b.textContent = S.igrat; const q = boi[sost.n], ds = P.strazh - 1 - sost.n % P.strazh; i.textContent = sost.n === P.boev - 1 ? S.serdce : q.strazh ? `${S.boj} ${sost.n + 1} · ${S.strazh}` : `${S.boj} ${sost.n + 1} · ${S.do_strazha} ${ds}`; }
  const d = druzya[drug], [vb, vi] = $('#vyzvat').children;
  $('#zag_v').innerHTML = `${S.vdvoem}<div class="sch2"><i>${S.ty}</i><b>${d.schet[0]} : ${d.schet[1]}</b><i>${d.imya}</i></div>`;
  vb.textContent = zhdu ? S.zhdem : d.seti ? S.vyzvat : S.ssylkoj; vi.textContent = zhdu ? S.otmena : d.seti ? S.polya[pole] : '';
  $('#vyzvat').classList.toggle('zhdu', !!zhdu);
};
$('#nachalo').textContent = S.nachalo; const imena = druzya.map(d => { const e = el('div', 'imya', d.imya); document.body.insertBefore(e, $('#vspyshka')); return e; });
const vybratDruga = i => { if (zhdu || zanyat) return; drug = i; druzya[i].vsp = 0.8; chipy(); podpisi(); kamTaba(); zvKas(i + 2); A.volna(druzya[i].x, druzya[i].y, 0.9); };
$('#zag_i').textContent = S.igry;
document.querySelectorAll('.taby button').forEach(b => { b.lastElementChild.textContent = S[b.dataset.t]; b.onclick = () => smenitTab(b.dataset.t); });
const smenitTab = t => { if (zanyat || t === tab) return; otmenaZova(); tab = t; vybran = null; document.body.dataset.tab = t; document.querySelectorAll('.taby button').forEach(b => b.setAttribute('aria-current', b.dataset.t === t)); kamTaba(); podpisi(); zvTab(); const [x, y] = vMir(W / 2, H * 0.4); A.volna(x, y, 0.5); };
const chipy = () => {
  const r = $('#druzya'); r.innerHTML = '';
  druzya.forEach((d, i) => { const c = el('button', 'chip', `${d.seti ? '<u></u>' : ''}${d.imya}<small>${d.seti ? S.v_seti : S.byl}</small>`); c.setAttribute('aria-pressed', i === drug); c.onclick = () => vybratDruga(i); r.append(c); });
  const p = el('button', 'chip', `+ ${S.pozvat}`); p.onclick = () => { zvKas(5); if (navigator.share) navigator.share({ url: location.href }).catch(() => {}); }; r.append(p);
  const r2 = $('#polya'); r2.innerHTML = ''; S.polya.forEach((n, i) => { const c = el('button', 'chip pole', n); c.setAttribute('aria-pressed', i === pole); c.onclick = () => { pole = i; chipy(); podpisi(); zvKas(i); }; r2.append(c); });
};
// окна игр: куски той же сети, каждый в своём свете
const TONA = [['#ff7f5e', '#fff1c4', 0.18, 0.2], ['#2fd0c8', '#eafffb', 0.6, 0.42], ['#ff4d8a', '#ffe9a8', 0.78, 0.7], ['#8f7dff', '#f3ecff', 0.3, 0.86]];
{ const im = new Image(); im.src = 'set.webp'; await im.decode(); const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  S.igry_spisok.forEach((g, i) => { const [ca, cb, u, v] = TONA[i], R = 360, h = document.createElement('canvas'); h.width = h.height = R; const x = h.getContext('2d'); x.drawImage(im, u * im.width - R / 2, v * im.height - R / 2, R, R, 0, 0, R, R); const d = x.getImageData(0, 0, R, R), a = hx(ca), b = hx(cb);
    for (let j = 0; j < d.data.length; j += 4) { const q = Math.min(1, Math.max(0, (d.data[j] / 255 - 0.05) / 0.5)), e = q ** 0.7 * 1.15, m = q * q; for (let k = 0; k < 3; k++) d.data[j + k] = Math.min(255, (a[k] * (1 - m) + b[k] * m) * e + 6); }
    x.putImageData(d, 0, 0); const k = el('button', 'kart', `<b>${g.imya}</b><span>${g.sut}</span>`); k.style.backgroundImage = `url(${h.toDataURL('image/jpeg', 0.85)})`; k.style.backgroundSize = 'cover'; k.onclick = () => { zvNyrok(); const [wx, wy] = vMir(W / 2, H / 2); A.volna(wx, wy, 1.2); }; $('#igry').append(k); }); }
// зов друга: в пробе друг отвечает сам, бой пропущен, счёт растёт
const otmenaZova = () => { if (zhdu) { clearTimeout(zhdu); zhdu = 0; podpisi(); } };
$('#vyzvat').onclick = () => {
  const d = druzya[drug]; if (zanyat) return; if (zhdu) { otmenaZova(); return nota(-5, 0.3, 0.06, 0, 'triangle'); }
  if (!d.seti) { zvKas(5); if (navigator.share) navigator.share({ url: location.href }).catch(() => {}); return; }
  zvNyrok(); A.volna(ya.x, ya.y, 1.4, 0.3, 1.6);
  zhdu = setTimeout(() => { zhdu = 0; zanyat = true; document.body.classList.add('zanyat'); podpisi(); nota(24, 0.8, 0.06); A.volna(d.x, d.y, 1.4, 0.3, 1.4);
    ehat({ x: d.x, y: d.y, s: K.nyrok_do }, K.nyrok_s, u => { vsp.style.opacity = Math.max(0, (u - 0.55) / 0.45) ** 2; }, () => { d.schet[0]++; d.vsp = 1; podpisi(); kamTaba(); zvPobeda(false); A.volna(ya.x, ya.y, 2, 0.5, 2); ehat({ ...cel }, K.vozvrat_s, u => { vsp.style.opacity = (1 - u) ** 3; }, () => { zanyat = false; document.body.classList.remove('zanyat'); }); });
  }, 2400); podpisi();
};
// лист пробы
const list = $('#list'), lv = list.firstElementChild; lv.firstElementChild.textContent = S.nastrojki;
const punkt = (n, pr, f) => { const b = el('button', '', `<span>${n}</span><em>${pr}</em>`); b.onclick = f; lv.append(b); return b; };
const bz = punkt(S.zvuk, '', () => { sost.zvuk = !sost.zvuk; sohr(); bz.lastChild.textContent = sost.zvuk ? '●' : '○'; nota(12); }); bz.lastChild.textContent = sost.zvuk ? '●' : '○';
const postavit = n => { sost.n = n; sohr(); boi.forEach((q, i) => { q.rost = i < n ? 1 : 0; }); svetGryaz = true; vybran = null; list.classList.remove('vid'); if (tab === 'pohod') domKam(); podpisi(); };
punkt(S.s_nachala, '0', () => postavit(0)); punkt(S.seredina, String(K.proba.boj), () => postavit(K.proba.boj)); punkt(S.projden, String(P.boev), () => postavit(P.boev));
$('#shest').onclick = () => { list.classList.add('vid'); zvTab(); }; list.onclick = e => { if (e.target === list) list.classList.remove('vid'); };
$('#nazad').onclick = () => { vybran = null; domKam(); podpisi(); zvTab(); };

// ——— палец на сети: свет под пальцем, волна от касания, карта тянется и щиплется
const pal = new Map(); let sdvig = 0, shchip = 0;
const ogran = () => { cel.s = Math.max(KM.blizko, Math.min(KM.daleko, cel.s)); cel.x = Math.max(0.2, Math.min(0.8, cel.x)); cel.y = Math.max(0.35, Math.min(1.75, cel.y)); };
holst.addEventListener('pointerdown', e => { holst.setPointerCapture(e.pointerId); pal.set(e.pointerId, [e.clientX, e.clientY]); if (pal.size === 1) { sdvig = 0; A.palec = vMir(e.clientX, e.clientY); } else { A.palec = null; const [a, b] = [...pal.values()]; shchip = hyp(a[0] - b[0], a[1] - b[1]); sdvig = 99; } });
holst.addEventListener('pointermove', e => {
  const p = pal.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pal.set(e.pointerId, [e.clientX, e.clientY]);
  if (zanyat) return;
  if (pal.size === 1) { sdvig += hyp(dx, dy); A.palec = vMir(e.clientX, e.clientY); if (sdvig > 8 && tab === 'pohod') { cel.x = cam.x -= dx / W * cam.s; cel.y = cam.y -= dy / W * cam.s; cel.s = cam.s; ogran(); cam.x = cel.x; cam.y = cel.y; } }
  else if (pal.size === 2 && tab === 'pohod') { const [a, b] = [...pal.values()], d = hyp(a[0] - b[0], a[1] - b[1]); if (shchip > 0) { cel.s = cam.s * shchip / d; ogran(); cam.s = cel.s; } shchip = d; }
});
const otpustil = e => {
  const p = pal.get(e.pointerId); pal.delete(e.pointerId); A.palec = null; if (!p || zanyat || sdvig > 8) return;
  const [x, y] = vMir(p[0], p[1]); A.volna(x, y, 1);
  if (tab === 'vdvoem') { const i = druzya.findIndex(d => hyp(d.x - x, d.y - y) < U.kasanie); if (i >= 0 && i !== drug) return vybratDruga(i); }
  if (tab !== 'pohod') return zvKas(Math.floor(x * 40));
  let l = -1, ld = U.kasanie * Math.max(1, cam.s / KM.dom); boi.forEach((q, i) => { const d = hyp(q.x - x, q.y - y); if (d < ld) { ld = d; l = i; } });
  if (l < 0) { vybran = null; zvKas(Math.floor(y * 30)); }
  else if (l < sost.n) { vybran = l; navesti(boi[l].x, boi[l].y, Math.min(cam.s, KM.dom)); boi[l].vsp = 0.6; zvKas(l); }
  else if (l === sost.n) { vybran = null; domKam(); zvKas(l); }
  else { vybran = null; const c = boi[sost.n]; A.volna(c.x, c.y, 1.4, 0.25, 1.2); domKam(); nota(-5, 0.3, 0.07, 0, 'triangle'); } // спящий узел: зовёт тот, что на очереди
  podpisi();
};
holst.addEventListener('pointerup', otpustil); holst.addEventListener('pointercancel', e => { pal.delete(e.pointerId); A.palec = null; });

// ——— вход в бой и возврат с победой. В пробе самого боя нет: сразу возврат
const plav = u => u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;

gl.onclick = () => {
  if (zanyat) return; zanyat = true; document.body.classList.add('zanyat');
  const povtor = vybran != null, vsyo = sost.n >= P.boev, i = povtor ? vybran : vsyo ? Math.floor(Math.random() * P.boev) : sost.n, c = boi[i];
  zvNyrok(); if (!povtor && !vsyo && i > 0) { const o = boi.slice(0, i).sort((a, b) => hyp(a.x - c.x, a.y - c.y) - hyp(b.x - c.x, b.y - c.y))[0]; A.volna(o.x, o.y, 1.6, 0.2, 1.2); }
  ehat({ x: c.x, y: c.y, s: K.nyrok_do }, K.nyrok_s, u => { vsp.style.opacity = Math.max(0, (u - 0.55) / 0.45) ** 2; }, () => {
    const novaya = !povtor && !vsyo; if (novaya) { sost.n++; sohr(); c.rost = 0; }
    vybran = null; c.vsp = 1; domKam(); const k = { ...cel }; podpisi(); if (novaya) { bN.classList.remove('pryg'); void bN.offsetWidth; bN.classList.add('pryg'); }
    zvPobeda(c.strazh); A.volna(c.x, c.y, 2, 0.5, 2);
    ehat(k, K.vozvrat_s, u => { vsp.style.opacity = (1 - u) ** 3; }, () => { zanyat = false; document.body.classList.remove('zanyat'); });
  });
};

// ——— кадр
let tp = performance.now();
const kadr = tn => {
  requestAnimationFrame(kadr); const dt = Math.min(0.05, (tn - tp) / 1000); tp = tn; T0 += dt;
  if (hod) { hod.t += dt; const u = Math.min(1, hod.t / hod.dl), e = plav(u); cam.x = hod.ot.x + (hod.k.x - hod.ot.x) * e; cam.y = hod.ot.y + (hod.k.y - hod.ot.y) * e; cam.s = hod.ot.s * (hod.k.s / hod.ot.s) ** e; hod.f(u); if (u >= 1) { const h = hod; hod = null; Object.assign(cel, h.k); h.konec(); } }
  else { const a = 1 - Math.exp(-dt * KM.myagko); cam.x += (cel.x - cam.x) * a; cam.y += (cel.y - cam.y) * a; cam.s *= (cel.s / cam.s) ** a; }
  boi.forEach((q, i) => { if (i < sost.n && q.rost < 1) { q.rost = Math.min(1, q.rost + dt / K.svet.rost_s); svetGryaz = true; } if (q.vsp > 0) q.vsp = Math.max(0, q.vsp - dt * 0.9); }); druzya.forEach(d => { d.vsp = Math.max(0, d.vsp - dt * 0.9); });
  if (svetGryaz) sobratSvet(); sobratTochki();
  const gas = tab === 'igry' ? 0.62 : 0; A.gas += (gas - A.gas) * (1 - Math.exp(-dt * 4));
  A.ris(cam, T0, dt);
  if (tab === 'vdvoem') druzya.forEach((q, i) => { const [x, y] = naEkran(q.x, q.y); imena[i].style.transform = `translate(${x + 22}px,${y - 30}px)`; imena[i].style.opacity = i === drug ? 1 : 0.55; });
  if (tab === 'pohod' && sost.n < P.boev) { const [x, y] = naEkran(boi[sost.n].x, boi[sost.n].y); $('#nazad').classList.toggle('vid', !zanyat && (x < -20 || x > W + 20 || y < 60 || y > H - 200 || cam.s > KM.dom * 1.5)); }
};
chipy(); podpisi(); kamTaba(); document.querySelector('.taby button').setAttribute('aria-current', true);
window.__menyu = { sost, boi, cam, cel, druzya, smenitTab };
document.body.classList.add('gotovo'); requestAnimationFrame(kadr);
;(globalThis.__sb || (globalThis.__sb = {}))['5b2befc'] = 1;
