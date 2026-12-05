// «Башни»: экран и палец. Вид «неон» целиком кодом на Three.js: тёмное поле, светящиеся башни, потоки искр.
// Правила — sim.js, числа — neon.json. Прежний вид «вязаный стол» — версии 1 и 2 (VERSIONS.md).
import * as THREE from '../zaplyv/three.module.min.js';
const Q = new URLSearchParams(location.search), VER = new URL(import.meta.url).searchParams.get('v') || '';
const { novayaPartiya, shag, poslat, botHod, sila, vesVoina, rng } = await import('./sim.js?v=' + VER);
const { snimok, vernut } = await import('./sohran.js?v=' + VER);
const { kasanie, polya, zhurnalTekst } = await import('./zhurnal.js?v=' + VER);
const { tx: tekstPo } = await import('./teksty.js?v=' + VER), TX = (k, v) => tekstPo(D.tekst, k, v); // строки поля и итога — neon.json → tekst
const { oknoIgroka } = await import('./igrok.js?v=' + VER);
const { sozdatKopiyu } = await import('./kopiya.js?v=' + VER);
const { sozdatMuzyku } = await import('./muzyka.js?v=' + VER);
const { sozdatSet } = await import('./set.js?v=' + VER);
const { sozdatFon } = await import('./fon.js?v=' + VER);
const { gromkost } = await import('./zvuki.js?v=' + VER);
const { kartaSvg } = await import('./karta.js?v=' + VER);
const KV = await import('./karta2.js?v=' + VER); // большая карта с развилками (галочка velk)
const { itogKnopki, itogStroki, schet, luchshe, naKarte } = await import('./itog.js?v=' + VER);
const D = await (await fetch('neon.json?v=' + VER)).json();
{ const iv = +((document.querySelector('meta[name="neon-versiya"]') || {}).content || 0), kl = 'neon_obnov_' + D.versiya; // страница из кэша (Safari держит её до 10 мин, ярлык «Домой» дольше) старше игры — берём свежую один раз (Роман 05.12: «старая ссылка подгружает старую игру»)
  if (iv < D.versiya && !Q.get('bot') && !sessionStorage.getItem(kl)) { sessionStorage.setItem(kl, '1'); try { await fetch(location.pathname, { cache: 'reload' }); } catch (_) {} location.reload(); await new Promise(() => {}); } }
if (D.soperniki.bez_imen) D.soperniki.spisok.forEach((x, i) => { if (i < D.soperniki.spisok.length - 1) { x.imya = 'Узел ' + (i + 1); x.bezImeni = true; } }); // без имён-характеров (Роман 03.12 отверг смешные имена), имя есть только у Сердца
const $ = id => document.getElementById(id);
const OT = (await import('./otlov.js?v=' + VER)).sozdatOtlov(D.otlov, D.versiya, D.tekst); window.__otlov = OT; // чёрный ящик: события и ошибки для «Сообщить об ошибке»
const muz = sozdatMuzyku(D.muz);
const { shlyapa, razgon } = await import('./zakony.js?v=' + VER);
const ON = (await import('./onlajn.js?v=' + VER)).sozdat({ D, $, shag, poslat, novaya: p => novaya(p), menu: v => menu(v), vShtorke: h => vShtorke(h), S: () => S, P: () => P, OT, otchet: b => otchet(b), obnovit: () => obnovit(), vPx: (x, y) => vPx(x, y) }); // игра с другом по сети
// «Натяжение»: подстройка соперника под игрока (natyag.js, числа natyag.json). Галочка natyag; сила хранится в телефоне.
let NT = null, NJ = null, nt = null, ntSost = null, ntByl = null; const ntSila = x => Math.round(x * 100); // сила соперника для глаз: 0 — новичок, 100 — высший уровень первой версии
 try { NT = await import('./natyag.js?v=' + VER); NJ = await (await fetch('natyag.json?v=' + VER)).json(); } catch (_) { NT = null; D.opyty = D.opyty.filter(o => o.k !== 'natyag' && o.k !== 'natyag_umno'); } // модуля нет — галочки тоже нет
// «Мерка» (merka.js, merka.json): мера навыка и кривая блока, бот не быстрее игрока. Блоки по 5 уровней (blok.js), состояние neon_blok.
let MK = null, MJ = null, NJm = null, mk = null, mkSost = null, blk = null, blokChto = ''; const BL = await import('./blok.js?v=' + VER);
const UR = await import('./urovni.js?v=' + VER); let UJ = null; try { UJ = await (await fetch('urovni.json?v=' + VER)).json(); } catch (_) { UJ = null; } // авторские поля уровней блока (design/neon_urovni.md): у каждого уровня своё постоянное поле, цель и законы
 try { MK = await import('./merka.js?v=' + VER); MJ = await (await fetch('merka.json?v=' + VER)).json(); NJm = NJ && { ...NJ, v_partii: { ...NJ.v_partii, sobran_k: 1 } }; } catch (_) { MK = null; } if (!MK || !NT) D.opyty = D.opyty.filter(o => o.k !== 'merka'); // без ускорения «собран»: ведёшь — соперник не наказывает
let stolTxt = null, zakon = null, partT = 0, uskor = 1, golosT = -99; // закон стола этой партии, её настоящее время, разгон
const { vybrat, galki, primenit, svodka, slava, pismo, nabor, postavitNabor } = await import('./opyty.js?v=' + VER);
const { celPolya, zvezdyCeli } = await import('./cel.js?v=' + VER); // «Успей» по числу планет на поле, звёзды «Продержись»
const { celUzla, zvezdy: zvezdyZa, zvStroka, sektor, rostSektora, chervoUzla, urokUzla, sektorDalshe, uchest, sopernik, zvanie, posle, nastroit, boss, stol, hozyain, vyzov } = await import('./lestnica.js?v=' + VER);
let lest = null, sop = null, lestChto = '', lestRek = 1, predst = 0, replT = -99; // лестница соперников
let P = D, vkl = {}, zapis = null, konecKogda = 0, pauza = false; // P — числа этой партии (с выключенными опытами)
const hran = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (_) { return null; } };
const KP = sozdatKopiyu({ D, Q }); // прогресс не пропадает: ссылка-перенос ?kopiya=<код> на пустом телефоне возвращает узлы до первого чтения
if (Q.get('kopiya') && KP.pusto()) { await new Promise(r => KP.zabrat(Q.get('kopiya'), r)); history.replaceState(null, '', location.pathname); }
lest = hran('neon_lestnica') || { stupen: 1, podryad: 0, shchit: false, rekord: 1 };
{ const GR = ['vsel', 'put', 'zakon', 'chisla', 'nov'], gr = o => GR.indexOf(o.gruppa || (o.zakon ? 'zakon' : 'nov')); D.opyty = D.opyty.map((o, i) => [o, i]).sort((a, b) => gr(a[0]) - gr(b[0]) || a[1] - b[1]).map(q => q[0]); } // в настройках связанные галочки стоят группами
const ruchnye = hran('neon_opyty') || {}, golosa = hran('neon_golosa') || {}, videl = hran('neon_slava') || {}; if (+(hran('neon_chistka') || 0) < D.chistka) { for (const k in golosa) if (golosa[k] < 0 && ruchnye[k] === 'vkl') ruchnye[k] = 'vykl'; hran('neon_opyty', ruchnye); hran('neon_chistka', D.chistka); } // чистка по голосам: 👎 — выключено
if (Q.get('opyty')) for (const o of D.opyty) ruchnye[o.k] = Q.get('opyty') === 'vse' ? 'vkl' : 'vykl';
const CV = [0x8f8ab8, 0x19e3ff, 0xff3d7f], ZOLOTO = 0xffd24a, BELYJ = 0xffffff; // ничьи, игрок, соперник

// ---------- сцена
const renderer = new THREE.WebGLRenderer({ canvas: $('pole'), antialias: true, alpha: false });
renderer.setClearColor(0x070818);
const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100); cam.position.z = 10;
const holst = (w, h, ris) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ris(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const kvadrat = new THREE.PlaneGeometry(1, 1);
const list = (map, poryadok, svet = true, dop = {}) => { const m = new THREE.Mesh(kvadrat, new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false, blending: svet ? THREE.AdditiveBlending : THREE.NormalBlending, ...dop })); m.renderOrder = poryadok; scene.add(m); return m; };
const krug = (g, w, r0, r1, stops) => { const r = g.createRadialGradient(w / 2, w / 2, r0, w / 2, w / 2, r1); stops.forEach(([p, c]) => r.addColorStop(p, c)); g.fillStyle = r; g.fillRect(0, 0, w, w); };

const Tsvet = holst(128, 128, (g, w) => krug(g, w, 0, w / 2, [[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,0.55)'], [0.6, 'rgba(255,255,255,0.12)'], [1, 'rgba(255,255,255,0)']]));
const Tiskra = holst(64, 64, (g, w) => krug(g, w, 0, w / 2, [[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,255,255,0.9)'], [0.55, 'rgba(255,255,255,0.25)'], [1, 'rgba(255,255,255,0)']]));
const Tdisk = holst(256, 256, (g, w) => krug(g, w, 0, w / 2 - 6, [[0, 'rgba(255,255,255,0.55)'], [0.8, 'rgba(255,255,255,0.9)'], [0.97, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]));
const Tsoma = [0, 1, 2].map(k => holst(256, 256, (g, w) => { // живой узел (галочка neyron): неровный сгусток, тёмная середина под цифрой, светящаяся оболочка без жёсткого края
  const c = w / 2, R = w / 2 - 14, f = t => R * (1 + 0.035 * Math.sin(3 * t + k * 2.1) + 0.02 * Math.sin(5 * t + k * 1.3)); g.beginPath(); for (let i = 0; i <= 240; i++) { const t = i / 240 * 6.2832; g[i ? 'lineTo' : 'moveTo'](c + Math.cos(t) * f(t), c + Math.sin(t) * f(t)); }
  const q = g.createRadialGradient(c, c, 0, c, c, R * 1.08); q.addColorStop(0, 'rgba(125,125,125,0.96)'); q.addColorStop(0.3, 'rgba(85,85,85,0.96)'); q.addColorStop(0.6, 'rgba(90,90,90,0.96)'); q.addColorStop(0.83, 'rgba(215,215,215,1)'); q.addColorStop(0.94, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0.6)');
  g.shadowColor = '#fff'; g.shadowBlur = 12; g.fillStyle = q; g.fill(); }));
const Tkolco = holst(256, 256, (g, w) => { g.shadowColor = '#fff'; g.shadowBlur = 14; g.lineWidth = 9; g.strokeStyle = '#fff'; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 22, 0, 7); g.stroke(); g.stroke(); });
const Tnit = holst(8, 32, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.5, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
// нить-отрезок (отряды в пути, показ жеста, палец): концы тают, поперёк яркая середина и быстрый спад (vid_nit.profil), без плоской полосы; у сети поля своя нить Tnit
const TnitK = !D.vid_nit ? Tnit : holst(64, 32, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); for (const [o, a] of D.vid_nit.profil) r.addColorStop(o, `rgba(255,255,255,${a})`); g.fillStyle = r; g.fillRect(0, 0, w, h);
  const k = D.vid_nit.konec, q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(k, 'rgba(0,0,0,1)'); q.addColorStop(1 - k, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = q; g.fillRect(0, 0, w, h); });
// луч Пушки и выстрел: яркая середина и быстрое затухание к краям, концы тают — тонкий луч, а не плоская полоса (у нити отрядов спад плавный)
const Tluch = holst(64, 32, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); for (const [o, a] of [[0, 0], [0.3, 0.03], [0.42, 0.25], [0.5, 1], [0.58, 0.25], [0.7, 0.03], [1, 0]]) r.addColorStop(o, `rgba(255,255,255,${a})`); g.fillStyle = r; g.fillRect(0, 0, w, h);
  const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.2, 'rgba(0,0,0,1)'); q.addColorStop(0.8, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = q; g.fillRect(0, 0, w, h); });
const Tfon = holst(64, 256, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#22092e'); r.addColorStop(0.45, '#0a0a20'); r.addColorStop(0.55, '#0a0a20'); r.addColorStop(1, '#04202e'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
// значки построек: белым, красит материал
const znak = ris => holst(128, 128, (g, w) => { g.translate(w / 2, w / 2); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 11; g.lineCap = g.lineJoin = 'round'; ris(g); });
const Tznak = {
  hq: znak(g => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 20 : 46; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }),
  korzina: znak(g => { g.beginPath(); g.moveTo(-34, 0); g.lineTo(34, 0); g.moveTo(0, -34); g.lineTo(0, 34); g.stroke(); }),
  korobok: znak(g => { g.beginPath(); g.moveTo(-30, -30); g.lineTo(0, 0); g.lineTo(-30, 30); g.moveTo(6, -30); g.lineTo(36, 0); g.lineTo(6, 30); g.stroke(); }),
  katushka: znak(g => { g.beginPath(); g.arc(0, 0, 30, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); }),
  chervo: znak(g => { g.lineWidth = 8; for (let k = 0; k < 3; k++) { g.beginPath(); for (let i = 0; i <= 14; i++) { const a = k * 2.094 + i * 0.17, r = 14 + i * 3.1; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); } })
};

const fon = list(Tfon, 0, false, { transparent: false });
const zarevo = [null, list(Tsvet, 1), list(Tsvet, 1)]; zarevo[1].material.color.setHex(CV[1]); zarevo[2].material.color.setHex(CV[2]);
const vspyshka = list(Tnit, 20); vspyshka.material.map = null; vspyshka.material.needsUpdate = true; vspyshka.material.opacity = 0;
const zvezdy = []; for (let i = 0; i < 46; i++) { const m = list(Tiskra, 1); m.userData = { x: (Math.random() * 2 - 1) * 6, y: (Math.random() * 2 - 1) * 10, s: 0.05 + Math.random() * 0.1, f: Math.random() * 7, v: 0.05 + Math.random() * 0.12 }; m.material.color.setHex(0x9aa8ff); zvezdy.push(m); }

let W = 1, H = 1, U = 40, CY = 0, tryaska = 0, tx = 0, ty = 0, udarSshibki = 0;
function razmer() {
  W = window.innerWidth; H = window.innerHeight; U = Math.min(W / D.pole.shir, (H - 30) / D.pole.vys); CY = 15 / U;
  renderer.setPixelRatio(Math.min(D.risovanie.chetkost_max, window.devicePixelRatio || 1)); renderer.setSize(W, H, false); // ×3 iPhone рисовал в 2,25 раза больше точек со сглаживанием — Роман 05.12 «начало опять подрагивать». ×2 на глаз не отличить
  const hw = W / 2 / U, hh = H / 2 / U; cam.left = -hw; cam.right = hw; cam.top = hh; cam.bottom = -hh; cam.updateProjectionMatrix();
  fon.scale.set(hw * 2.2, hh * 2.2, 1); vspyshka.scale.set(hw * 2.4, hh * 2.4, 1);
}
window.addEventListener('resize', () => { razmer(); if (typeof mestaSvity === 'function' && typeof svita !== 'undefined') mestaSvity(); }); razmer();
const vPx = (x, y) => [W / 2 + (x - tx) * U, H / 2 - (y - CY - ty) * U];
const vMir = (px, py) => [(px - W / 2) / U, -(py - H / 2) / U + CY];

// ---------- звук (синтез, без файлов)
let AC = null, posl = {};
function zvuk(imya, f0, f1, dl, gr = 0.15, vid = 'sine', pauza = 0) {
  if (!AC) return; const t = AC.currentTime; if (posl[imya] && t - posl[imya] < pauza) return; posl[imya] = t; gr *= gromkost(P.zvuk8, imya); if (gr <= 0) return; // звуковой язык: громкость по важности; со звуковым языком звук начинается мягко, без щелчка
  const o = AC.createOscillator(), g = AC.createGain(); o.type = vid; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dl);
  if (P.zvuk8) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gr, t + P.zvuk8.ataka_s); } else g.gain.setValueAtTime(gr, t); g.gain.exponentialRampToValueAtTime(0.001, t + dl); o.connect(g).connect(muz.suho || AC.destination); o.start(t); o.stop(t + dl + 0.02);
}
// записанные звуки вместо синтеза: neon.json → zapis {событие: номер варианта со страницы zvuki/, 0 — тишина}; нет события — синтез как был
const zapisBuf = {};
function zvukZap(k, gr = 0.6) {
  const n = P.zapis && P.zapis[k]; if (n == null || typeof n !== 'number') return false; if (!n || !AC) return true;
  const f = `zvuki/${k}_${n}.mp3`, b = zapisBuf[f];
  if (b && b !== 1) { const s = AC.createBufferSource(), g = AC.createGain(); g.gain.value = gr * Math.max(0, gromkost(P.zvuk8, k)); s.buffer = b; s.connect(g).connect(muz.suho || AC.destination); s.start(); zvukZap.igralo = (zvukZap.igralo || 0) + 1; }
  else if (!b) zapisGruzi(f);
  return true;
}
function zapisGruzi(f) { zapisBuf[f] = 1; fetch(f).then(r => r.arrayBuffer()).then(a => new Promise((ok, ne) => AC.decodeAudioData(a, ok, ne))).then(x => { zapisBuf[f] = x; }).catch(() => { delete zapisBuf[f]; }); }
const zapisZaranee = () => { if (AC && P.zapis) for (const k in P.zapis) if (typeof P.zapis[k] === 'number' && P.zapis[k] && !zapisBuf[`zvuki/${k}_${P.zapis[k]}.mp3`]) zapisGruzi(`zvuki/${k}_${P.zapis[k]}.mp3`); };
const melodiya = (noty, shag = 0.11, vid = 'triangle') => noty.forEach((n, i) => setTimeout(() => zvuk('m' + i + n, n, n * 1.01, 0.22, 0.2, vid), i * shag * 1000));

// ---------- партия
let luchiM = [], S, vid = [], voinVid = new Map(), zapas = [], nitki = [], kolca = [], luchi = [], iskry = [], iskryZapas = [];
let seriya = +(localStorage.getItem('neon_seriya') || 0), semya = +(Q.get('seed') || 0) || (Date.now() % 1e9), konecT = -1, podskazkaT = 0;
const metki = $('metki'), palec = list(D.vid_nit ? Tsvet : Tkolco, 12); palec.visible = false; // показ жеста: светящаяся капля, а не кольцо-указка
const radius = d => ((d.tip === 'hq' ? 0.98 : 0.74) + Math.min(60, d.n) * 0.0045) * (P.popkorn && d.tip !== 'hq' ? P.popkorn.razmer : 1);

const pautina = sozdatSet(THREE, scene, Tnit, D.set); // живая сеть поля: нити между узлами
const pautFon = sozdatFon(THREE, scene, D.pautina); // фон — космическая паутина (галочка pautina)
const rostki = []; // отростки: светящаяся нить от сшибки к только что рождённой планете
function vidDoma(d) { const v = { oreol: list(Tsvet, 3), zona: list(Tkolco, 2), disk: list(Tdisk, 4, false), obod: list(Tkolco, 5), znak: list(Tznak[d.tip], 6), kolco: list(Tkolco, 7), metka: document.createElement('div'), takt: list(Tkolco, 5), luch: list(Tluch, 3), tolchok: 0.5, chislo: -1, vlad: -1, nota0: vid.length, zvonT: 0 };
  v.kolco.material.opacity = 0; metki.appendChild(v.metka); vid.push(v); return v; }
const karkas = v => v.velk ? { ...v, put: true, karta: true, lestnica: true, sektora: true } : v; // большая карта стоит на походе, ступенях и секторах: снятая галочка давала чёрный экран или дом без карты (проверка по блокам 05.12)
let partiya = null, tren = false, vdvoem = false; // vdvoem — партия с другом: дома вернуть поход; partiya — расклад, соперник и закон этой партии, чтобы её повторить; tren — повтор: лестница и серия не меняются
function novaya(pov = null) {
  for (const v of vid) { scene.remove(v.oreol, v.disk, v.obod, v.znak, v.kolco, v.zona, v.takt, v.luch); v.metka.remove(); }
  for (const m of voinVid.values()) { m.visible = false; zapas.push(m); } voinVid.clear();
  const nomer = +(hran('neon_partij') || 0); hran('neon_partij', nomer + 1); const dk = pov ? pov.uzel || 0 : dikTut(), blk0 = blokBudet(pov, dk), svoj = pov ? pov.stol : dk ? KV.dikZakon(D.sektora, dk) : !Q.get('zakon') && stol(D, galki(D.opyty, ruchnye), golosa, sopernik(D.lestnica, D.soperniki.spisok, blk0 ? BL.stupen(blk0) : lest.stupen), uchZ()), zk = pov ? pov.zakon : svoj || Q.get('zakon') || (blk0 ? null : shlyapa(D.opyty, galki(D.opyty, ruchnye), golosa, nomer, D.zakony, Math.random)); zakon = D.opyty.find(o => o.zakon && o.k === zk) || null; partT = 0; uskor = 1;
  document.body.classList.toggle('ui2', !!galki(D.opyty, ruchnye).ui2); vdvoem = !!(pov && pov.onlajn); vkl = pov && pov.onlajn || karkas(vybrat(D.opyty, ruchnye, zakon && zakon.k)); P = primenit(D, vkl); muz.sost.tiho = !vkl.pesnya; zapis = null;
  blk = null; if ((!pov || pov.sohrS && !pov.onlajn && !pov.vyzov && !pov.pere) && !dk && vkl.blok5 && P.lestnica && P.sektora && P.put) { const b = hran('neon_blok') || BL.izStupeni(lest.stupen); if (!BL.konec(b)) { blk = b; const st = BL.stupen(b); if (lest.stupen !== st) { lest = { ...lest, stupen: st, rekord: Math.max(lest.rekord || 1, st) }; hran('neon_lestnica', lest); } } } // блок: узел карты задаёт уровень блока
  sop = null; let ur = pov ? pov.ur : seriya; if (P.lestnica) { sop = sopernik(P.lestnica, D.soperniki.spisok, pov && pov.stupen || lest.stupen); sop.boss = blk ? !!blk.boss : boss(P, sop.st, NS); ur = nastroit(P, sop); sop.sek = P.sektora && (sektor(P.sektora, sop.st) || P.uchitsya && sektorDalshe(P.sektora, sop.st, uchZ())) || null; rostSektora(P, sop.sek); chervoUzla(P, sop.st); if (!dk && !(blk && (blk.boss || blk.uroven > 0))) urokUzla(P, sop.st); } stolTxt = null; if (svoj && sop && zakon && !P.urok) stolTxt = hozyain(P, zakon.k); // на узле-уроке закон без перекоса: в первый раз он работает и на тебя
  delete P.cel; if (sop && !(blk && (blk.boss || blk.uroven < BL.UROVNEJ - 1))) celUzla(P, P.sektora, sop.st); // цель «Успей» только на своих узлах похода
  partiya = { semya: pov ? pov.semya : blk && !Q.get('seed') ? BL.semya(blk) : semya++, stupen: sop ? sop.st : 0, zakon: zakon ? zakon.k : '', stol: stolTxt != null ? zakon.k : '', ur: sop ? 0 : ur, vyzov: pov && pov.vyzov || 0, pere: pov && pov.pere || 0, uzel: dk, povtor: pov && pov.povtor || 0 }; tren = !schet(partiya).put; // tren — партия не двигает узел и серию
  mk = null; if (vkl.merka && MK && sop && !tren) { mkSost = mkSost || hran('neon_merka') || MK.novoe(MJ); const u = blk ? (blk.boss ? 'boss' : blk.uroven) : MJ.bez_bloka, b = MK.trudnost(MJ, sop.st, blk && blk.boss ? 'b' : u === 0 ? 'u' : u === BL.UROVNEJ - 1 ? 'c' : 'p'), x = MK.natyag(MJ, mkSost.th, u, b, blk ? blk.proigr : 0); mk = { x, b, r: MK.rychagi(MJ, NJ, x, mkSost.temp) }; P.sop.start += mk.r.zapas; } // запас искр соперника по кривой блока
  if (blk && UJ) UR.vUroven(P, D, UJ, UR.uroven(UJ, blk), blk); // уровень блока: своё поле из urovni.json, его цель и законы
  vid = []; S = pov && pov.sohrS || novayaPartiya(P, partiya.semya, ur); celPolya(P, S); if (!(pov && pov.sohrS)) localStorage.removeItem('neon_sohr'); // новая партия стирает сохранённую
  nt = null; if (mk) { if (P.rezh) P.rezh.vkl = false; nt = NT.nachalo(NJm, S, P, 0, true); nt.b = { dumaet_s: mk.r.dumaet_s, oshibka: mk.r.oshibka }; nt.mk = 1; } else if (vkl.natyag && NT) { ntSost = ntSost || hran('neon_natyag') || NT.novoe(NJ, !!vkl.natyag_umno); if (P.rezh) P.rezh.vkl = false; nt = NT.nachalo(NJ, S, P, ntSost.s, !!vkl.natyag_umno); const p = sop && sop.p || {}; if (p.dumaet_k) nt.b.dumaet_s *= p.dumaet_k; if (p.oshibka != null) nt.b.oshibka = p.oshibka; } // причуды соперника остаются, скорость мысли и ошибки задаёт подстройка
  S.kasaniy = 0; pokazatSop(); konecT = -1; drag = null; vybran.clear();
  rostki.length = 0; for (const d of S.doma) vidDoma(d);
  postavitSvitu(); S.doma.slice().sort((a, b) => a.y - b.y || a.x - b.x).forEach((d, i) => { vid[d.id].nota0 = i; }); // нота башни: чем выше на поле, тем выше звук
  $('konec').classList.remove('on'); $('seriya').textContent = znachok(); document.body.classList.toggle('verhpodp', !!(P.novichku && sop && sop.st <= P.novichku.podpisi_do)); document.body.classList.toggle('lab', !!P.lab); // ⚙ из угла партии уходит в паузу
  $('podskazka').classList.remove('cel2'); $('podskazka').dataset.h = ''; $('podskazka').textContent = S.poslano || seriya && !P.urok ? '' : P.urok ? P.urok.slovo : TX('pole.podsk_start'); $('podskazka').style.opacity = 1; delete $('podskazka').dataset.zov; $('podskazka').classList.remove('srochno');
  window.__neon = { S, D, P, vkl, blk, mk, mkSost, blokChto: () => blokChto, vPx, zvezdy, vid, luchiM: () => luchiM, kipenie, puzyrej: () => puzyrej, veterVid: () => veterVid, zapisIgralo: () => zvukZap.igralo || 0, novaya, golosa, sop, lest, zakon, info: renderer.info, vidSshibki: () => ({ tryaska: udarSshibki, kolec: kolca.filter(k => k.t > 0).length, iskr: iskry.length }) }; // info — вызовы рисования и память видеокарты для проверки скорости
  OT.z('партия', pov && pov.onlajn ? 'вдвоём' : 'одна', sop ? 'узел ' + sop.st : '', zakon ? 'закон ' + zakon.k : '', 'расклад ' + partiya.semya, pov && pov.sohrS ? 'продолжена после выхода' : '');
}

const den = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000), vz = () => { const v = hran('neon_vyzov') || {}; return v.den === den() ? v : { den: den(), vremya: 0, dnej: v.dnej || 0 }; }; // вызов дня: лучшее время сегодня и сколько дней взято
function nachatPere(n) { const st = n > 100 ? KV.dikSt(D.sektora, n) : n, s = sopernik(D.lestnica, D.soperniki.spisok, st), z = (n > 100 ? KV.dikZakon(D.sektora, n) : stol(D, galki(D.opyty, ruchnye), golosa, s, uchZ())) || ''; novaya({ semya: semya++, stupen: st, zakon: z, stol: z, ur: 0, pere: 1, uzel: n > 100 ? n : 0 }); }
const blokBudet = (pov, dk) => { const g = galki(D.opyty, ruchnye); if (pov || dk || !g.blok5 || !(g.velk || g.put && g.lestnica && g.sektora)) return null; const b = hran('neon_blok') || BL.izStupeni(lest.stupen); return BL.konec(b) ? null : b; }; // уровень блока: закон — закон его узла (стол), без случайной шляпы: реванш и перезагрузка — тот же закон (Роман 05.12: «реванш на уровне перезапускает другую карту»)
const dikTut = () => { const g = galki(D.opyty, ruchnye); return g.velk && g.karta && g.sektora && g.put && !g.blok5 ? KV.igrayemDik(D.sektora, lest.stupen, vetki) : 0; }; // идёшь дикой нитью развилки — узел дикой нити // переигровка зажжённого узла: новое поле, только звёзды
function nachatVyzov() { const v = vyzov(P.vyzov || D.vyzov, den()), s = sopernik(D.lestnica, D.soperniki.spisok, v.stupen), z = stol(D, galki(D.opyty, ruchnye), golosa, s, uchZ()) || ''; novaya({ semya: v.semya, stupen: v.stupen, zakon: z, stol: z, ur: 0, vyzov: v.den }); }
const znachok = () => partiya && partiya.vyzov ? '☀️' : tren ? '🔁' : sop ? blk ? TX(blk.boss ? 'pole.boss' : 'pole.blok', { n: blk.blok, t: BL.tochki(blk) }) : (P.novichku ? 'узел ' : '🪜') + lest.stupen + (lest.shchit ? '🛡' : '') : seriya ? '🏆' + seriya : '';
// Дорога к Императору: трофеи — номера побеждённых ступеней, остаются навсегда. Кто уже стоял выше, получает трофеи пройденных ступеней.
const NS = D.soperniki.spisok.length; let trofei = hran('neon_trofei'), vetki = hran('neon_vetki') || {}, novTrofej = null, novZvanie = '', novZv = null;
if (!trofei) { trofei = []; for (let i = 1; i < Math.min(NS + 1, lest.rekord || 1); i++) trofei.push(i); hran('neon_trofei', trofei); }
let svita = [], svitaT = -99; // свита: значки последних побеждённых у твоего Трона
function postavitSvitu() { for (const q of svita) q.el.remove(); svita = []; if (stolTxt != null) { const B = S.doma[1], el = document.createElement('div'); el.className = 'sv stol'; el.innerHTML = ik(zakon); metki.appendChild(el); svita.push({ el, stol: 1, x: B.x + D.stol.mesto[0], y: B.y + D.stol.mesto[1] }); } mestaSvity(); if (!P.svita || !P.put) return; const A = S.doma[0];
  trofei.slice(-P.svita.n).forEach((n, i) => { const s = D.soperniki.spisok[n - 1], M = P.svita.mesta[i]; if (!s || !M) return; const el = document.createElement('div'); el.className = 'sv'; el.textContent = s.e; metki.appendChild(el); svita.push({ el, s, x: A.x + M[0], y: A.y + M[1] }); }); mestaSvity(); }
function mestaSvity() { for (const q of svita) { const [px, py] = vPx(q.x, q.y); q.el.style.left = px + 'px'; q.el.style.top = py + 'px'; } }
function krikSvity() { const sv = svita.filter(q => !q.stol); if (!sv.length || !P.svita || chas - svitaT < P.svita.pauza_s) return; svitaT = chas; const q = sv[Math.floor(Math.random() * sv.length)]; q.el.classList.remove('pryg'); void q.el.offsetWidth; q.el.classList.add('pryg'); }
function mestoKas(e) { // «Коснись, чтобы начать» не ложится на круг твоего Ядра: стоит под ним
  const k = e.querySelector('.kas'), ty = e.querySelector('.yakol.ty'); if (!k || !ty) return; const niz = ty.offsetTop + ty.offsetHeight + 14, h = k.offsetHeight; // по раскладке, а не по кадру: круг в это время ещё растёт из точки
  if (niz + h <= innerHeight - 12) { k.style.bottom = 'auto'; k.style.top = niz + 'px'; } else ty.remove(); } // на низком экране места под кругом нет: круг «ты» уходит, «Коснись» остаётся внизу, как в эскизе 06
function pokazatSop() { // представление соперника и закона стола: пока висит, партия ждёт; касание пропускает
  const e = $('sop'); if ((!sop && !zakon) || Q.get('bot') || P.urok) { /* узел-урок начинается сразу, без слов */ e.classList.remove('on'); predst = 0; return; }
  e.classList.toggle('v2', !!(P.karta && P.karta.velk && sop && !partiya.vyzov)); if (e.classList.contains('v2') && blk && !blk.boss) { e.classList.remove('on'); predst = 0; return; } // обычный уровень блока: партия сразу, без заставки — Роман 05.12 «необходимость какая этого?». Цель 5-го уровня говорит словами её счётчик первые plashka_s с, закон поля виден по самому полю
  if (e.classList.contains('v2')) { // перед боем на большой карте: цель партии крупно, погода одной строкой, без лишних слов
    const n = partiya.uzel ? KV.dikSt(P.sektora, partiya.uzel) : sop.st, sk = sektor(P.sektora, n), c = P.cel, ct = c ? c.tip === 'derzhis' ? 'derzhis' : 'uspej' : sop.boss ? 'boss' : 'boj';
    e.innerHTML = `<span>${[TX('start.uzel', { n }), sk && sk.imya].filter(Boolean).join(' · ')}</span>${c && D.tekst.znachki[ct] ? `<i class="celik">${ik({ z: D.tekst.znachki[ct], e: '' })}</i>` : ''}<em class="${ct}">${TX('start.' + ct + '_t')}</em><p>${TX('start.' + ct, { n: c && c.n, t: c && c.t_s })}</p>`
      + (sop.boss && c ? `<u>${TX('start.boss')}</u>` : '') + (zakon && !blk ? `<div class="pog">${ik(zakon)} ${zakon.imya}</div>` : '') + (ct === 'boss' && document.body.classList.contains('ui2') ? `<p class="otkr">${strazOtkroet(n).split(' · ')[0]}</p>` : '') + `<small class="kas">${TX('start.kasanie')}</small>`;
    const ya = ct === 'uspej' ? null : S.doma && S.doma[ct === 'derzhis' ? 0 : 1]; if (ya) { const [px, py] = vPx(ya.x, ya.y); e.insertAdjacentHTML('beforeend', `<div class="yakol${ct === 'derzhis' ? ' moe' : ''}" style="left:${Math.round(px)}px;top:${Math.round(py)}px"><b class="yn">★<br>${Math.round(ya.n)}</b><small>${TX(ct === 'derzhis' ? 'start.yadro_tvoe' : 'start.yadro_ego')}</small></div>`);  if (ya && ct !== 'derzhis' && S.doma[0] && document.body.classList.contains('ui2')) { const [qx, qy] = vPx(S.doma[0].x, S.doma[0].y); e.insertAdjacentHTML('beforeend', `<div class="yakol moe ty" style="left:${Math.round(qx)}px;top:${Math.round(qy)}px"><b class="yn">★<br>${Math.round(S.doma[0].n)}</b><small>${TX('start.ty')}</small></div>`); } } // слово «Ядро» показано на поле: кольцо вокруг Ядра, о котором цель
    e.classList.add('on'); predst = D.lestnica.predst_s + (zakon ? 0.8 : 0); replT = -99; if (ct === 'boss') mestoKas(e); return; }
  e.innerHTML = (sop ? `<i>${sop.e}</i><b>${sop.imya}</b><span>Узел ${sop.st}${sop.st <= D.soperniki.spisok.length ? ' из ' + D.soperniki.spisok.length : ''} · ${zvanie(P.lestnica, sop.st)}${lest.shchit ? ' · 🛡 щит' : ''}</span><p>${sop.nrav}</p>` + (partiya.vyzov ? `<u>☀️ Вызов дня: расклад один на весь день.${vz().vremya ? ` Твоё время: ${Math.round(vz().vremya)} с. Побей его!` : ' Зажги узел как можно быстрее!'}</u>` : '') + (P.put && !tren ? `<u>${sop.boss ? `👑 БОСС сектора: в его Ядре +${P.put.boss.start}. ` : ''}${sop.st === NS ? 'Победишь — галактика твоя!' : sop.boss ? `Победишь — звание «${zvanie(P.lestnica, sop.st + 1)}»` : trofei.includes(sop.st) ? 'Этот узел уже был твоим' : 'Победишь — узел твой: ' + sop.e}</u>` : '') : '')
    + (P.cel ? P.cel.tip === 'derzhis' ? `<em>🛡 ПРОДЕРЖИСЬ</em><p>У соперника в Ядре в ${P.cel.k} раза больше искр. Сбереги своё Ядро ${P.cel.t_s} с — победа. Взял его Ядро — тоже победа.</p>` : `<em>⏱ УСПЕЙ</em><p>Прорыв открыт ${P.cel.t_s} с: зажги ${P.cel.n} планет, любых. Не успел — поражение. Ядро соперника тоже победа.</p>` : '') + (zakon ? `<em>${stolTxt != null ? (sop && sop.sek && !sop.sek.uchitsya && sop.sek.zakon === zakon.k && sop.sek.mesto !== P.sektora.osobyj.mesto ? 'Погода сектора «' + sop.sek.imya + '»' : 'Аномалия узла') : 'Аномалия'}: ${zakon.e} ${zakon.imya.toUpperCase()}</em><p>${zakon.chto}${stolTxt ? '. ' + stolTxt : ''}</p>` : ''); e.classList.add('on'); predst = D.lestnica.predst_s + (sop && zakon ? 0.8 : 0); replT = -99;
}
function skazat(k, tekst) { // голос бога игр: голос телефона, смешной и нечастый
  const Gl = P.golos; if (!Gl || !window.speechSynthesis || chas - golosT < Gl.pauza_s) return; const F = Gl.frazy[k] || [], f = tekst || F[Math.floor(Math.random() * F.length)]; if (!f) return; golosT = chas;
  try { const u = new SpeechSynthesisUtterance(f); u.lang = 'ru-RU'; u.pitch = Gl.vysota; u.rate = Gl.skorost; speechSynthesis.cancel(); speechSynthesis.speak(u); window.__neon.skazano = f; } catch (_) {}
}
function replika(vid_, vazhno) { // соперник говорит у своего Трона, не чаще раза в replika_pauza_s
  if (!sop || !P.lestnica.repliki || (!vazhno && chas - replT < P.lestnica.replika_pauza_s)) return; replT = chas; const R = P.lestnica.repliki[vid_], t = vid_ === 'vzyal' || (vid_ === 'pobedil' && Math.random() < 0.5) ? sop.fraza : R[Math.floor(Math.random() * R.length)];
  const e = document.createElement('div'), d = S.doma[1], [px, py] = vPx(d.x, d.y - 1.5); e.className = 'repl'; e.textContent = sop.e + ' ' + t; e.style.left = Math.max(100, Math.min(W - 100, px)) + 'px'; e.style.top = py + 'px'; metki.appendChild(e); setTimeout(() => e.remove(), 1900);
}
function vsplyv(x, y, tekst, klass) { if (vkl.bezslov && /[A-Za-zА-Яа-яЁё]/.test(tekst)) return; const e = document.createElement('div'); e.className = 'vsplyv v' + klass; e.textContent = tekst; const [px, py] = vPx(x, y); e.style.left = Math.max(95, Math.min(W - 95, px)) + 'px'; e.style.top = (py - 40) + 'px'; metki.appendChild(e); setTimeout(() => e.remove(), 1000); }
function plus(d) { const e = document.createElement('div'); e.className = 'plus v' + d.vlad; e.textContent = '+1'; const [px, py] = vPx(d.x + (Math.random() - 0.5) * 0.7, d.y + radius(d) + 0.1); e.style.left = px + 'px'; e.style.top = py + 'px'; metki.appendChild(e); setTimeout(() => e.remove(), 700); }
function kolco(x, y, cvet, razmer = 2.8, tolsh = 1) { const k = kolca.find(k => k.t <= 0) || (kolca.push({ m: list(Tkolco, 9), t: 0 }), kolca[kolca.length - 1]); k.t = 1; k.r = razmer; k.m.position.set(x, y, 0); k.m.material.color.setHex(cvet); }
// кипяток виден заранее: планета, которая скоро сама выстрелит, дрожит, теплеет и пускает пузыри — тем сильнее, чем ближе к полной
function kipenie(d) { const K = P.kipyatok; if (!K || !K.vid || !d.vlad || (K.tolko && d.vlad !== K.tolko) || S.itog) return 0; const cap = Math.min(P.doma[d.tip].potolok, K.potolok);
  return Math.max(0, Math.min(1, (d.n / cap - K.vid.ot) / (1 - K.vid.ot))); }
let puzyrej = 0;
function puzyr(d, r, KV) { const p = iskryZapas.pop() || { m: list(Tiskra, 10) }, a = Math.random() * 6.283; puzyrej++;
  p.x = d.x + Math.cos(a) * r * 0.9; p.y = d.y + Math.sin(a) * r * 0.9; p.vx = Math.cos(a) * 0.3; p.vy = KV.vsplyv + Math.random() * 0.4; p.t = p.zh = 0.6 + Math.random() * 0.4; p.s = KV.puzyr[0] + Math.random() * (KV.puzyr[1] - KV.puzyr[0]); p.m.material.color.setHex(Math.random() < 0.3 ? BELYJ : KV.cvet); p.m.visible = true; iskry.push(p); }
function vzryv(x, y, cvet, n = 14, sila_ = 1) {
  for (let i = 0; i < n; i++) {
    const p = iskryZapas.pop() || { m: list(Tiskra, 10) }; const a = Math.random() * 6.283, v = (1.5 + Math.random() * 4.5) * sila_;
    p.x = x; p.y = y; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; p.t = p.zh = 0.35 + Math.random() * 0.45; p.s = 0.16 + Math.random() * 0.22; p.m.material.color.setHex(Math.random() < 0.3 ? BELYJ : cvet); p.m.visible = true; iskry.push(p);
  }
}
function nit(i, x0, y0, x1, y1, cvet, tolsh, prozr) {
  const n = nitki[i] || (nitki[i] = list(TnitK, 8)); const dx = x1 - x0, dy = y1 - y0;
  n.visible = true; n.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); n.rotation.z = Math.atan2(dy, dx); n.scale.set(Math.hypot(dx, dy), tolsh, 1); n.material.color.setHex(cvet); n.material.opacity = prozr;
}
const blesk = (cvet, s) => { vspyshka.material.color.setHex(cvet); vspyshka.material.opacity = Math.max(vspyshka.material.opacity, s); };

const OTZ = {}, OTS = { zahvat: 'захват', rozhd: 'родилась планета', sshibka: 'сшибка', skachok: 'прыжок через червоточину' }; // главные события механик — в чёрный ящик
function sobytiya() {
  for (const e of S.sob) {
    const d = e.dom != null ? S.doma[e.dom] : null, v = d && vid[d.id];
    if (OTS[e.tip] && (e.tip === 'zahvat' || e.bolshaya || !(chas - OTZ[e.tip] < 2))) { OTZ[e.tip] = chas; OT.z(OTS[e.tip], e.bolshaya ? 'большая' : '', d ? d.tip + ' ' + d.id : e.iz != null ? e.iz + '→' + e.v : '', e.vlad != null ? 'цвет ' + e.vlad : '', 'партия ' + S.t.toFixed(1) + ' с'); } // частые сшибки и прыжки — не чаще раза в 2 с
    if (e.tip === 'vyhod') { v.tolchok = Math.max(v.tolchok, 0.07); if (e.vlad === 1) zvuk('vyhod', 620, 930, 0.05, 0.05, 'sine', 0.06); }
    else if (e.tip === 'udar') { v.tolchok = Math.max(v.tolchok, 0.14); vzryv(d.x, d.y, CV[e.vlad], 2, 0.6); if (d.tip === 'hq') tryaska = Math.max(tryaska, 0.07);
      if (e.vlad === 1) { v.nota = chas - (v.notaT || 0) < 0.5 ? Math.min(12, (v.nota || 0) + 1) : 0; v.notaT = chas; if (chas - (v.zvonT2 || 0) > 0.05) { v.zvonT2 = chas; muz.zvon(5 + v.nota, 0.14, 0.11); } } // штурм поднимается по нотам
      else zvuk('udar2', 210, 110, 0.06, 0.09, 'square', 0.045); }
    else if (e.tip === 'podmoga') { v.tolchok = Math.max(v.tolchok, 0.08); if (e.vlad === 1) zvuk('podmoga', 800, 1000, 0.04, 0.04, 'sine', 0.07); }
    else if (e.tip === 'vystrel') { luchi.push({ x0: d.x, y0: d.y, x1: e.x, y1: e.y, t: 0.16, c: CV[e.vlad] }); vzryv(e.x, e.y, CV[e.vlad], 5, 0.5); v.tolchok = Math.max(v.tolchok, 0.12); if (!zvukZap('vystrel', 0.25)) zvuk('vystrel', 1800, 400, 0.08, 0.07, 'sawtooth', 0.05); }
    else if (e.tip === 'zahvat') {
      if (e.vlad === 1 && d.tip !== 'hq' && !S.itog) krikSvity();
      if (e.glub) { for (let q = 0; q < 3; q++) muz.zvon(8 + e.glub * 2 + q, 0.25, 0.16, 'sawtooth', q * 0.05); if (e.vlad === 1) setTimeout(() => vsplyv(d.x, d.y - 0.9, TX('pole.cep', { n: e.glub + 1 }), 3), 60); }
      v.tolchok = 0.5; kolco(d.x, d.y, CV[e.vlad], 3.6); kolco(d.x, d.y, BELYJ, 2.2); vzryv(d.x, d.y, CV[e.vlad], d.tip === 'hq' ? 40 : 18); tryaska = Math.max(tryaska, d.tip === 'hq' ? 0.6 : 0.22); blesk(CV[e.vlad], d.tip === 'hq' ? 0.5 : 0.16);
      if (e.vlad === 1) { const k = v.nota0; if (!zvukZap('zahvat')) { muz.zvon(k, 0.5, 0.2); muz.zvon(k + 2, 0.5, 0.16, 'triangle', 0.06); muz.zvon(k + 4, 0.6, 0.16, 'triangle', 0.12); } if (P.slava && d.tip !== 'hq' && !S.itog && slava(videl, d.tip)) { hran('neon_slava', videl); medlenno = P.slava.dlit_s; v.tolchok = 0.9; skazat('', TX('pole.est', { imya: P.doma[d.tip].imya })); kolco(d.x, d.y, ZOLOTO, 5); blesk(CV[1], 0.25); const e2 = $('slava'); e2.innerHTML = `<b>${TX('pole.est', { imya: P.doma[d.tip].imya.toUpperCase() })}</b><br>${P.doma[d.tip].delo}`; e2.classList.remove('on'); void e2.offsetWidth; e2.classList.add('on'); } else if (!vkl.bezslov) vsplyv(d.x, d.y, TX('pole.tvoya'), 1); } else { if (!(e.byl === 1 && zvukZap('poterya'))) melodiya([330, 262], 0.1, 'sawtooth'); if (e.byl === 1) { if (!vkl.bezslov) vsplyv(d.x, d.y, TX('pole.otnyali'), 2); if (d.tip !== 'hq') replika('vzyal'); } }
      if (e.vlad === 1 && e.byl === 2 && d.tip !== 'hq') replika('poteryal');
      if (P.zvuk8 && e.byl === 1 && e.vlad === 2 && !(P.zapis && typeof P.zapis.poterya === 'number')) zvuk('poteryal', 240, 70, 0.45, 0.2, 'sine'); else if (P.zvuk8 && e.vlad === 2) zvuk('chuzhoj', 330, 250, 0.08, 0.06, 'triangle', 0.15); // потерял своё — глухой удар; чужой взял ничью — тихий щелчок
    } else if (e.tip === 'kombo') { // серия захватов: звук выше с каждым шагом, бонусные искры
      if (e.vlad === 2) { setTimeout(() => vsplyv(d.x, d.y + 0.8, TX('pole.ego_kombo', e), 2), 220); zvuk('kombo2', 260, 180, 0.15, 0.1, 'sawtooth'); continue; }
      const n = Math.min(e.n, 7); skazat('', P.golos && P.golos.frazy.seriya[Math.min(e.n - 2, P.golos.frazy.seriya.length - 1)]); for (let q = 0; q < 4; q++) muz.zvon(9 + n + q, 0.2, 0.14, 'square', 0.2 + q * 0.06);
      setTimeout(() => { vsplyv(d.x, d.y + 0.8, TX('pole.kombo', e), 3); vzryv(d.x, d.y, ZOLOTO, 10 + n * 5, 1.2); kolco(d.x, d.y, ZOLOTO, 3 + n * 0.5); blesk(ZOLOTO, 0.12 + n * 0.03); }, 220); tryaska = Math.max(tryaska, 0.14 + n * 0.05);
    } else if (e.tip === 'zhadnost') { const tr = S.doma.find(q => q.tip === 'hq' && q.vlad === 2); if (tr) { vsplyv(tr.x, tr.y - 0.9, TX('pole.otkryt'), 3); kolco(tr.x, tr.y, ZOLOTO, 4); } zvuk('zhad', 300, 900, 0.3, 0.14, 'sawtooth');
    } else if (e.tip === 'lob') { vsplyv(d.x, d.y + 0.8, TX('pole.lob'), 2);
    } else if (e.tip === 'volna') { kolco(d.x, d.y, CV[e.vlad], P.cep.radius * 2.34 - 1); tryaska = Math.max(tryaska, 0.1 + e.glub * 0.05); zvuk('volna', 140, 60, 0.22, 0.14, 'sine', 0.05);
      for (const c of S.doma) if (c.vlad !== e.vlad && Math.hypot(c.x - d.x, c.y - d.y) <= P.cep.radius) { luchi.push({ x0: d.x, y0: d.y, x1: c.x, y1: c.y, t: 0.22, c: CV[e.vlad] }); vzryv(c.x, c.y, CV[e.vlad], 6, 0.7); vid[c.id].tolchok = Math.max(vid[c.id].tolchok, 0.2); }
    } else if (e.tip === 'kipit') { vzryv(d.x, d.y, CV[e.vlad], 8, 0.7); kolco(d.x, d.y, BELYJ, 1.6); v.tolchok = 0.3; zvuk('kipit', 500, 1400, 0.18, 0.08, 'sawtooth', 0.2);
    } else if (e.tip === 'dar') { const T3 = { plus: `+${P.syurpriz.plus}`, vzryv: TX('pole.bah'), kloun: TX('pole.kloun') }[e.chto]; setTimeout(() => vsplyv(d.x, d.y + 0.9, T3, 3), 250); if (e.vlad === 1) skazat('dar_' + e.chto);
      if (e.chto === 'vzryv') { kolco(d.x, d.y, ZOLOTO, P.syurpriz.radius * 2.34 - 1); vzryv(d.x, d.y, ZOLOTO, 40, 1.6); tryaska = Math.max(tryaska, 0.5); blesk(ZOLOTO, 0.3); zvuk('bah', 160, 40, 0.4, 0.22, 'sawtooth'); } else if (e.chto === 'plus') { vzryv(d.x, d.y, ZOLOTO, 24, 1); melodiya([784, 988, 1175, 1568], 0.07); } else melodiya([500, 400, 300, 200, 420], 0.09, 'square');
    } else if (e.tip === 'obmen_skoro') { zvuk('obs', 300, 600, 0.3, 0.14, 'square');
    } else if (e.tip === 'obmen') { blesk(BELYJ, 0.7); tryaska = Math.max(tryaska, 0.6); medlenno = Math.max(medlenno, 0.5); for (const x of S.doma) { kolco(x.x, x.y, BELYJ, 2); vid[x.id].tolchok = 0.6; } melodiya([1568, 1175, 784, 1175, 1568], 0.07, 'square'); skazat('obmen'); const e3 = $('slava'); e3.innerHTML = `<b>${TX('pole.obmen')}</b><br>${TX('pole.obmen_chto')}`; e3.classList.remove('on'); void e3.offsetWidth; e3.classList.add('on');
    } else if (e.tip === 'skachok') { const a = S.doma[e.iz], b = S.doma[e.v]; const V = D.chervo.vid; if (chas - (a.skT || -9) > V.pauza_s) { a.skT = chas; vzryv(a.x, a.y, CV[e.vlad], V.vhod_iskr, V.vhod_sila); vzryv(b.x, b.y, CV[e.vlad], V.vyhod_iskr, V.vyhod_sila); kolco(b.x, b.y, CV[e.vlad], V.kolco, 1.4); vid[a.id] && (vid[a.id].tolchok = Math.max(vid[a.id].tolchok, V.tolchok)); vid[b.id] && (vid[b.id].tolchok = Math.max(vid[b.id].tolchok, V.tolchok)); zvuk('skok', 1400, 420, 0.12, 0.09, 'sine'); }
    } else if (e.tip === 'uzel') { zvuk('uzel', 300, 140, 0.07, 0.1, 'square', 0.08);
    } else if (e.tip === 'rozhd') { // вселенная родила планету: отросток тянется от сшибки, на конце вспыхивает новый узел
      const R = P.rozhd; rostki.push({ x0: e.ot.x, y0: e.ot.y, x1: e.x, y1: e.y, t: 0 }); (vid[e.dom] || vidDoma(S.doma[e.dom])).tolchok = 0.9; vzryv(e.x, e.y, ZOLOTO, 30, 1.1); vzryv(e.x, e.y, BELYJ, 14, 0.6); kolco(e.x, e.y, BELYJ, 3.4); kolco(e.x, e.y, ZOLOTO, 2.2); tryaska = Math.max(tryaska, 0.18); if (!zvukZap('zvezda')) melodiya([523, 784, 1047, 1568], 0.07);
      vsplyv(e.x, e.y + 0.4, TX('pole.zvezda'), 3);
    } else if (e.tip === 'sshibka') { // узел лопнул: толпа смяла малых
      const n = e.a + e.b, c = e.vlad ? CV[e.vlad] : BELYJ, Vs = P.sshibka && P.sshibka.vid || {}; vzryv(e.x, e.y, c, Math.max(Vs.iskr_min || 0, Math.min(40, 6 + n)), 0.7 + Math.min(0.8, n / 30)); kolco(e.x, e.y, c, Math.max(Vs.kolco_min || 0, 1.2 + Math.min(3, n / 8))); if (Vs.kolco_belo) kolco(e.x, e.y, BELYJ, Vs.kolco_belo); if (Vs.blesk) blesk(c, Vs.blesk); udarSshibki = Math.max(Vs.tryaska_min || 0, Math.min(0.4, n * 0.015)); tryaska = Math.max(tryaska, udarSshibki); if (!zvukZap('sshibka', 0.3 + Math.min(0.4, n * 0.02))) zvuk('sshibka', 190, 45, 0.2, Math.min(0.22, 0.08 + n * 0.006), 'sawtooth', 0.05);
      if (n >= 6 && !vkl.bezslov) vsplyv(e.x, e.y, e.vlad === 1 ? TX('pole.smyali', { n: e.proshlo }) : e.vlad === 2 ? TX('pole.tebya_smyali') : TX('pole.vnichyu'), e.vlad === 1 ? 1 : e.vlad === 2 ? 2 : 3);
      if (e.bolshaya && e.vlad === 1) skazat('sshibka'); if (e.bolshaya) { medlenno = Math.max(medlenno, P.sshibka.zamedlenie_s); blesk(c, 0.2); }
    } else if (e.tip === 'podarok') { v.tolchok = 0.3; kolco(d.x, d.y, BELYJ, 2.2); vzryv(d.x, d.y, CV[d.vlad], 12, 0.8); if (!vkl.bezslov) vsplyv(d.x, d.y, TX('pole.razbezhalis'), 3); zvuk('podarok', 900, 300, 0.25, 0.1, 'triangle');
    } else if (e.tip === 'konec') { localStorage.removeItem('neon_sohr'); // доигранная партия не воскресает
      medlenno = 1.1; konecT = 1.3; golosT = -99; skazat(e.kto === 1 ? 'pobeda' : 'porazhenie'); if (e.kto === 1) { if (!tren) seriya++; if (!zvukZap('pobeda', 0.8)) for (let q = 0; q < 8; q++) muz.zvon(10 + q, 0.4, 0.16, 'triangle', q * 0.07); } else { if (!tren) seriya = 0; if (!zvukZap('porazhenie', 0.8)) melodiya([392, 330, 262, 196], 0.18, 'sawtooth'); }
      localStorage.setItem('neon_seriya', seriya); ntByl = null; let bl = null; if (mk) { mkSost = MK.posle(MJ, mkSost, { pobeda: e.kto === 1, minDol: nt.minDol, maxDol: nt.maxDol, x: mk.x, b: mk.b }, S); hran('neon_merka', mkSost); } if (blk && !tren) bl = BL.posle(blk, e.kto === 1); if (nt && !tren && !nt.mk) { ntByl = ntSost.s; ntSost = NT.posle(NJ, ntSost, e.kto === 1, nt.minDol, { maxDol: nt.maxDol, t: S.t, umno: nt.umno }); hran('neon_natyag', ntSost); hran('neon_natyag_ist', [...(hran('neon_natyag_ist') || [ntSila(ntByl)]), ntSila(ntSost.s)].slice(-12)); } novTrofej = null; novZvanie = ''; novZv = null; if (schet(partiya).zvezdy && P.zvezdy && P.put && sop && e.kto === 1 && sop.st <= NS && blk && UJ) { const u = UR.uroven(UJ, blk), kl = UR.klyuch(blk), zu = hran('neon_zv_urovni') || {}; novZv = { ...zvezdyCeli(zvezdyZa(UR.normaZvezd(P.zvezdy, u), 1, S.t, S.poteryano), P.cel, S), bylo: zu[kl] || 0 }; const zu2 = luchshe(zu, kl, novZv.n); hran('neon_zv_urovni', zu2); if (!blk.boss) { novZv.sred = UR.srednyaya(zu2, blk.blok); novZv.blok = blk.blok; } if (bl && bl.chto !== 'uroven') { const zv = hran('neon_zvezdy') || {}; hran('neon_zvezdy', luchshe(zv, partiya.uzel || sop.st, blk.boss ? novZv.n : Math.round(novZv.sred))); } } // звёзды за каждый уровень блока, у блока — средняя (Т3 design/neon_urovni.md)
      else if (schet(partiya).zvezdy && P.zvezdy && P.put && sop && e.kto === 1 && sop.st <= NS && (!bl || bl.chto === 'blok')) { const sk = P.sektora && sektor(P.sektora, sop.st), zv = hran('neon_zvezdy') || {}; novZv = { ...zvezdyCeli(zvezdyZa(P.zvezdy, sk ? sk.n : 1, S.t, S.poteryano), P.cel, S), bylo: zv[partiya.uzel || sop.st] || 0 }; if (bl) { novZv.n += (bl.bezPoter ? 1 : 0) - (novZv.bez_poter ? 1 : 0); novZv.bez_poter = bl.bezPoter; } hran('neon_zvezdy', luchshe(zv, partiya.uzel || sop.st, novZv.n)); } if ((!tren || partiya.pere && P.karta && P.karta.velk) && P.put && sop && e.kto === 1 && sop.st <= NS && (!bl || bl.chto !== 'uroven')) { const uz = partiya.uzel || sop.st; if (!trofei.includes(uz)) { trofei.push(uz); hran('neon_trofei', trofei); novTrofej = { ...sop, st: uz, nomer: sop.st }; } if (sop.boss && (lest.rekord || 1) <= sop.st) novZvanie = sop.st === NS ? P.put.titul : zvanie(P.lestnica, sop.st + 1); } if (!tren) bl ? blokItog(bl, e.kto === 1) : itogLestnicy(e.kto === 1); replika(e.kto === 1 ? 'proigral' : 'pobedil', true);
      S.doma.forEach((x, i) => { if (x.vlad && x.vlad !== e.kto) setTimeout(() => { vzryv(x.x, x.y, CV[e.kto], 26, 1.2); kolco(x.x, x.y, CV[e.kto], 4); tryaska = Math.max(tryaska, 0.3); zvuk('bah' + i, 180, 50, 0.3, 0.2, 'sawtooth'); x.vlad = e.kto; }, 150 + i * 110); });
    }
  }
  S.sob.length = 0;
}

function uchZ() { return hran('neon_uchitsya') || {}; } // за каким законом игрок чаще гаснет: { закон: [партий, поражений] }
function blokItog(r, pobeda) { if (P.uchitsya && zakon) hran('neon_uchitsya', uchest(uchZ(), zakon.k, pobeda)); lestRek = lest.rekord || 1; blk = r.sost; blokChto = r.chto; hran('neon_blok', blk); const st = BL.stupen(blk); lest = { ...lest, stupen: st, rekord: Math.max(lest.rekord || 1, st), podryad: pobeda ? (lest.podryad || 0) + 1 : 0 }; lestChto = pobeda ? 'vverh' : 'dno'; hran('neon_lestnica', lest); if (P.kopiya) setTimeout(KP.sohranit, 500); } // блок: поражение — тот же уровень снова, назад по карте не падаешь
function itogLestnicy(pobeda) { if (!sop) return; if (P.uchitsya && zakon && !partiya.pere && !partiya.vyzov) hran('neon_uchitsya', uchest(uchZ(), zakon.k, pobeda)); lestRek = lest.rekord || 1; const r = posle(P.lestnica, lest, pobeda); lest = r.sost; lestChto = r.chto; hran('neon_lestnica', lest); if (P.kopiya) setTimeout(KP.sohranit, 500); }
function zapisat(brosil) { // строка журнала опытов: что было включено и как сыграно
  const zh = hran('neon_zhurnal') || []; zapis = { kogda: Date.now() / 1000, vkl, itog: S.itog, dlit: Math.round(S.t), zahvatov: S.zahvatov || 0, kasaniy: S.kasaniy, temp: S.t > 5 ? +(S.kasaniy / (S.t / 60)).toFixed(1) : 0, esche: null, brosil: !!brosil, stupen: sop ? sop.st : 0, ...(P.zhurnal ? polya(S, nt) : {}) };
  zh.push(zapis); while (zh.length > (P.zhurnal ? P.zhurnal.strok : 300)) zh.shift(); hran('neon_zhurnal', zh); konecKogda = performance.now();
}
function dopisatEsche() { if (!zapis || zapis.brosil) return; const zh = hran('neon_zhurnal') || []; if (zh.length) { zh[zh.length - 1].esche = +((performance.now() - konecKogda) / 1000).toFixed(1); hran('neon_zhurnal', zh); } }
const fmt = (x, ed = '') => x == null ? '—' : (Math.round(x * 10) / 10) + ed;
function pokazatOpyty() { // настройки: галочка включает новинку, пальцы — голос Романа
  $('ozhur').style.display = P.zhurnal ? '' : 'none'; pauza = true; sbrosTekst(); const sv = svodka(hran('neon_zhurnal') || [], D.opyty, Date.now() / 1000), st = q => q.n ? TX('lab.partij', { n: q.n }) : TX('lab.ni_razu');
  $('onov').innerHTML = sv.opyty.map((o, i) => { const on = galki(D.opyty, ruchnye)[o.k], g = golosa[o.k] || 0, gr = q => q ? q.gruppa || (q.zakon ? 'zakon' : 'nov') : '', G = gr(D.opyty[i]), tek = nabor(D, ruchnye); return (G === gr(D.opyty[i - 1]) ? '' : G === 'vsel' ? `<h3>${TX('lab.vsel')}</h3>` : G === 'chisla' ? `<h3>${TX('lab.sopernik')}</h3><div class="nab">${D.nabory.spisok.map(n => `<button class="nb${tek === n.k ? ' on' : ''}" data-n="${n.k}"><b>${n.imya}</b><small>${n.chto}</small></button>`).join('')}</div><p class="zp">${TX(tek === 'svoi' ? 'lab.svoj_nabor' : 'lab.nabor')}</p>` : G === 'zakon' ? `<h3>${TX('lab.zakon')}</h3><p class="zp">${TX('lab.zakon_chto')}</p>` : G === 'put' ? `<h3>${TX('lab.put')}</h3>` : `<h3>${TX('lab.vid')}</h3>`) + `<div class="nov"><button class="gal${on ? ' on' : ''}" data-k="${o.k}" aria-label="${o.imya}">${on ? '✓' : ''}</button><div class="nt"><b>${D.opyty[i].e || ''} ${o.imya}</b><small>${D.opyty[i].chto || ''}</small><small>${TX('lab.vkl_vykl', { a: st(o.s), b: st(o.bez) })}</small></div><button class="pal${g > 0 ? ' on' : ''}" data-k="${o.k}" data-g="1">👍</button><button class="pal${g < 0 ? ' on' : ''}" data-k="${o.k}" data-g="-1">👎</button></div>`; }).join('');
  $('oitog').textContent = TX('lab.pomoshch') + (NT ? (q => ` Скрытая метрика: сила соперника ${ntSila(q.s)}, партий с подстройкой ${q.partiy}, побед ${q.pobed}${(m => m ? `; за последние ${m.n}: побед ${m.pobed}, напряжённых ${m.napr}` : '')(NT.metriki && NJ.umno && NT.metriki(NJ, q))}${(hran('neon_natyag_ist') || []).length > 1 ? '; по партиям ' + hran('neon_natyag_ist').join(' → ') : ''}.`)(ntSost || hran('neon_natyag') || NT.novoe(NJ)) : '');
  $('opyty').classList.add('on');
}
async function vKlipbord(t) { let ok = false; // текст в буфер: голоса и журнал — оба для чата
  try { await navigator.clipboard.writeText(t); ok = true; } catch (_) { try { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); ok = document.execCommand('copy'); a.remove(); } catch (_) {} }
  $('ostatus').textContent = TX(ok ? 'lab.skopirovano' : 'lab.ne_skopirovalos'); $('opismo').textContent = t; window.__neon.pismo = t; }
async function otpravitGolosa() {
  const t = pismo(svodka(hran('neon_zhurnal') || [], D.opyty, Date.now() / 1000), D.opyty, galki(D.opyty, ruchnye), golosa, $('ver').textContent) + (NT ? `\nСила соперника по партиям (подстройка ${vkl.natyag ? 'вкл' : 'выкл'}): ${(hran('neon_natyag_ist') || []).join(' → ') || 'ещё нет партий с ней'}` : ''); let ok = false;
  try { await navigator.clipboard.writeText(t); ok = true; } catch (_) { try { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); ok = document.execCommand('copy'); a.remove(); } catch (_) {} }
  $('ostatus').textContent = TX(ok ? 'lab.skopirovano' : 'lab.ne_skopirovalos'); $('opismo').textContent = t; window.__neon.pismo = t;
}
function pokazatKonec() {
  if (ON.idet()) return ON.konec(S);
  zapisat(false); OT.z('конец', S.itog === 1 ? 'победа' : 'поражение', Math.round(S.t) + ' с', 'касаний ' + S.kasaniy);
  const pobeda = S.itog === 1, m = Math.floor(S.t / 60), s = Math.floor(S.t % 60);
  $('ktitul').textContent = pobeda ? TX(S.uderzhal ? 'itog.vystoyal' : P.cel && P.cel.tip === 'uspej' && S.zahvatov >= P.cel.n ? 'itog.uspel' : 'itog.pobeda') : TX(S.neUspel ? 'itog.ne_uspel' : 'itog.pogaslo'); $('konec').className = 'on ' + (pobeda ? 'pobeda' : 'porazh') + (P.itog1 ? ' odna' : '');
  const rek = JSON.parse(localStorage.getItem('neon_rekordy') || '{}'), novye = [];
  if (tren) {} else if (pobeda && !S.uderzhal && (!rek.vremya || S.t < rek.vremya)) { rek.vremya = S.t; novye.push(TX('itog.rek_bystro')); }
  if (!tren && (S.komboMax || 0) > (rek.seriya || 1)) { rek.seriya = S.komboMax; novye.push(TX('itog.rek_kombo', { n: S.komboMax })); }
  if (!tren && seriya > (rek.podryad || 0)) { rek.podryad = seriya; if (seriya > 1) novye.push(TX('itog.rek_podryad', { n: seriya })); }
  let pro = pobeda ? `<br>Побед подряд: ${seriya}. Дальше соперник сильнее.` : '<br>Реванш на новом поле?'; $('esche').textContent = 'Ещё раз!'; $('esche').classList.toggle('boj', !!sop);
  if (sop) { const sl = sopernik(P.lestnica, D.soperniki.spisok, lest.stupen), kto = `${sl.e} ${sl.imya}`, N = D.soperniki.spisok.length, st = `Узел ${lest.stupen}${lest.stupen <= N ? ' из ' + N : ''} · ${zvanie(P.lestnica, lest.stupen)}`;
    if (!tren && !P.put && lest.rekord > lestRek) novye.push('узел ' + lest.rekord);
    let vzT = ''; if (partiya.vyzov) { const v = vz(), luch = pobeda && (!v.vremya || S.t < v.vremya); if (luch) { if (!v.vremya) v.dnej++; v.vremya = S.t; hran('neon_vyzov', v); } vzT = pobeda ? `<b class="rekord">☀️ Вызов дня взят за ${Math.round(S.t)} с${luch ? '' : ` (лучшее сегодня ${Math.round(v.vremya)} с)`}!</b><br>Взято дней: ${v.dnej}.<br><button class="vtor" id="hvast">Похвастаться</button>` : 'Вызов дня не взят. Расклад тот же: жми «Повторить партию».'; }
    pro = '<br>' + (vzT ? vzT : tren ? 'Это был повтор: узел и победы подряд не изменились.' : { vverh: `${sop.imya} разбит!${novZvanie ? '' : ' ' + st + '.'}`, vverh_shchit: `${sop.imya} разбит!${novZvanie ? '' : ' ' + st + '.'}<br>Победы подряд дали щит 🛡: одно поражение простится.`, shchit_spas: `Щит 🛡 лопнул, зато узел ${lest.stupen} остался за тобой.`, vniz: `На узел назад. ${st}.`, dno: 'Отступать некуда. Реванш!', pol: `${sop.imya} устоял.<br>Ниже своего сектора не отбросят.` }[lestChto]) + (P.shag && P.put && !tren && sop.st <= NS ? '' : `<br>Дальше: <b>${kto}</b>`); $('esche').textContent = !tren && !pobeda && sl.st === sop.st ? 'Реванш!' : 'В бой!';
    if (novTrofej) pro = `<br><b class="rekord trof">Узел твой: ${novTrofej.e} · зажжено ${trofei.length} из ${NS}</b>` + pro; if (novZvanie) pro = `<br><b class="zvan">НОВОЕ ЗВАНИЕ: ${novZvanie}</b>` + pro; if (novTrofej && novTrofej.st === NS) pro += '<br>' + P.put.final; }
  if (pobeda && novZv) pro = `<br><b class="zv">${zvStroka(novZv.n)}</b>${novZv.n > novZv.bylo && novZv.bylo ? ' <b class="rekord">лучше прежнего!</b>' : ''}` + (novZv.n < 3 ? `<br><span class="zvp">${[novZv.bez_poter ? '' : '☆ не отдай ни одной своей планеты', novZv.bystro ? '' : `☆ успей за ${novZv.norma} с`].filter(Boolean).join(' · ')}</span>` : '') + pro; // звёзды за узел: что даст следующую
  if (sop && P.shag && P.put && !tren && sop.st <= NS && !P.itog1) pro += polosa(pobeda);
  localStorage.setItem('neon_rekordy', JSON.stringify(rek));
  $('ktext').innerHTML = `<small>${S.uderzhal ? '🛡 ' + TX('itog.vystoyalo', { t: Math.round(S.t) }) : P.cel && P.cel.tip === 'uspej' ? TX('itog.zazhzheno', { n: S.zahvatov || 0, iz: P.cel.n, t: Math.round(S.t) }) : TX(m ? 'itog.za_min' : 'itog.za', { m, s, n: S.zahvatov || 0 })}${S.komboMax > 1 ? TX('itog.luchshee_kombo', { n: S.komboMax }) : ''}</small>` + (novye.length ? `<br><b class="rekord">${TX('itog.rekord', { chto: novye.join(', ') })}</b>` : '') + pro + (zakon ? `<br><small>${stolTxt != null ? `Аномалия узла: ${zakon.e} ${zakon.imya}. Надоела? Поставь ей 👎 в настройках.` : `Аномалия: ${zakon.e} ${zakon.imya}. Понравилась? Поставь 👍 в настройках.`}</small>` : '');
  if (P.itog1) { // итог в одну кнопку: слово по состоянию, две строки, без «Настройки»
    const kn = itogKnopki({ pobeda, tren, vyzov: partiya.vyzov, zvezd: novZv ? Math.max(novZv.n, novZv.bylo) : null, pere: !!P.pere }), v = partiya.vyzov && vz(), t = Math.round(S.t), shch = { shchit_spas: TX('itog.shchit_spas'), vniz: P.pere ? TX('itog.revansh_pole') : TX('itog.otkat', { n: lest.stupen }), dno: TX('itog.dno'), pol: TX('itog.pol') };
    const zvs = novZv && P.zvezdy ? zvStroka(novZv.n) : '', [l1, l2] = itogStroki({ pobeda, tren: tren && !partiya.pere, vyzov: partiya.vyzov ? '☀️ ' + (pobeda ? TX('itog.vyzov_vzyat', { t }) : TX('itog.vyzov_ne')) : '', final: novTrofej && novTrofej.st === NS && P.put ? P.put.final : '',
      zv: zvs, zvPodsk: pobeda && novZv && novZv.n < 3 ? [novZv.bez_poter ? '' : '☆ ' + TX('itog.zv_bez_poter'), novZv.bystro ? '' : '☆ ' + TX(novZv.tretya.k, novZv.tretya)].filter(Boolean).join(' · ') : '', zvanie: novZvanie,
      sobytie: partiya.pere && sop ? (pobeda ? TX(novZv && novZv.n > novZv.bylo ? 'itog.pere_zvezda' : 'itog.pere_net', { n: sop.st }) : TX('itog.pere_tvoj', { n: sop.st })) : !sop ? (pobeda ? TX('itog.podryad', { n: seriya }) : '') : pobeda ? (novTrofej ? TX('itog.zazhzhen', { n: novTrofej.nomer || novTrofej.st }) : TX('itog.razbit', { imya: sop.imya })) + (lestChto === 'vverh_shchit' ? ' · 🛡' : '') : shch[lestChto] || TX('itog.ustoyal', { imya: sop.imya }),
      rekord: novye[0], stat: S.uderzhal ? TX('itog.vystoyalo', { t }) : P.cel && P.cel.tip === 'uspej' ? TX('itog.zazhzheno', { n: S.zahvatov || 0, iz: P.cel.n, t }) : partiya.vyzov && pobeda && v.vremya < S.t ? TX('itog.luchshee_segodnya', { t: Math.round(v.vremya) }) : TX('itog.vremya', { t }) });
    $('ktext').innerHTML = (l1 ? `<b class="itg">${zvs && pobeda ? l1.replace(zvs + ' · ', `<span class="zv">${zvs}</span><br>`) : l1}</b>` : '') + (l2 ? `<br><small>${l2}</small>` : '') + (partiya.vyzov && pobeda ? '<br><button class="vtor" id="hvast">Похвастаться</button>' : '');
    const pz2 = !pobeda && P.karta && P.karta.velk && !partiya.vyzov; $('konec').classList.toggle('velk', !!pz2); // поражение большой карты (эскиз 7): поле темнеет, «Ядро погасло», «Узел 10 · 1:12», Реванш и Карта
    if (pz2) { $('ktitul').textContent = $('ktitul').textContent.replace(/!$/, ''); $('ktext').innerHTML = `<small>${uzelVremya()}</small>` + (lestChto === 'shchit_spas' || lestChto === 'vniz' && !P.pere ? `<br><small>${l1}</small>` : '') + (document.body.classList.contains('ui2') ? `<span class="sovet">${sovet()}</span>` : ''); }
    itogK = naKarte({ itogk: P.itogk, pobeda, sop, karta: P.karta, vyzov: partiya.vyzov, tren }) ? { l1, l2, zvs, kn } : null; // победа в походе показывается на карте
    $('esche').textContent = kn.gl.t; $('esche').dataset.k = kn.gl.k; $('esche').classList.remove('boj'); $('vmenu').textContent = 'Карта'; const pv = kn.vtor.find(b => b.k === 'pere'); $('povtor').style.display = pv ? '' : 'none'; if (pv) { $('povtor').textContent = pv.t; $('povtor').dataset.k = 'pere'; } }
  else { delete $('esche').dataset.k; $('vmenu').textContent = 'В меню'; $('povtor').style.display = ''; $('povtor').textContent = 'Повторить партию'; delete $('povtor').dataset.k; }
  $('ostat2').style.display = P.itog1 ? 'none' : ''; if (P.itog1 && itogK) { $('konec').className = ''; uzelN = sop.st; menu('itog'); zvLet(); }
  if (novye.length) setTimeout(() => { melodiya([1047, 1319, 1568, 2093], 0.09); blesk(ZOLOTO, 0.3); }, 500);
  $('seriya').textContent = znachok(); document.body.classList.toggle('verhpodp', !!(P.novichku && sop && sop.st <= P.novichku.podpisi_do));
}

// ---------- палец
let drag = null; const vybran = new Set(), uzlyVid = [];
const zovPara = d => d.tip === 'chervo' && d.para != null && !!D.chervo && (drag ? drag.ist.has(d.para) : vybran.has(d.para)) && S.doma[d.para].vlad === 1; // тянешь из своей спирали — парная зовёт: туда искры прыгнут мигом
const domPod = (x, y) => { let luch = null, best = 1.25; for (const d of S.doma) { const L = Math.hypot(d.x - x, d.y - y); if (L < best) { best = L; luch = d; } } return luch; };
function otpravit(ist, cel) {
  const takt = !!P.takt && muz.vTakt(); let k = 0, pervyj = null;
  for (const id of ist) if (id !== cel.id && S.doma[id].vlad === 1) { const n = (ON.idet() ? ON.poslat : poslat)(S, P, id, cel.id, takt); if (n) { kolco(S.doma[id].x, S.doma[id].y, takt ? ZOLOTO : CV[1], takt ? 2.4 : 1.6); pervyj = pervyj || S.doma[id]; } k += n; }
  if (!ON.idet()) OT.z('ход', [...ist].join('+') + '→' + cel.id, k ? 'ушло ' + k : 'не ушло', 'партия ' + S.t.toFixed(1) + ' с');
  if (k) { kolco(cel.x, cel.y, BELYJ, 1.8); if (takt) { vsplyv(pervyj.x, pervyj.y + 0.6, TX('pole.v_takt'), 3); vzryv(pervyj.x, pervyj.y, ZOLOTO, 10, 0.9); muz.zvon(12, 0.3, 0.2, 'square'); muz.zvon(14, 0.3, 0.16, 'square', 0.07); vTaktPodryad++; } else { vTaktPodryad = 0; if (!zvukZap('otryad', 0.4)) zvuk('posyl', 400, 900, 0.13, 0.1, 'triangle'); } }
  return k;
}
let vTaktPodryad = 0;
const cv = $('pole');
let bezDrozhi = !!hran('neon_bez_drozhi'); // «Дрожь экрана» выключена в настройках
let tiho = !!hran('neon_tiho'); // звук выключен в окне игрока
const zvukiVkl = () => { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); muz.zapusk(AC); } catch (_) {} } zapisZaranee(); if (AC && AC.state === 'suspended' && !tiho) AC.resume(); if (AC && tiho && AC.state === 'running') AC.suspend(); };
cv.addEventListener('pointerdown', e => {
  zvukiVkl();
  if (S.itog || pauza) return; S.kasaniy++; kasanie(S, S.t); if (mk) MK.kas(MJ, S); const [x, y] = vMir(e.clientX, e.clientY), d = domPod(x, y);
  if (vybran.size && d && !vybran.has(d.id)) { otpravit(vybran, d); vybran.clear(); return; }
  vybran.clear();
  if (d && d.vlad === 1) { drag = { ist: new Set([d.id]), x, y, cel: null, id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} zvuk('vzyal', 660, 880, 0.05, 0.08); }
});
cv.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return; const [x, y] = vMir(e.clientX, e.clientY); drag.x = x; drag.y = y;
  const d = domPod(x, y);
  if (d && d.vlad === 1 && !drag.ist.has(d.id)) { drag.ist.add(d.id); zvuk('vzyal', 660 + drag.ist.size * 90, 880 + drag.ist.size * 90, 0.05, 0.08); }
  drag.cel = d && !(drag.ist.size === 1 && drag.ist.has(d.id)) ? d : null;
});
const otpustil = e => {
  if (!drag || e.pointerId !== drag.id) return; const g = drag; drag = null;
  for (const id of [...g.ist]) if (S.doma[id].vlad !== 1) g.ist.delete(id);
  if (e.type === 'pointercancel' || S.itog) return;
  if (g.cel) otpravit(g.ist, g.cel);
  else { const [x, y] = vMir(e.clientX, e.clientY), d = domPod(x, y); if (d && g.ist.has(d.id)) for (const id of g.ist) vybran.add(id); } // коснулся и отпустил: башня выбрана, следующее касание — цель
};
cv.addEventListener('pointerup', otpustil); cv.addEventListener('pointercancel', otpustil);
// ---------- меню: дом (при запуске и «В меню»), пауза, как играть. Пока меню открыто, партия стоит.
let menuVid = '';
const idet = () => !S.itog && S.t > 0.5, shtraf = () => idet() && S.t > 5 && !tren;
function menu(v) { if (v === 'dom' && vdvoem && !ON.idet()) novaya(); /* вышел из игры с другом — дома снова карта похода */ const e = $('menu'), byl = menuVid, d0 = e.querySelector('#doroga'), bylSk = d0 ? d0.scrollTop : null; menuVid = v; e.className = v ? 'on ' + v : ''; pauza = !!v; const shtorka = !!(P.karta && P.karta.velk && (v === 'uzel' || v === 'vzk' || v === 'igrok' && igrokOtkuda === 'dom')), dfon = (v === 'dom' || v === 'itog') && !!P.pautina || shtorka && !!P.pautina; const tm = document.body.classList.contains('ui2') ? 0.35 : 0, velk = (v === 'dom' || v === 'itog' || shtorka) && P.karta && P.karta.velk; const pz2 = v === 'pauza' && !!(P.karta && P.karta.velk); e.classList.toggle('list', shtorka); e.classList.toggle('pz2', pz2); e.classList.toggle('velk', !!velk); e.style.backgroundSize = dfon ? 'cover' : ''; e.style.backgroundImage = dfon ? `linear-gradient(rgba(5,4,20,${0.25 + tm}), rgba(5,4,20,${0.15 + tm}) 30%, rgba(5,4,20,0.62) 44%, rgba(5,4,20,0.66) 70%, rgba(5,4,20,0.72) 100%), url(${pautFon.kartinka(innerWidth * renderer.getPixelRatio(), innerHeight * renderer.getPixelRatio())})` : ''; if (!v) return; // карта на той же паутине, что и поле
  const N = D.soperniki.spisok.length, kto = sop ? `<p>${idet() ? 'Соперник' : 'Тебя ждёт'}: ${sop.e} <b>${sop.imya}</b>${sop.bezImeni && sop.st <= N ? ' из ' + N : ''}</p><p class="tih">${sop.bezImeni ? '' : `Узел ${sop.st}${sop.st <= N ? ' из ' + N : ''} · `}${zvanie(P.lestnica, sop.st)}${lest.shchit ? ' · 🛡 щит' : ''}${tren ? ' · повтор' : ''}</p>` : seriya ? `<p>Побед подряд: ${seriya}</p>` : '';
  const kn = (k, t, gl) => `<button class="${gl ? 'gl' : 'vtor'}" data-m="${k}">${t}</button>`, rek = hran('neon_rekordy') || {}, r = [lest.rekord > 1 && sop ? 'узел ' + lest.rekord : '', rek.podryad > 1 ? 'побед подряд: ' + rek.podryad : '', rek.vremya ? 'победа за ' + Math.round(rek.vremya) + ' с' : ''].filter(Boolean);
  const dom = () => `<h1>НЕОН</h1><p class="tih nver">версия ${D.versiya}</p>` + (P.put && sop ? doroga() : kto) + (P.kopiya && KP.zvat(lest) && !(P.karta && P.karta.velk) ? KP.priglashenie(kn) : P.kopiya && KP.zvatVernut(lest) ? KP.vernutPlashka(kn) : '') + (r.length ? `<p class="tih rek">Рекорды: ${r.join(' · ')}</p>` : '') + (!idet() && otl() ? kn('otlozh', 'Продолжить', true) : kn('dalshe', idet() ? 'Продолжить' : strazTut() ? TX('karta.v_boj') : 'Играть', true)) + (!P.vzk && P.vyzov && P.lestnica && sop && (lest.rekord || 1) >= P.vyzov.ot ? (() => { const s = sopernik(D.lestnica, D.soperniki.spisok, vyzov(P.vyzov, den()).stupen), v = vz(); return kn('vyzov', `☀️ Вызов дня: ${s.e}${v.vremya ? ` · ✓ ${Math.round(v.vremya)} с` : ''}`); })() : '') + '<button class="vtor ugol" data-m="drug">' + (galki(D.opyty, ruchnye).ui2 ? '' : '👥 ') + 'Вдвоём</button>' + (P.domUgol ? '<button class="vtor ugol lev" data-m="nastr" aria-label="Настройки">⚙</button>' : kn('kak', 'Как играть') + kn('nastr', 'Настройки'));
  const telo = v === 'vzk' ? kartochkaVz(kn) : v === 'itog' ? itogNaKarte(kn) : v === 'igrok' && shtorka ? nastr2() : v === 'igrok' ? '<h1>Настройки</h1>' + oknoIgroka(tiho, false, !!P.kopiya).map(b => kn(b.k, b.t, b.gl)).join('') + (shtorka ? `<p class="tih nver">${TX('karta.versiya', { n: D.versiya })}</p>` : '') : v === 'kopiya' ? KP.okno(kn) : v === 'uzel' ? kartochka(uzelN, kn) : v === 'kak' ? `<h1>Как играть</h1><ol>${D.kak_igrat.map(t => `<li>${t}</li>`).join('')}</ol>` + kn('nazad', 'Понятно', true) + (D.tekst.znachki ? `<p class="tih avt">${D.tekst.znachki.avtory}</p>` : '')
    : v === 'pauza' && pz2 ? pauza2(kn) : v === 'pauza' ? '<h1>Пауза</h1>' + kto + kn('dalshe', 'Продолжить', true) + kn('novaya', 'Начать заново') + (shtraf() ? '<p class="tih">Перезапуск засчитается как поражение</p>' : '') + kn('nastr', 'Настройки') + kn('kak', 'Как играть') + kn('dom', P.itog1 ? 'Карта' : 'В меню') + kn('bag', '🐞 Сообщить об ошибке')
    : dom();
  e.innerHTML = shtorka ? dom() + `<button class="ten" data-m="dom" aria-label="${TX('karta.karta')}"></button><div class="shtorka"><i class="ruchka"></i>${telo}</div>` : telo;
  if (velk) e.querySelectorAll('#doroga .ksp').forEach(r => { const w = r.nextElementSibling.getBBox().width; if (w) r.setAttribute('width', (w + 20).toFixed(1)); }); // плашка сектора по ширине надписи
  if (velk && obzor) queueMicrotask(() => obzorPrim(e.querySelector('#doroga')));
  if (velk && kartaV) { const c = e.querySelector('#doroga canvas'); if (c) KV.volokna(c, kartaV.K, kartaV.G, kartaV, Math.min(2, devicePixelRatio || 1)); }
  if (velk && bylSk != null && !kUzlu && (shtorka || ['uzel', 'vzk', 'igrok'].includes(byl))) { const d = e.querySelector('#doroga'); if (d) { d.scrollTop = bylSk; return; } } // шторка открылась или закрылась — карта стоит, где была
  if (velk) { const d = e.querySelector('#doroga'), g = d && (d.querySelector('g.nov') || d.querySelector('g.tut') || [...d.querySelectorAll('g.moj')].pop()); if (g) { if (kUzlu && bylSk != null) d.scrollTop = bylSk; const top = Math.max(0, g.getBoundingClientRect().top - d.getBoundingClientRect().top + d.scrollTop - d.clientHeight * P.karta.velk.skroll); if (kUzlu) d.scrollTo({ top, behavior: 'smooth' }); else d.scrollTop = top; } } kUzlu = false; } // большая карта открывается на твоём узле
function polosa(pobeda) { // шаг по дороге: полоса ступеней, огонёк игрока прыгает на новую ступень; кнопки при этом работают
  const byl = sop.st, stal = lest.stupen, niz = Math.min(byl, stal), k = P.shag.okno, uz = n => { const s = D.soperniki.spisok[n - 1]; return s ? `<span class="pn${trofei.includes(n) ? ' moj' : ''}${n % P.put.liga === 0 ? ' boss' : ''}${n === stal ? ' sled' : ''}${!pobeda && n === byl ? ' zloj' : ''}${pobeda && n === byl ? ' pal' : ''}"><i>${s.e}</i><small>${n}</small></span>` : ''; };
  let t = ''; for (let n = niz; n < niz + k && n <= NS; n++) t += uz(n); const sl = sopernik(P.lestnica, D.soperniki.spisok, stal), govorit = pobeda ? sl : sop;
  if (pobeda) setTimeout(() => melodiya([784, 1175], 0.08), P.shag.pryzhok_s * 1000);
  return `<div class="polosa" style="--ot:${byl - niz};--do:${stal - niz};--dl:${P.shag.pryzhok_s}s">${t}<em>🔵</em></div><span class="pfr">${pobeda ? 'Дальше' : 'Реванш'}: ${govorit.e} ${govorit.imya}</span>`; }
const zs = s => { const k = stol(D, galki(D.opyty, ruchnye), golosa, s, uchZ()), o = k && D.opyty.find(q => q.k === k); return o ? ' · ' + o.e : ''; };
function doroga(tolkoNov = false) { // путь на главном экране: корона наверху, окно ступеней вокруг твоей, пройденные горят твоим цветом
  const U = P.put, st = lest.stupen, verh = Math.min(NS, Math.max(st + 2, U.okno)), niz = Math.max(1, verh - U.okno + 1), ryad = n => { const s = D.soperniki.spisok[n - 1], moj = trofei.includes(n), b = n % U.liga === 0;
    return `<div class="dr${n === st ? ' tut' : ''}${moj ? ' moj' : ''}${b ? ' boss' : ''}"><i>${s.e}</i><span><b>${s.imya}</b><small>${P.sektora && sektor(P.sektora, n) ? sektor(P.sektora, n).e + ' ' + sektor(P.sektora, n).imya + (s.bezImeni ? '' : ' · ') : ''}${s.bezImeni ? '' : 'узел ' + n}${b ? ' · БОСС' : ''}${zs({ ...s, st: n })}${n === st ? ' · твой бой' : moj ? ' · твоя' : ''}</small></span></div>`; };
  if (P.karta && P.karta.velk) return dorogaV(tolkoNov);
  if (P.karta) { const t = (st > NS && !tolkoNov ? `<p>Галактика твоя. Сеть растёт: узел ${st}.</p>` : '') + kartaSvg(P.karta, D.soperniki.spisok, trofei, st, novTrofej ? novTrofej.st : 0, U.liga, P.zvezdy ? (z => tolkoNov && novTrofej ? { [novTrofej.st]: z[novTrofej.st] } : z)(hran('neon_zvezdy') || {}) : null, tolkoNov ? 0 : vzUzel(), P.sektora ? P.sektora.spisok.map(q => q.imya) : null) + (st <= NS && !P.karta.velk ? ryad(st) : ''); return (trofei.length ? '' : `<p class="tih lor">${U.lor}</p>`) + `<div id="doroga">${t}</div>` + (st <= NS && P.karta.velk && !tolkoNov ? ryad(st) : '') + `<p class="tih">Узлы ${trofei.length}/${NS}${P.zvezdy ? ` · <span class="zvz">★ ${Object.values(hran('neon_zvezdy') || {}).reduce((a, b) => a + b, 0)}</span>/${NS * 3}` : ''} · звание: ${zvanie(P.lestnica, st)}${lest.shchit ? ' · 🛡 щит' : ''}</p>`; }
  let t = st > NS ? `<p>Галактика твоя. Сеть растёт: узел ${st}.</p>` : ''; if (verh < NS) t += ryad(NS) + '<div class="dr3">⋮</div>'; for (let n = verh; n >= niz; n--) t += ryad(n); if (niz > 1) t += '<div class="dr3">⋮</div>';
  return (trofei.length ? '' : `<p class="tih lor">${U.lor}</p>`) + `<div id="doroga">${t}</div><p class="tih">Зажжено узлов: ${trofei.length} из ${NS}${P.zvezdy ? ` · <span class="zvz">★ ${Object.values(hran('neon_zvezdy') || {}).reduce((a, b) => a + b, 0)}</span> из ${NS * 3}` : ''} · ${zvanie(P.lestnica, st)}${lest.shchit ? ' · 🛡 щит' : ''}</p>`; }
let kartaV = null, obzor = false; // obzor — вся сеть на одном экране (Роман 05.12: «и а и б. Можно менять масштаб»)
function obzorPrim(d) { const kv = d && d.querySelector('.kv'); if (!kv) return; d.classList.toggle('obzor', obzor); if (!obzor) { kv.style.transform = kv.style.marginBottom = ''; kv.style.removeProperty('--s'); return; } const h = kv.offsetHeight, s = Math.min(1, (d.clientHeight - 64) / h); kv.style.setProperty('--s', s.toFixed(3)); kv.style.transform = `scale(${s.toFixed(3)})`; kv.style.marginBottom = -(h * (1 - s)).toFixed(0) + 'px'; kv.querySelectorAll('.ksi').forEach(t => { t.style.transform = `translateX(${(78 / s).toFixed(0)}px)`; t.style.fontSize = (15 / s).toFixed(0) + 'px'; t.style.strokeWidth = (4 / s).toFixed(0) + 'px'; }); d.scrollTop = 0; }
function obzorK(y) { obzor = false; menu('dom'); const d = $('menu').querySelector('#doroga'), kv = d && d.querySelector('.kv'); if (kv && y != null) { d.scrollTop = Math.max(0, y * kv.offsetHeight - d.clientHeight / 2); d.classList.add('vplyv'); setTimeout(() => d.classList.remove('vplyv'), 500); } } // из обзора — к месту касания // большая карта: что нарисовано, чтобы после вставки в страницу дорисовать волокна
function dorogaV(tolkoNov) { const Sk = P.sektora, K = { ...P.karta, sk: Sk }, st = lest.stupen, G = KV.graf(K, Sk, NS), cur = st <= NS ? KV.tekushchie(Sk, st, vetki) : [], zv = P.zvezdy ? hran('neon_zvezdy') || {} : null, nov = novTrofej ? novTrofej.st : 0, z = zv ? Object.values(zv).reduce((a, b) => a + b, 0) : 0, rek = lest.rekord || 1;
  const imZ = k => { const o = k && D.opyty.find(q => q.k === k); return o ? o.imya : ''; }, zakony = {}; for (const u of G.uz) if ((u.st - 1) % Sk.po === 1 && Sk.spisok[u.n - 1].dikaya) zakony[u.id] = imZ(u.dik ? Sk.spisok[u.n - 1].dikaya.zakon : Sk.spisok[u.n - 1].zakon); // у развилки — погода каждой нити
  kartaV = { K, G, lit: trofei.slice(), cur, vetki, st, rekord: rek };
  return (trofei.length ? '' : `<p class="tih lor">${P.put.lor}</p>`) + `<div id="doroga"><div class="kv"><canvas></canvas>${KV.kartaSvg2(K, G, Sk.spisok.map(q => q.imya), { lit: trofei, cur, nov, zv, vz: tolkoNov ? 0 : vzUzel(), vetki, st, rekord: rek, zakony, straz: TX('karta.straz'), ty: TX('karta.ty'), dalee: TX('karta.dalee') })}</div></div>`
    + (st <= NS && !tolkoNov ? kartochkaNiz(cur) : '') + (tolkoNov ? '' : `<button class="vtor obzk" data-m="obzor">${ik({ z: D.tekst.znachki[obzor ? 'blizhe' : 'obzor'], e: '' })}<span>${TX(obzor ? 'karta.blizhe' : 'karta.obzor')}</span></button>`) + (`<div class="schet"><b>★ ${z}</b><small>/${G.uz.length * 3}</small></div>`); }
const strazTut = () => !!(document.body.classList.contains('ui2') && P.sektora && P.lestnica && lest.stupen < NS && (blk ? blk.boss : boss(P, lest.stupen, NS)));
const blokTut = () => blk && !blk.boss && document.body.classList.contains('ui2') ? blk : null; // твой бой — уровень блока (галочка blok5)
const uzBoi = u => u < 3 ? { k: u, iz: 3 } : { k: u - 3, iz: 2 }; // блок идёт по двум узлам карты: на первом 3 боя, на втором 2 — на экране считаем бои своего узла, номер как на карте
const ur5 = (u, nov) => { const { k, iz } = uzBoi(u); return `<span class="ur5">${[...Array(iz)].map((_, i) => `<i class="${i < k ? 'da' : i === k ? 'tut' : ''}${nov && i === k - 1 ? ' svezh' : ''}"></i>`).join('')}</span>`; }; // точки боёв твоего узла: выигранные горят, твой пульсирует
function strazOtkroet(st, kl = 'karta.otkroet') { const s2 = sektor(P.sektora, st + 1), o = s2 && s2.zakon && D.opyty.find(q => q.k === s2.zakon); return s2 ? TX(kl, { s: s2.imya }) + (o ? ' · ' + o.imya : '') : ''; } // что откроет победа над стражем: следующий сектор и его погода
function kartochkaNiz(cur) { const Sk = P.sektora, id = cur.length > 1 ? 0 : cur[0], st = KV.dikSt(Sk, cur[0]), sk = sektor(Sk, st), zk = id > 100 ? KV.dikZakon(Sk, id) : sk && sk.zakon, o = zk && D.opyty.find(q => q.k === zk); // твой бой внизу карты: номер, сектор, погода
  const zs = cur.length === 1 && strazTut(), bt = cur.length === 1 && blokTut(); return `<div class="dr tut kn2${cur.length > 1 ? ' vilka' : ''}${zs ? ' straz' : ''}${bt ? ' blk' : ''}"><span class="nom">${st}</span><span><b>${zs ? TX('karta.straz_t', { s: sk.imya }) : bt ? TX('karta.uzel_boj', { n: st, k: uzBoi(bt.uroven).k, iz: uzBoi(bt.uroven).iz }) : TX('karta.uzel', { n: st })}</b><small>${cur.length > 1 ? TX('karta.vyberi') : zs ? strazOtkroet(st) : (bt ? ur5(bt.uroven) : '') + (bt ? [TX('karta.zazhgut', { n: uzBoi(bt.uroven).iz })] : [sk && sk.imya, o && o.imya]).filter(Boolean).join(' · ')}</small></span></div>`; }
function kartochkaV(n, kn) { // карточка узла большой карты: развилка — «Идти этой нитью», твой бой — «Играть», зажжённый — «Переиграть», спящий в пройденном секторе — «Зажечь ★»
  const Sk = P.sektora, st = KV.dikSt(Sk, n), sk = sektor(Sk, st), zk = n > 100 ? KV.dikZakon(Sk, n) : sk && sk.zakon, o = zk && D.opyty.find(q => q.k === zk), zv = (hran('neon_zvezdy') || {})[n] || 0, moj = trofei.includes(n), cur = st <= NS ? KV.tekushchie(Sk, lest.stupen, vetki) : [], tut = cur.includes(n);
  const zam = !tut && !moj && !KV.otkryt(Sk, n, lest.rekord || 1); return (zam ? `<p class="zam">${ik({ z: D.tekst.znachki.zamok, e: '' })}</p>` : '') + `<h1>${tut && cur.length === 1 && strazTut() ? TX('karta.straz_t', { s: sk.imya }) : tut && cur.length === 1 && blokTut() ? TX('karta.uzel_boj', { n: st, k: uzBoi(blk.uroven).k, iz: uzBoi(blk.uroven).iz }) : TX('karta.uzel', { n: st })}</h1>${tut && cur.length === 1 && blokTut() ? ur5(blk.uroven) : ''}<p class="tih">${[sk && sk.imya, o && o.imya, n > 100 && TX('karta.dikaya')].filter(Boolean).join(' · ')}</p>` + (P.zvezdy && moj ? `<p class="zv">${zvStroka(zv)}</p>` : '')
    + (tut && cur.length > 1 ? kn('vetka', TX('karta.vybrat'), true) : tut ? (strazTut() ? `<p class="otkr">${strazOtkroet(st)}</p>` : '') + kn('dalshe', TX(strazTut() ? 'karta.v_boj' : 'karta.igrat'), true) : moj ? kn('pere', TX('karta.pere'), true) : KV.otkryt(Sk, n, lest.rekord || 1) ? kn('pere', TX('karta.zazhech'), true)
    : `<p class="tih">${st > lest.stupen ? TX('karta.zakryt', { n: st - 1 }) : TX('karta.posle_bossa', { n: Math.ceil(st / Sk.po) * Sk.po })}</p>` + kn('kuzlu', TX('karta.k_uzlu', { n: Math.min(lest.stupen, NS) }), true)) + (tut || moj || KV.otkryt(Sk, n, lest.rekord || 1) ? kn('dom', TX('karta.karta')) : ''); } // спящий узел: главная кнопка везёт карту к твоему бою (эскиз 4)
let kUzlu = false; // «К узлу N»: карта плавно едет от спящего узла к твоему бою
let itogK = null; // итог победы на карте: строки и кнопки
const uzelVremya = () => { const t = Math.floor(S.t), mm = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`, n = sop ? (partiya.uzel ? KV.dikSt(P.sektora, partiya.uzel) : sop.st) : 0; return n ? TX('pauza.uzel', { n, t: mm }) : mm; }; // «Узел 10 · 0:47»
function pauza2(kn) { // пауза большой карты (эскиз 5): поле замерло и размыто, шторка снизу — Продолжить, Заново, Карта; мелко звук и ошибка
  return `<div class="shtorka"><i class="ruchka"></i><h1>${TX('pauza.pauza')}</h1><p class="tih">${uzelVremya()}</p>` + kn('dalshe', TX('pauza.prodolzhit'), true) + kn('novaya', TX('pauza.zanovo')) + (shtraf() ? `<p class="tih">${TX('pauza.shtraf')}</p>` : '') + kn('dom', TX('karta.karta'))
    + `<div class="mel">${[['zvukp', TX(tiho ? 'pauza.zvuk_vykl' : 'pauza.zvuk_vkl')], ['bag', TX('pauza.bag')]].map(([k, x]) => `<button class="ssyl" data-m="${k}">${x}</button>`).join('')}</div></div>`; }
function itogNaKarte(kn) { const { l1, l2, zvs, kn: K } = itogK; // звёзды падают на узел, нить растёт к следующему, «Дальше ›» сразу в бой
  if (P.karta.velk) { const n = novTrofej ? novTrofej.nomer || novTrofej.st : sop.st, z = novZv && P.zvezdy ? novZv.n : 0, fin = novTrofej && novTrofej.st === NS && P.put; // победа большой карты (эскиз 6): «Узел 10 зажжён», три звезды по одной, время, «Дальше ›»
    const sp = novTrofej && !fin && P.sektora && document.body.classList.contains('ui2') && (blk ? blokChto === 'boss' : boss(P, novTrofej.st, NS)) ? sektor(P.sektora, novTrofej.st) : null, bv = !sp && blk && document.body.classList.contains('ui2') && ['uroven', 'uzel', 'blok'].includes(blokChto) ? blokChto : '', sled = bv === 'blok' || bv === 'uzel' ? (blk.boss ? TX('itog.dalshe_straz', { s: sektor(P.sektora, BL.stupen(blk)).imya }) : TX('itog.dalshe_uzel', { n: BL.stupen(blk) })) : sp && blk ? TX('itog.dalshe_uzel', { n: BL.stupen(blk) }) : ''; // блок: «Уровень 2 из 5», полоска; блок зажжён — объявление следующего блока или стража // страж пал: ворота гаснут, открыт новый сектор (момент босса, шаг 7а)
    return doroga(true) + `<div class="pob2${sp ? ' straz' : ''}"><h1 class="pob">${sp ? TX('itog.straz_pal', { s: sp.imya }) : bv === 'uroven' ? TX('itog.boj_ok', uzBoi(blk.uroven)) : TX(novTrofej ? 'itog.zazhzhen' : 'pobeda.vzyat', { n })}</h1>` + (sp ? `<p class="otkr">${strazOtkroet(novTrofej.st, 'itog.otkryt')}</p>` : '') + (bv === 'uroven' ? ur5(blk.uroven, true) : '') + (novZv && P.zvezdy ? `<div class="zv3">${[0, 1, 2].map(i => `<span class="slot"><i class="${i < z ? 'da' : ''}" style="animation-delay:${(0.5 + i * 0.3).toFixed(1)}s">★</i></span>`).join('')}</div>` + (z > novZv.bylo ? `<i class="zvlet" data-g="${z - novZv.bylo}">+${z - novZv.bylo} ★</i>` : '') : '')
      + (sled ? `<p class="sled">${sled}</p>` : '') + `<p class="tih">${fin ? P.put.final : novZvanie ? TX('pobeda.zvanie', { z: novZvanie }) : TX('itog.vremya', { t: Math.round(S.t) }) + (novZv && novZv.sred != null ? ' · ' + TX('itog.blok_sred', { n: novZv.blok, s: String(novZv.sred).replace('.', ',') }) : '') + (z && z < 3 ? ' · ' + [novZv.bez_poter ? '' : '☆ ' + TX('itog.zv_bez_poter'), novZv.bystro ? '' : '☆ ' + TX(novZv.tretya.k, novZv.tretya)].filter(Boolean).join(' · ') : '')}</p>`
      + kn('dalshe', K.gl.t, true) + K.vtor.filter(b => b.k === 'pere').map(() => kn('pere', TX('pobeda.esche'))).join('') + (P.kopiya && KP.zvat(lest) ? naekKak ? KP.priglashenie(kn) : `<p class="tih naek1">${TX('pobeda.naekran')}<button class="ssyl" data-m="naekran_kak">${TX('pobeda.kak')}</button></p>` : '') + '</div>'; }
  return `<h1 class="pob">${$('ktitul').textContent}</h1>` + (l1 ? `<p class="itg">${zvs ? l1.replace(zvs + ' · ', `<span class="zv">${zvs}</span> `) : l1}</p>` : '') + (l2 ? `<p class="tih">${l2}</p>` : '') + doroga(true) + kn('dalshe', K.gl.t, true) + K.vtor.filter(b => b.k === 'pere').map(b => kn('pere', b.t)).join('') + (P.karta.velk && P.kopiya && KP.zvat(lest) ? KP.priglashenie(kn) : ''); }
function vShtorke(h) { if (!(P.karta && P.karta.velk)) return false; const e = $('menu'), bylSk = (e.querySelector('#doroga') || {}).scrollTop; // окно «Вдвоём» шторкой поверх большой карты
  menu('dom'); e.classList.add('list', 'drug'); e.insertAdjacentHTML('beforeend', `<button class="ten" data-m="d_otmena" aria-label="${TX('karta.karta')}"></button><div class="shtorka"><i class="ruchka"></i>${h}</div>`); const d = e.querySelector('#doroga'); if (d && bylSk != null) d.scrollTop = bylSk; return true; }
function nastr2() { // настройки шторкой (эскиз 9): звук и дрожь переключателями, ссылки строками, сброс розовым, номер версии мелко
  const per = (k, t, vkl) => `<button class="ryadn" data-m="${k}" role="switch" aria-checked="${vkl}"><span>${t}</span><i class="tumb${vkl ? ' on' : ''}"></i></button>`, str = (k, t) => `<button class="ryadn" data-m="${k}"><span>${t}</span><b>›</b></button>`;
  return `<h1>${TX('nastr.zagolovok')}</h1><div class="spisn">` + per('zvuk', TX('nastr.zvuk'), !tiho) + per('drozh', TX('nastr.drozh'), !bezDrozhi) + str('kak', TX('nastr.kak')) + (P.kopiya ? str('kopiya', TX('nastr.perenos')) : '') + str('bag', TX('nastr.bag')) + str('obnovit', TX('nastr.obnovit'))
    + `<button class="ryadn sbros" data-m="sbros"><span>${TX('nastr.sbros')}</span></button></div><p class="tih nver">${$('ver').textContent || TX('karta.versiya', { n: D.versiya })}</p>`; } // номер и коммит сборки — в настройках (на поле ui2 прячет)
async function obnovit() { try { if (window.caches) for (const k of await caches.keys()) await caches.delete(k); if (navigator.serviceWorker) for (const r of await navigator.serviceWorker.getRegistrations()) await r.update().catch(() => {}); await fetch(location.pathname, { cache: 'reload' }); await fetch('neon.json', { cache: 'reload' }); } catch (_) {} location.reload(); } // «Обновить игру» (Роман 05.12: «Добавь просто кнопку обновиться ! В настройки»)
async function proverkaVersii() { try { const n = (await (await fetch('neon.json?t=' + Date.now(), { cache: 'no-store' })).json()).versiya; if (!(n > D.versiya) || $('novver') || document.body.dataset.obnov) return; const e = document.createElement('div'); e.id = 'novver'; e.innerHTML = `<span>${TX('obnov.est', { n })}</span><button data-m="obnovit">${TX('obnov.knopka')}</button>`; e.querySelector('button').onclick = obnovit; document.body.appendChild(e); } catch (_) {} } // плашка «Вышел Неон N» (Роман 05.12: «И уведомление что вышла новая версия»)
if (!Q.get('bot')) { setTimeout(proverkaVersii, 4000); setInterval(proverkaVersii, D.tekst.obnov.proverka_min * 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) proverkaVersii(); }); }
function zvLet() { const c = $('menu').querySelector('.schet b'), l = $('menu').querySelector('.zvlet'); if (!c || !l) return; const g = +l.dataset.g, z = parseInt(c.textContent.replace(/\D/g, ''), 10); c.textContent = '★ ' + (z - g); setTimeout(() => { if (!c.isConnected) return; c.textContent = '★ ' + z; c.parentNode.classList.add('bump'); }, 2350); } // новые звёзды улетают в счёт наверху, счёт прибавляет
const sovet = () => { const T = D.tekst.sovet, n = +(hran('neon_sovet') || 0); if (S.t < T.rano_s) return T.rano; hran('neon_sovet', n + 1); return T.obshchie[n % T.obshchie.length]; }; // совет на поражении: быстро сгорел — про защиту Ядра, иначе по очереди
let sildA = '', sildB = '';
const ik = x => { const Z = D.tekst.znachki; return !x ? '' : document.body.classList.contains('ui2') && Z && x.z ? `<var class="ik" style="--ik:url(${Z.papka}${x.z[0]}.svg);--c:${x.z[1]};--sv:${Z.svet}px"><var></var></var>` : x.e; }; // значок закона файлом из ik/ (game-icons.net) вместо эмодзи; без ui2 — прежнее эмодзи
let naekKak = false; // «Как?» у строки «Поставь на экран Домой» раскрывает подсказку
let menuOtkuda = 'dom', uzelN = 0, igrokOtkuda = 'dom', labT = 0;
$('menu').addEventListener('pointerdown', e => { if (P.lab && e.target.closest('.nver')) labT = setTimeout(pokazatOpyty, P.lab.derzhat_ms); }); // лаборатория: долгое нажатие на номер версии
for (const t of ['pointerup', 'pointerleave', 'pointercancel']) $('menu').addEventListener(t, () => clearTimeout(labT));
function kartochka(n, kn) { // карточка узла по касанию на карте: зажжённый — «Переиграть ★», текущий — «Играть», будущий — без кнопки
  if (P.karta && P.karta.velk) return kartochkaV(n, kn);
  const s = D.soperniki.spisok[n - 1], sk = P.sektora && sektor(P.sektora, n), zv = (hran('neon_zvezdy') || {})[n] || 0, moj = trofei.includes(n);
  return `<h1>${s.e} ${s.imya}</h1><p class="tih">${sk ? sk.e + ' ' + sk.imya + (s.bezImeni ? '' : ' · ') : ''}${s.bezImeni ? '' : 'узел ' + n}</p>` + (P.zvezdy && moj ? `<p class="zv">${zvStroka(zv)}</p>` + (zv < 3 ? `<p class="tih">Звёзды: зажги · без потерь · за ${zvezdyZa(P.zvezdy, sk ? sk.n : 1, 0, 0).norma} с</p>` : '') : '')
    + (moj ? kn('pere', 'Переиграть ★', true) : n === lest.stupen ? kn('dalshe', 'Играть', true) : '<p class="tih">Узел ещё не открыт: зажги прежние</p>') + kn('dom', 'Карта'); }
const uzelPod = e => { let best = null, bd = (P.pere || P.vzk).kasanie_px; for (const g of $('menu').querySelectorAll('#karta g[data-n], #karta g[data-vz]')) { const r = g.getBoundingClientRect(), d = Math.hypot(r.x + r.width / 2 - e.clientX, r.y + r.height / 2 - e.clientY); if (d < bd) { bd = d; best = g; } } return best; }; // ближайший к пальцу узел или солнце вызова дня
const vzUzel = () => P.vzk && P.vyzov && P.lestnica && (lest.rekord || 1) >= P.vyzov.ot ? vyzov(P.vyzov, den()).stupen : 0; // вызов дня вспыхивает на карте солнцем
function kartochkaVz(kn) { const s = D.soperniki.spisok[vzUzel() - 1], v = vz(); return `<h1>☀️ Вызов дня</h1><p>${s.e} <b>${s.imya}</b></p><p class="tih">Расклад один на весь день: бей своё время. Карта и победы подряд от него не меняются.</p>` + (v.vremya ? `<p class="zvv">✓ Твоё лучшее сегодня: ${Math.round(v.vremya)} с</p>` : '') + kn('vyzov', 'Принять вызов', true) + kn('dom', 'Карта'); }
{ let shch0 = 0; const ras = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); // щипок на карте: свести пальцы — вся сеть, развести — свой сектор
  $('menu').addEventListener('touchstart', e => { shch0 = e.touches.length === 2 && menuVid === 'dom' && e.target.closest('#doroga') ? ras(e.touches) : 0; }, { passive: true });
  $('menu').addEventListener('touchmove', e => { if (!shch0 || e.touches.length !== 2) return; const k = ras(e.touches) / shch0; if (k < P.karta.velk.shchipok[0] && !obzor) { shch0 = 0; obzor = true; menu('dom'); } else if (k > P.karta.velk.shchipok[1] && obzor) { shch0 = 0; obzorK(0.5); } }, { passive: true }); }
$('menu').addEventListener('click', e => { const b = e.target.closest('button'), k = b && b.dataset.m; if (!k && obzor && menuVid === 'dom' && !b) { const kv = e.target.closest('#doroga .kv'); if (kv) { const r = kv.getBoundingClientRect(); obzorK((e.clientY - r.top) / r.height); } return; } if (k === 'obzor') { zvukiVkl(); if (obzor) { obzorK(null); return; } obzor = true; menu('dom'); return; } if (!k) { const g = !b && menuVid === 'dom' && (P.pere || P.vzk) && P.karta && uzelPod(e); if (g && g.dataset.vz) { zvukiVkl(); menu('vzk'); } else if (g && P.pere) { zvukiVkl(); uzelN = +g.dataset.n; menu('uzel'); } return; } zvukiVkl();
  if (k === 'dalshe') { if (S.itog) { dopisatEsche(); novaya(); } menu(''); } else if (k === 'novaya') { if (shtraf() && b.dataset.da !== '1') { b.dataset.da = '1'; b.textContent = 'Точно? Засчитаю поражение'; return; } sdatsya(); novaya(); menu(''); } else if (k === 'nastr') { if (P.lab) { igrokOtkuda = menuVid; menu('igrok'); } else pokazatOpyty(); } else if (k === 'zvuk') { tiho = !tiho; hran('neon_tiho', tiho); zvukiVkl(); menu('igrok'); } else if (k === 'drozh') { bezDrozhi = !bezDrozhi; hran('neon_bez_drozhi', bezDrozhi); menu('igrok'); } else if (k === 'zvukp') { tiho = !tiho; hran('neon_tiho', tiho); zvukiVkl(); menu('pauza'); } else if (k === 'zakr') menu(igrokOtkuda);
  else if (k === 'obnovit') { b.disabled = true; obnovit(); } else if (k === 'sbros') { if (b.dataset.da !== '1') { b.dataset.da = '1'; b.textContent = oknoIgroka(tiho, true)[2].t; return; } sbrosit(); novaya(); menu('dom'); } else if (k === 'pere') { if (otlozhit()) { nachatPere(uzelN); menu(''); return; } if (shtraf() && b.dataset.da !== '1') { b.dataset.da = '1'; b.textContent = 'Точно? Партии засчитаю поражение'; return; } sdatsya(); nachatPere(uzelN); menu(''); } else if (k === 'vetka') { const sk = sektor(P.sektora, lest.stupen); if (sk) { vetki[sk.n] = uzelN > 100 ? 'd' : 's'; hran('neon_vetki', vetki); } novaya(); menu(''); } else if (k === 'vyzov') { if (otlozhit()) { nachatVyzov(); menu(''); return; } if (shtraf() && b.dataset.da !== '1') { b.dataset.da = '1'; b.textContent = 'Точно? Партии засчитаю поражение'; return; } sdatsya(); nachatVyzov(); menu(''); }
  else if (k === 'kak') { menuOtkuda = menuVid; menu('kak'); } else if (k === 'nazad') menu(menuOtkuda); else if (k === 'drug') ON.menu(); else if (k === 'bag') otchet(b); else if (k === 'dom') menu('dom'); else if (k === 'kuzlu') { kUzlu = true; menu('dom'); } else if (k === 'otlozh') { const sn = otl(); localStorage.removeItem('neon_otlozh'); const sS = sn && vernut(sn, rng, semya++, D.sohr.srok_ch); novaya(sS ? { ...sn.partiya, sohrS: sS } : null); menu(''); }
  // открыл «Перенос» — копия уходит сразу, код рабочий уже сейчас
  else if (k === 'kopiya') { if (P.kopiya) KP.sohranit(); menu('kopiya'); } else if (k === 'kop_nazad') menu('igrok'); else if (k === 'vernut_net') { KP.neVernut(); menu('dom'); } else if (k === 'naekran_kak') { naekKak = true; menu('itog'); } else if (k === 'naekran_net') { KP.pozzhe(); menu('dom'); } else if (k === 'naekran_da') KP.postavit().then(() => menu('dom'));
  else if (k === 'kop_kopir') navigator.clipboard.writeText(KP.kod()).then(() => { b.textContent = 'Код скопирован'; }).catch(() => {});
  else if (k === 'kop_ssylka') { const u = KP.ssylka(); (navigator.share ? navigator.share({ title: 'Неон: мой прогресс', url: u }) : navigator.clipboard.writeText(u).then(() => { b.textContent = 'Ссылка скопирована'; })).catch(() => {}); }
  else if (k === 'kop_vvod') { const st = $('kopsost'); st.textContent = 'Ищу копию…'; KP.zabrat($('kopkod').value, r => { st.textContent = r === 'ok' ? 'Готово, открываю…' : r === 'kod' ? 'В коде 12 знаков — проверь' : 'Копии с таким кодом нет или нет сети'; if (r === 'ok') setTimeout(() => location.reload(), 600); }); } });
async function otchet(b) { // «Сообщить об ошибке»: снимок экрана, события обоих игроков на общем времени, последние партии — одним нажатием в чат
  b.textContent = 'Собираю отчёт…'; renderer.render(scene, cam); const sn = renderer.domElement.toDataURL('image/png'), drug = await ON.zhurnalDruga();
  const t = OT.tekst([`Экран: ${menuVid || 'партия'}, окно ${innerWidth}×${innerHeight}, партия ${S.itog ? 'окончена' : Math.round(S.t) + ' с'}${sop ? ', узел ' + sop.st : ''}${zakon ? ', закон ' + zakon.k : ''}`, 'Галочки: ' + Object.keys(vkl).filter(k => vkl[k]).join(' '), ...ON.shapka()], drug,
    zhurnalTekst(hran('neon_zhurnal') || [], 10, $('ver').textContent)); // журнал партий (Неон 50) — последние 10 строк
  window.__neon.otchet = t; const r = await OT.otdat(t, sn);
  b.textContent = { podelilsya: 'Отчёт отправлен — спасибо!', skopirovano: 'Отчёт скопирован — вставь в чат', otmena: '🐞 Сообщить об ошибке', net: 'Отчёт на экране — скопируй его' }[r]; }
function sdatsya() { if (shtraf()) { if (mk && !tren) { mkSost = MK.posle(MJ, mkSost, { pobeda: false, minDol: nt.minDol, maxDol: nt.maxDol, x: mk.x, b: mk.b }, S); hran('neon_merka', mkSost); } if (nt && !tren && nt.umno && !nt.mk) { ntSost = NT.posle(NJ, ntSost, false, nt.minDol, { maxDol: nt.maxDol, t: S.t, umno: true }); hran('neon_natyag', ntSost); } seriya = 0; localStorage.setItem('neon_seriya', 0); if (blk && !tren) blokItog(BL.posle(blk, false), false); else itogLestnicy(false); zapisat(true); } else if (S.itog) dopisatEsche(); } // бросил партию после пятой секунды — поражение на лестнице
$('pz').addEventListener('click', () => { if (!S.itog) menu('pauza'); });
$('povtor').addEventListener('click', e => { dopisatEsche(); if (e.currentTarget.dataset.k === 'pere') nachatPere(partiya.stupen); else novaya({ ...partiya, povtor: 1 }); });
$('ktext').addEventListener('click', async e => { const b = e.target.closest('#hvast'); if (!b) return; const t = `Неон, вызов дня: ${sop.e} ${sop.imya} взят за ${Math.round(vz().vremya)} с. Побей: ${location.origin}${location.pathname}`; let ok = false;
  try { await navigator.clipboard.writeText(t); ok = true; } catch (_) { try { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); ok = document.execCommand('copy'); a.remove(); } catch (_) {} } b.textContent = ok ? 'Скопировано! Вставь другу' : 'Не скопировалось'; window.__neon.hvast = t; }); $('vmenu').addEventListener('click', () => menu('dom'));
// Отложенная партия (галочка otlozh): вызов дня или переигровка узла посреди партии похода не сдают её — она ждёт, на карте «Продолжить».
const otl = () => P.otlozh && P.sohr && hran('neon_otlozh'), otlozhit = () => { if (!P.otlozh || !P.sohr || !shtraf() || !partiya || partiya.vyzov || partiya.pere || ON.idet()) return false; hran('neon_otlozh', snimok(S, partiya)); localStorage.removeItem('neon_sohr'); return true; };
const sohranit = () => { if (P.sohr && idet() && !ON.idet() && !Q.get('bot')) hran('neon_sohr', snimok(S, partiya)); }; // партия ждёт, даже если игру закрыли
setInterval(sohranit, 2000); window.addEventListener('pagehide', sohranit);
document.addEventListener('visibilitychange', () => { if (document.hidden) sohranit(); if (document.hidden && !pauza && idet()) menu('pauza'); }); // свернул игру — партия ждёт на паузе
let sbrosT = 0; const sbrosTekst = () => { $('osbros').textContent = chas < sbrosT ? 'Точно? Нажми ещё раз' : 'Сбросить прогресс'; };
function sbrosit() { ntSost = null; mkSost = null; blk = null; for (const k of ['neon_blok', 'neon_merka', 'neon_otlozh', 'neon_lestnica', 'neon_seriya', 'neon_rekordy', 'neon_slava', 'neon_natyag', 'neon_natyag_ist', 'neon_zvezdy', 'neon_vetki']) localStorage.removeItem(k); vetki = {}; trofei.length = 0; hran('neon_trofei', trofei); lest = { stupen: 1, podryad: 0, shchit: false, rekord: 1 }; seriya = 0; for (const k in videl) delete videl[k]; localStorage.removeItem('neon_sohr'); }
$('osbros').addEventListener('click', () => { if (chas >= sbrosT) { sbrosT = chas + 4; sbrosTekst(); setTimeout(sbrosTekst, 4100); return; } sbrosT = 0; sbrosit();
  galkiPomenyal = true; sbrosTekst(); $('ostatus').textContent = 'Прогресс сброшен: снова узел 1, рекорды с нуля. Галочки и голоса на месте.'; });
$('esche').addEventListener('click', e => { dopisatEsche(); const k = e.currentTarget.dataset.k; // «Реванш» на том же поле и том же узле засчитывается как обычная партия; в блоке — тот же уровень блока (свою партию блок держит сам)
  if (k === 'povtor') partiya.pere ? nachatPere(partiya.stupen) : novaya(partiya); else if (k === 'revansh' && P.pere && sop && !partiya.vyzov && !blk) { lest.stupen = partiya.stupen; hran('neon_lestnica', lest); novaya({ ...partiya }); } else novaya(); }); // реванш возвращает на проигранный узел
$('ostat').addEventListener('click', pokazatOpyty); $('ostat2').addEventListener('click', pokazatOpyty);
$('ozakr').addEventListener('click', () => { $('opyty').classList.remove('on'); pauza = !!menuVid; if (galkiPomenyal) { galkiPomenyal = false; if (!S.itog && S.t > 5) zapisat(true); const dom = menuVid === 'dom'; novaya(); menu(dom ? 'dom' : ''); } else if (menuVid) menu(menuVid); }); // сменил галочку — сразу новая партия с новыми правилами, ступень и серия не страдают
let galkiPomenyal = false;
$('onov').addEventListener('click', e => { const b = e.target.closest('button'), k = b && b.dataset.k; if (b && b.dataset.n) { postavitNabor(D, ruchnye, b.dataset.n); hran('neon_opyty', ruchnye); galkiPomenyal = true; pokazatOpyty(); return; } if (!k) return;
  if (b.dataset.g) { golosa[k] = golosa[k] === +b.dataset.g ? 0 : +b.dataset.g; hran('neon_golosa', golosa); } else { ruchnye[k] = galki(D.opyty, ruchnye)[k] ? 'vykl' : 'vkl'; hran('neon_opyty', ruchnye); galkiPomenyal = true; }
  $('ostatus').textContent = ''; $('opismo').textContent = ''; pokazatOpyty(); });
$('oslat').addEventListener('click', otpravitGolosa);
$('ozhur').addEventListener('click', () => vKlipbord(zhurnalTekst(hran('neon_zhurnal') || [], P.zhurnal ? P.zhurnal.strok : 300, $('ver').textContent, P.zhurnal && P.zhurnal.uderzh)));
$('sop').addEventListener('pointerdown', () => { if (predst > 0) predst = 0.001; });

// ---------- кадр
let proshl = performance.now(), botIgrok = 1, chas = 0, medlenno = 0, veterVid = 0;
const cvet = new THREE.Color(), tmp = new THREE.Color();
function kadr(now) {
  requestAnimationFrame(kadr); OT.kadr();
  const dtR = Math.min(0.05, (now - proshl) / 1000); proshl = now; chas += dtR; medlenno = Math.max(0, medlenno - dtR);
  if (!pauza && predst <= 0 && !S.itog) partT += dtR; if (P.razgon) { const u = razgon(P.razgon, partT); if (u !== uskor) { uskor = u; const e4 = $('slava'); e4.innerHTML = `<b>⏩ ×${u.toFixed(1)}</b>`; e4.classList.remove('on'); void e4.offsetWidth; e4.classList.add('on'); zvuk('razgon', 400, 1200, 0.25, 0.12, 'sawtooth'); } }
  const dt = dtR * (medlenno > 0 ? 0.3 : 1) * uskor;
  const shagov = +(Q.get('skorost') || 1);
  if (ON.idet()) { S = ON.shag(dtR); sobytiya(); } else for (let i = 0; i < shagov; i++) {
    if (Q.get('bot') && !S.itog) { botIgrok -= dt; if (botIgrok <= 0) { botIgrok = 1.5; botHod(S, P, 1, 0); } }
    if (!pauza && predst <= 0) { shag(S, P, dt); if (nt) NT.shag(nt.mk ? NJm : NJ, nt, S, P, dt); } sobytiya();
  }
  if (predst > 0 && !pauza) { predst -= dtR; if (predst <= 0) { $('sop').classList.remove('on'); replika('vzyal', true); skazat('', (zakon && stolTxt == null ? TX('pole.segodnya', { imya: zakon.imya }) : '') + (sop ? sop.imya + '!' : '')); } }
  if (konecT > 0) { konecT -= dtR; if (konecT <= 0) pokazatKonec(); }
  if (!S.poslano && !S.itog && S.t > 12 && $('podskazka').textContent && !podskazkaT && !$('podskazka').dataset.zov) { $('podskazka').dataset.zov = 1; $('podskazka').textContent = TX('pole.podsk_zov'); }
  if (S.poslano && $('podskazka').textContent && !podskazkaT) { $('podskazka').textContent = P.urok ? P.urok.slovo : P.takt ? TX('pole.podsk_takt') : TX('pole.podsk_yadro'); podskazkaT = chas + 9; }
  if (podskazkaT && chas > podskazkaT && S.obOtschet == null && $('podskazka').dataset.ob !== '1') $('podskazka').style.opacity = 0;
  if (P.cel && !S.itog) { const pd = $('podskazka'), ost = Math.max(0, Math.ceil(P.cel.t_s - S.t)); const Z = D.tekst.znachki, dz = P.cel.tip === 'derzhis'; if (document.body.classList.contains('ui2')) { const ck = dz ? 'derzhis' : 'uspej', h = ik({ z: dz ? Z.derzhis : Z.uspej, e: '' }) + (blk && S.t < D.lestnica.plashka_s ? `<b class="slova">${TX('start.' + ck + '_t')}: ${TX('start.' + ck, { n: P.cel.n, t: P.cel.t_s })}</b>` : dz ? `<span>${TX('pole.derzhis2')}</span><b>${TX('pole.sek', { ost })}</b>` : `<b>${TX('pole.iz', { n: S.zahvatov || 0, iz: P.cel.n })}</b><span>${TX('pole.sek', { ost })}</span>`); if (pd.dataset.h !== h || !pd.firstElementChild) { pd.dataset.h = h; pd.innerHTML = h; } pd.classList.add('cel2'); } else pd.textContent = dz ? TX('pole.derzhis', { ost }) : TX('pole.uspej', { n: S.zahvatov || 0, iz: P.cel.n, ost }); pd.style.opacity = 1; pd.classList.toggle('srochno', ost <= 10); } // «Успей»: счёт и время всегда на виду
  if (S.obOtschet != null) { const pd = $('podskazka'); pd.dataset.ob = '1'; pd.textContent = TX('pole.obmen_skoro', { ost: Math.ceil(S.obOtschet) }); pd.style.opacity = 1; } else if ($('podskazka').dataset.ob === '1') { $('podskazka').dataset.ob = ''; $('podskazka').textContent = ''; podskazkaT = podskazkaT || 1; }

  tryaska = Math.max(0, tryaska - dt * 1.6); if (bezDrozhi) tryaska = 0; tx = (Math.random() - 0.5) * tryaska * 0.5; ty = (Math.random() - 0.5) * tryaska * 0.5;
  cam.position.x = tx; cam.position.y = CY + ty; fon.position.set(0, CY, 0); vspyshka.position.set(0, CY, 0); vspyshka.material.opacity = Math.max(0, vspyshka.material.opacity - dt * 1.4);
  // зарево сторон: чем сильнее сторона, тем больше её света на поле
  const a = sila(S, 1), b = sila(S, 2), dol = a + b ? a / (a + b) : 0.5, hh = H / 2 / U;
  zarevo[1].position.set(0, CY - hh, 0); zarevo[2].position.set(0, CY + hh, 0);
  for (const [k, f] of [[1, dol], [2, 1 - dol]]) { const s = hh * (0.9 + f * 1.5); zarevo[k].scale.set(s * 1.6, s, 1); zarevo[k].material.opacity = 0.16 + f * 0.2 + Math.sin(chas * 1.3 + k) * 0.02; }
  pautFon.obnovit(renderer, P.pautina, chas, dt, W / 2 / U, hh, CY, dol, W * renderer.getPixelRatio(), H * renderer.getPixelRatio(), S); fon.visible = !P.pautina;
  const VV = P.veter && P.veter.vid; veterVid += ((P.veter && S.veter || 0) - veterVid) * Math.min(1, dt * (VV ? VV.povorot : 99)); // ветер виден: звёздная пыль тянется полосами разной длины и яркости по ветру и плавно разворачивается, когда он меняется
  for (const z of zvezdy) { const u = z.userData, sv = Math.abs(veterVid); u.y -= u.v * dt; if (u.y < -10) u.y = 10; if (P.veter) { u.x += veterVid * (1.5 + u.v * 12) * dt; if (u.x > 6) u.x = -6; if (u.x < -6) u.x = 6; } z.position.set(u.x, u.y + CY, 0);
    if (VV && sv > 0.05) { z.rotation.z = veterVid > 0 ? 0 : Math.PI; const dl = 0.45 + (u.f % 1) * 1.1; z.scale.set(u.s * (1 + (VV.dlina - 1) * sv * dl), u.s * VV.tolshchina, 1); z.material.opacity = (VV.yarko * (0.5 + ((u.f * 7) % 1) * 0.6) + 0.15 * Math.sin(chas * 1.5 + u.f)) * Math.min(1, sv * 1.5); } else { z.rotation.z = 0; z.scale.setScalar(u.s); z.material.opacity = 0.25 + 0.25 * Math.sin(chas * 1.5 + u.f); } }

  // песня: что звучит, решает поле
  muz.sost.bashni = S.doma.filter(d => d.vlad === 1).map(d => ({ id: d.id, nota: vid[d.id].nota0 })).sort((p, q) => p.nota - q.nota); muz.sost.dolya = dol; muz.sost.itog = S.itog;
  while (muz.ochered.length && muz.ochered[0].t <= muz.seichas()) { const q = muz.ochered.shift(); if (vid[q.dom]) vid[q.dom].zvonT = 0.22; }
  const faza = muz.faza(), bit = vkl.pesnya || vkl.takt ? Math.exp(-faza * 7) : 0;
  const cel = drag && drag.cel;
  S.doma.forEach((d, i) => {
    const v = vid[i] || vidDoma(d), n = Math.floor(d.n + 1e-6), T = P.doma[d.tip], G = P.delom;
    if (v.chislo !== n || v.vlad !== d.vlad || v.dar !== d.dar) { if (n > v.chislo && v.vlad === d.vlad && d.vlad) { v.tolchok = Math.max(v.tolchok, 0.035); if (G && d.tip === 'korzina' && n < T.potolok && chas - (v.plusT || 0) > G.plus_s) { v.plusT = chas; plus(d); } } v.chislo = n; v.vlad = d.vlad; v.dar = d.dar; if (d.dar) v.metka.innerHTML = ik(D.opyty.find(o => o.k === 'syurpriz') || { e: '🎁' }) + n; else v.metka.textContent = n; v.metka.className = 'metka v' + d.vlad + (d.tip === 'hq' ? ' hq' : P.popkorn ? ' mal' : ''); }
    v.tolchok = Math.max(0, v.tolchok - dt * 1.8); v.zvonT = Math.max(0, v.zvonT - dtR);
    const kip = kipenie(d), KV = kip && P.kipyatok.vid, p = 1 + Math.sin(v.tolchok * 22) * v.tolchok * 0.55 + (kip ? Math.sin(chas * 38 + i) * KV.drozh * kip : 0), r = radius(d) * p, puls = 0.5 + 0.5 * Math.sin(chas * (1.2 + T.rost * 1.6) + i);
    cvet.setHex(CV[d.vlad]); if (kip && Math.random() < dt * KV.puzyri * kip) puzyr(d, r, KV); if (v.zvonT > 0 && d.vlad === 1) cvet.lerp(tmp.setHex(BELYJ), v.zvonT * 3.2); if (d.udar > 0) cvet.lerp(tmp.setHex(BELYJ), 0.5 * Math.abs(Math.sin(chas * 30)));
    v.oreol.position.set(d.x, d.y, 0); v.oreol.scale.setScalar(r * (d.vlad ? 4.4 : 3.2) * (1 + puls * 0.06)); v.oreol.material.color.copy(cvet); if (kip) { v.oreol.material.color.lerp(tmp.setHex(KV.cvet), KV.zhar * kip); v.oreol.scale.multiplyScalar(1 + KV.oreol * kip); } v.oreol.material.opacity = d.vlad ? 0.42 + puls * 0.1 + bit * 0.22 + v.zvonT * 1.2 : 0.2 + bit * 0.05; if (kip) v.oreol.material.opacity = Math.min(1, v.oreol.material.opacity + KV.yarche * kip);
    v.takt.visible = d.vlad === 1 && !S.itog && !!P.takt; if (v.takt.visible) { v.takt.position.set(d.x, d.y, 0); v.takt.scale.setScalar(r * 2.34 * (1 + (1 - faza) * 0.75)); v.takt.material.color.setHex(ZOLOTO); v.takt.material.opacity = faza * faza * 0.5; } // кольцо сжимается к ободу: коснулось — доля
    v.disk.position.set(d.x, d.y, 0); v.disk.scale.setScalar(r * 2); v.disk.material.color.copy(cvet).multiplyScalar(d.vlad ? 0.3 : 0.22); v.disk.material.opacity = 0.96;
    v.obod.position.set(d.x, d.y, 0); v.obod.scale.setScalar(r * 2.34 * (1 + bit * 0.05 + v.zvonT * 0.25)); v.obod.material.color.copy(cvet); v.obod.material.opacity = d.vlad ? 1 : 0.6;
    if (P.neyron) { const t = Tsoma[d.id % 3]; if (v.disk.material.map !== t) { v.disk.material.map = t; v.disk.material.needsUpdate = true; } v.disk.scale.setScalar(r * 2.3); v.disk.rotation.z = chas * 0.06 + d.id; v.disk.material.color.copy(cvet).multiplyScalar(d.vlad ? P.neyron.yarko : P.neyron.yarko_nichej); v.obod.material.opacity *= P.neyron.obod; if (!d.vlad) v.znak.material.opacity = P.neyron.znak_nichej; } // живой узел: тело вместо кружка с ободом
    v.znak.position.set(d.x, d.y + r * 0.36, 0); v.znak.scale.setScalar(r * (d.tip === 'hq' ? 0.8 : 0.62)); v.znak.material.color.copy(cvet).lerp(tmp.setHex(BELYJ), 0.55); v.znak.material.opacity = d.vlad ? 0.95 : 0.6; if (G && d.tip === 'korobok') { const f = (chas * 1.3 + i * 0.37) % 1; v.znak.position.x += (f - 0.5) * r * 0.7; v.znak.material.opacity *= 0.35 + 0.65 * Math.sin(f * Math.PI); } if (d.tip === 'hq') v.znak.rotation.z = Math.sin(chas * 1.1) * 0.12; if (d.tip === 'chervo') { v.znak.position.y = d.y; v.znak.scale.setScalar(r * 1.75); v.znak.material.opacity = d.vlad ? 0.4 : 0.24; v.znak.rotation.z = -chas * (d.vlad ? 1.6 : 0.6); if (zovPara(d)) { v.znak.material.opacity = D.chervo.vid.zov_yarko; v.znak.rotation.z = -chas * D.chervo.vid.zov_vrash; } } // воронка крутится под числом на весь диск
    v.zona.visible = d.tip === 'katushka' && (d.vlad !== 0 || !!G); if (v.zona.visible) { v.zona.position.set(d.x, d.y, 0); v.zona.scale.setScalar(T.radius * 2.34); v.zona.material.color.copy(cvet); v.zona.material.opacity = P.novichku ? (d.strel > 0 ? P.novichku.zona_vystrel : d.vlad ? P.novichku.zona_pokoj : 0) : d.vlad ? 0.1 + (d.strel > 0 ? 0.14 : 0) : 0.1; }
    v.luch.visible = !!G && d.tip === 'katushka' && !window.__bezLucha; if (v.luch.visible) { const a = chas * 6.283 / G.luch_ob_s + i * 2; v.luch.position.set(d.x + Math.cos(a) * T.radius / 2, d.y + Math.sin(a) * T.radius / 2, 0); v.luch.rotation.z = a; const L = G.luch || {}; v.luch.scale.set(T.radius, L.tolshchina ?? 0.5, 1); v.luch.material.color.copy(cvet).lerp(tmp.setHex(BELYJ), L.belee ?? 0); v.luch.material.opacity = d.vlad ? L.yarko ?? 0.55 : L.yarko_nichej ?? 0.3; } // луч маяка длиной в радиус: видно, куда Пушка достаёт
    const vzyat = drag ? drag.ist.has(d.id) && d !== cel : vybran.has(d.id), naCel = cel === d, zov = !naCel && zovPara(d);
    v.kolco.material.opacity = vzyat || naCel || zov ? 1 : 0; v.kolco.material.color.setHex(naCel ? ZOLOTO : zov ? CV[1] : BELYJ); v.kolco.scale.setScalar(r * (naCel ? 3.1 : 2.8) + Math.sin(chas * 8) * (zov ? D.chervo.vid.zov_puls : 0.08)); v.kolco.position.set(d.x, d.y, 0);
    const [px, py] = vPx(d.x, d.y - r * 0.3); v.metka.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-50%) scale(${(1 + v.tolchok * 1.2).toFixed(3)})`;
  });

  // слово у пальца: пока тянешь к башне, над ней её имя и дело
  const sl = $('slovo'); if (cel && P.delom && !S.itog) { const T = P.doma[cel.tip], t = T.imya.toUpperCase() + ' · ' + (cel.vlad === 1 && T.delo_svoj || T.delo); if (sl.textContent !== t) sl.textContent = t; sl.style.display = 'block'; sl.className = 'v' + cel.vlad; } else if (sl.style.display !== 'none') sl.style.display = 'none';

  // воины — искры с хвостом по ходу
  const zhivye = new Set();
  for (const w of S.voiny) {
    zhivye.add(w.id); let m = voinVid.get(w.id);
    if (!m) { m = zapas.pop() || list(Tiskra, 11); m.visible = true; voinVid.set(w.id, m); m.material.color.setHex(CV[w.vlad]).lerp(tmp.setHex(BELYJ), 0.25); }
    const c = S.doma[w.v]; m.position.set(w.x, w.y, 0); m.rotation.z = Math.atan2(c.y - w.y, c.x - w.x); const mer = 1 + 0.25 * Math.sin(chas * 18 + w.id), turbo = P.delom && w.iz === 'korobok', ves = vesVoina(P, w); m.scale.set((turbo ? 1.25 : 0.62) * mer * ves, (turbo ? 0.24 : 0.3) * mer * ves * ves, 1); m.material.color.setHex(CV[w.vlad]).lerp(tmp.setHex(BELYJ), turbo ? 0.6 : 0.25);
  }
  for (const [id, m] of voinVid) if (!zhivye.has(id)) { m.visible = false; zapas.push(m); voinVid.delete(id); }

  // узлы сшибок: два света крутятся друг вокруг друга, размер по числу воинов
  let ui = 0; for (const u of S.uzly || []) for (const k of [1, 2]) { const m = uzlyVid[ui] || (uzlyVid[ui] = list(Tsvet, 11)); ui++; const n = u.kto[k].length, f = chas * 14 + k * Math.PI + u.id, r = 0.12 + 0.03 * Math.sqrt(n); m.visible = true; m.position.set(u.x + Math.cos(f) * r, u.y + Math.sin(f) * r, 0); m.scale.setScalar(0.7 + 0.28 * Math.sqrt(n)); m.material.color.setHex(CV[k]).lerp(tmp.setHex(BELYJ), 0.35); m.material.opacity = 0.95; if (Math.random() < 0.25) vzryv(u.x, u.y, CV[k], 1, 0.5); }
  for (; ui < uzlyVid.length; ui++) uzlyVid[ui].visible = false;

  // луч от пальца, выстрелы, кольца, искры
  let ni = 0;
  if (!S.poslano && !seriya && !drag && !Q.get('bot')) { // показ жеста до первого посыла
    const A = S.doma[0], B = (S.doma.some(d => d.vlad === 0) ? S.doma.filter(d => d.vlad === 0) : S.doma.filter(d => d.vlad !== 1)).sort((p, q) => Math.hypot(p.x - A.x, p.y - A.y) - Math.hypot(q.x - A.x, q.y - A.y))[0], f = Math.min(1, (chas % 1.8) / 1.1), e = f * f * (3 - 2 * f);
    if (!B) palec.visible = false; else { const x = A.x + (B.x - A.x) * e, y = A.y + (B.y - A.y) * e; nit(ni++, A.x, A.y, x, y, BELYJ, 0.3, 0.8); palec.visible = true; palec.position.set(x, y, 0); palec.scale.setScalar(D.vid_nit ? D.vid_nit.palec : 0.9); if (D.vid_nit) palec.material.opacity = Math.min(1, (1 - e) * 4); } // капля гаснет до цифры цели
  } else palec.visible = false;
  if (drag) for (const id of drag.ist) { const d = S.doma[id]; if (d === cel) continue; const kx = cel ? cel.x : drag.x, ky = cel ? cel.y : drag.y; nit(ni++, d.x, d.y, kx, ky, cel ? ZOLOTO : CV[1], 0.34 + Math.sin(chas * 12) * 0.05, 0.95); }
  pautina.obnovit(S, P, chas, pauza ? 0 : dt, CV, radius);
  for (let i = rostki.length - 1; i >= 0; i--) { const f = rostki[i]; f.t += dt; if (f.t > 2.4) { rostki.splice(i, 1); continue; } const k = Math.min(1, f.t / 0.45), g = 1 - Math.pow(1 - k, 3), a = Math.min(1, (2.4 - f.t) / 1.2); nit(ni++, f.x0, f.y0, f.x0 + (f.x1 - f.x0) * g, f.y0 + (f.y1 - f.y0) * g, ZOLOTO, 0.3, 0.9 * a); nit(ni++, f.x0, f.y0, f.x0 + (f.x1 - f.x0) * g, f.y0 + (f.y1 - f.y0) * g, BELYJ, 0.1, a); }
  luchi = luchi.filter(f => (f.t -= dt) > 0); luchi.forEach((f, k) => { const m = luchiM[k] || (luchiM[k] = list(Tluch, 8)), dx = f.x1 - f.x0, dy = f.y1 - f.y0; m.visible = true; m.position.set((f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2, 0); m.rotation.z = Math.atan2(dy, dx); m.scale.set(Math.hypot(dx, dy) * 1.1, 0.3, 1); m.material.color.setHex(f.c).lerp(tmp.setHex(BELYJ), 0.4); m.material.opacity = Math.min(1, f.t / 0.16); }); for (let k = luchi.length; k < luchiM.length; k++) luchiM[k].visible = false; // выстрел Пушки — тот же тонкий луч
  for (; ni < nitki.length; ni++) nitki[ni].visible = false;
  for (const k of kolca) { if (k.t > 0) { k.t -= dt * 2.2; const q = 1 - Math.max(0, k.t), s = 1 + q * (2 - q) * k.r; k.m.scale.setScalar(s); k.m.material.opacity = Math.max(0, k.t); k.m.visible = true; } else k.m.visible = false; }
  for (let i = iskry.length - 1; i >= 0; i--) { const p = iskry[i]; p.t -= dt; if (p.t <= 0) { p.m.visible = false; iskryZapas.push(p); iskry.splice(i, 1); continue; } p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; p.x += p.vx * dt; p.y += p.vy * dt; const q = p.t / p.zh; p.m.position.set(p.x, p.y, 0); p.m.scale.setScalar(p.s * (0.4 + q)); p.m.material.opacity = q; }

  $('dolya').style.width = (dol * 100).toFixed(1) + '%'; if (document.body.classList.contains('ui2')) { const ta = String(Math.round(a)), tb = String(Math.round(b)); if (sildA !== ta || sildB !== tb) { sildA = ta; sildB = tb; $('silA').textContent = ta; $('silB').textContent = tb; } } // ui2: силы числами по краям полосы
  renderer.render(scene, cam);
}
{ const sn = !Q.get('bot') && galki(D.opyty, ruchnye).sohr && hran('neon_sohr'), sS = sn && vernut(sn, rng, semya++, D.sohr.srok_ch); novaya(sS ? { ...sn.partiya, sohrS: sS } : null); } // сохранённая партия: на карте «Продолжить»
if (!Q.get('bot')) menu('dom'); if (/^\d{5}$/.test(Q.get('drug') || '')) ON.voiti(Q.get('drug'), Q.get('b') ? +Q.get('b') : null); else if (!Q.get('bot') && ON.posleObnov()) {} else if (!Q.get('bot') && ON.zapis()) ON.vernutsya(ON.zapis()); // игра вылетела посреди партии с другом — открыл снова и вернулся в неё
fetch('../version.txt').then(r => r.ok ? r.text() : '').then(t => { $('ver').textContent = `Неон ${D.versiya} · ${t.trim().slice(0, 7) || 'проба'}`; }).catch(() => { $('ver').textContent = 'Неон ' + D.versiya; });
requestAnimationFrame(kadr);
