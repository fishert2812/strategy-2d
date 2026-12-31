// main.js — дом-небо: посев пальцем, бой, награда, финал. Модель — nebo.js, свет — vid.js.
import { zagruzit, holst, svet, nota, boj } from '../osnova/osnova.js';
import { Nebo, SEK, ZAZH, ruka, ogran, gaus, rnd } from './nebo.js';
import * as V from './vid.js';
const { mix, pl, zazh, vyh, svet2, zvezda } = V, $ = id => document.getElementById(id);
const I = await zagruzit('a9'), N = Nebo(I), S = N.s, BOI = I.D.boi, H = holst(), X = H.x; document.body.prepend(H.c);
S.duel = S.duel || { ya: I.D.duel.ya, on: I.D.duel.on }; S.bylo = S.bylo || {};
const zv0 = nota, zvuk = (...a) => { if (!S.tiho) zv0(...a); }, drozh = v => { try { !S.tiho && navigator.vibrate && navigator.vibrate(v); } catch (_) { } };
const vr = s => Math.floor(s / 60) + ':' + String(Math.round(s) % 60).padStart(2, '0'), cel = (n, a, b, c) => { const d = n % 10, e = n % 100; return n + ' ' + (d === 1 && e !== 11 ? a : d > 1 && d < 5 && (e < 12 || e > 14) ? b : c); };
const M = { rezh: 'dom', t: 0, B: null, F: null, zag: null, vybor: null, per: null, phi: 0, snim: null, prihod: 0 }, L = {};
let FON, Z, prizrak = null;
const vstup = () => I.projden() && !S.final, G = o => S.final ? V.vGal(L, o.gx, o.gy, 1, M.phi) : [L.cx + o.x * L.R, L.cy + o.y * L.R];
const kolN = () => vstup() ? (S.iskry.length ? Math.max(0, ...S.iskry.slice(-6).map(q => typeof q.b === 'number' ? q.b + 1 : 0)) : 0) : I.vzyato();

function razmetka() {
  const v = Math.max(H.bez.verh, 10), n = Math.max(H.bez.niz, 14); L.kn = H.h - n - 64 - (H.bez.niz ? 14 : 0); L.sy = L.kn - 152; L.sx = H.w / 2; L.cx = H.w / 2; L.R = Math.min(H.w * 0.44, (L.sy - v - 186) / 2); L.cy = L.sy - 62 - L.R; L.verh = v;
  L.mesta = { drug: [H.w - 48, L.cy - L.R - 46], brosok: [54, L.sy - 18], roj: [H.w - 54, L.sy - 18] };
  const p = (id, y) => $(id).style.top = y + 'px'; p('nastr', v); p('vyhod', v); p('zv', v); p('shapka', v + 58); p('stroka', L.kn - 86); p('boi', L.kn - 90); p('igrat', L.kn - 34); p('final', Math.min(L.cy + L.R * 0.98, L.kn - 34 - 172)); p('vnebo', L.kn + 34); for (const k in L.mesta) { const e = $('m_' + k); e.style.left = L.mesta[k][0] + 'px'; e.style.top = L.mesta[k][1] + 'px'; }
  FON = V.fon(H); Z = V.sloi(N, L); if (S.final) Z.gal(); else { Z.nebo(); Z.kolcoDo(M.rezh === 'dom' && M.prihod ? M.kolBylo : kolN()); }
  if (I.vzyato() < 30) delatPrizrak(); else prizrak = null;
}
function delatPrizrak() { // новичку показываем, во что вырастет небо: настоящая галактика похода
  const st = { zv: Object.fromEntries(BOI.map(b => [b.k, b.zv])), svoe: {} }, P = Nebo({ D: I.D, st, kto: '', vzyato: () => 80 }); P.novPrizrak = 1; P.zakrutit(); P.s.final = 1; const z = V.sloi(P, L); z.gal(); prizrak = { Z: z, P };
}

// ── что делать дальше ──
const dobory = () => BOI.map((b, i) => ({ b, i, d: I.st.t[b.k] - b.norma })).filter(q => I.st.zv[q.b.k] && I.st.zv[q.b.k] < 3 && q.d > 0).sort((a, c) => a.d - c.d);
const ne = q => `${q.b.imya}: не хватило ${cel(q.d, 'секунды', 'секунд', 'секунд')}`;
function delo() {
  const v = M.vybor; if (v) { const b = BOI[v.b]; if (v.o.noch) return { tip: 'noch', o: v.o, b, naz: 'Играть', pod: `${b.imya} + ${BOI[v.o.b[1]].imya}`, o_: v.o }; const t = I.st.t[b.k]; return { tip: 'pohod', b, naz: 'Играть', pod: `${b.imya} · ${t > b.norma ? `у тебя ${vr(t)}, нужно ${vr(b.norma)}` : 'побей свои ' + vr(t)}`, o_: v.o }; }
  const s = I.sled(); if (s) return s.k === 'с5' ? { tip: 'pohod', b: s, naz: 'Сердце галактики', pod: 'последний бой похода', zol: 1 } : { tip: 'pohod', b: s, naz: 'Играть', pod: s.strazh ? s.imya : `${s.k} · ${s.imya}` };
  const q = dobory()[0]; if (S.final) { const n = S.ob.find(o => o.noch && o.nov); if (n) return { tip: 'noch', o: n, b: BOI[n.b[0]], naz: 'Новая звезда', pod: `${BOI[n.b[0]].imya} + ${BOI[n.b[1]].imya}`, o_: n }; if (!S.bylo.roj) return { ...rezhim('roj'), naz: 'Играть в Рой', pod: 'веди искры пальцем' }; }
  if (q) return { tip: 'pohod', b: q.b, naz: 'Играть', pod: ne(q), o_: S.ob.find(o => o.b.includes(q.i)) }; return { ...rezhim('drug') };
}
const REZH = { drug: ['Вдвоём', () => `Давид ${S.duel.ya} : ${S.duel.on}`, 5], brosok: ['Бросок', () => 'щёлкни пальцем, линии прицела нет', 32], roj: ['Рой', () => 'собери искры пальцем и брось', 80] };
function rezhim(k) { const j = { drug: 22, brosok: 37, roj: 64 }[k] + (I.st.sygrano % 5); return { tip: k, b: BOI[j], naz: REZH[k][0], pod: REZH[k][1](), mesto: k }; }
const otkryt = k => !vstup() && (k === 'roj' ? !!S.final : I.vzyato() >= REZH[k][2]);

// ── надписи ──
const pokaz = (id, da) => $(id).classList.toggle('net', !da), txt = (e, s) => { if (e.textContent !== s) e.textContent = s; };
function zagolovok(a, b = '', s = 4) { M.zag = { a, b, do: M.t + s }; txt($('zag'), a); txt($('pod'), b); pokaz('shapka', true); }
function strochka() {
  if (M.vybor) return ''; const p = N.pochti(), zh = S.zhdut.length;
  if (vstup()) return S.iskry.length > 4 ? '' : 'Веди пальцем по небу'; if (I.kto === 'finish' && I.sled()) return 'Кольцо похода почти замкнуто';
  if (!I.vzyato()) return zh ? 'Здесь будет твоя галактика' : 'Ещё 3 искры, и загорится звезда'; if (zh && !S.umeet) return 'Веди пальцем по небу';
  const nn = S.ob.find(o => o.noch && o.nov); if (nn) return 'Ночью две звезды сошлись в новую'; if (p && p.n >= 3) return p.n === 4 ? 'Ещё 1 искра, и загорится звезда' : 'Ещё 2 искры, и загорится звезда';
  if (zh) return cel(zh, 'искра ждёт', 'искры ждут', 'искр ждут') + ' твоей руки'; const pr = N.para(); return pr ? 'Две ближние звезды ночью сойдутся' : '';
}
function nadpisi() {
  const dom = M.rezh === 'dom' && !M.per, d = delo(), k = $('igrat'); pokaz('nastr', dom); pokaz('zv', dom); pokaz('vyhod', M.rezh === 'boj'); txt($('zv'), '★ ' + I.zvezd()); pokaz('zv', dom && I.zvezd() > 0);
  pokaz('igrat', dom || M.F && M.F.t > M.F.kn); txt(k.children[0], M.eshe && !M.vybor ? 'Ещё раз' : d.naz); txt(k.children[1], d.pod); k.classList.toggle('zoloto', !!d.zol || !!M.F); k.classList.toggle('tiho', !!vstup() && !M.F);
  k.style.setProperty('--cv', d.b.sektor != null && d.tip === 'pohod' && I.sled() ? ['#8fa8ff', '#ffb27a', '#4fe0bb', '#ffd27a', '#ff85aa'][d.b.sektor] : '#5fe4ff');
  pokaz('stroka', dom && !M.vybor); txt($('stroka'), strochka()); if (M.zag && M.t > M.zag.do && dom && !M.vybor) M.zag = null; if (!M.zag && !M.per) pokaz('shapka', false);
  for (const m in REZH) pokaz('m_' + m, dom && otkryt(m)); $('m_drug').innerHTML = `Давид<i><b>${S.duel.ya}</b> : <u>${S.duel.on}</u></i>`; 
  const bb = dom && M.vybor && !M.vybor.o.noch ? N.boiZv(M.vybor.o).slice(0, 6) : []; pokaz('boi', bb.length > 1); const kl = bb.join() + (M.vybor ? M.vybor.b : ''); if (bb.length > 1 && $('boi').dataset.k !== kl) { $('boi').dataset.k = kl; $('boi').replaceChildren(...bb.map(i => { const e = document.createElement('button'); e.textContent = BOI[i].strazh ? 'страж' : BOI[i].k; e.className = i === M.vybor.b ? 'on' : ''; e.onclick = () => { M.vybor.b = i; nadpisi(); }; return e; })); }
  txt($('n_zvuk'), S.tiho ? 'Включить звук' : 'Выключить звук'); $('n_final').style.display = S.final ? '' : 'none'; pokaz('vnebo', M.F && M.F.t > M.F.kn);
}
$('m_brosok').innerHTML = 'Бросок<i>щелчком</i>'; $('m_roj').innerHTML = 'Рой<i>веди искры</i>';

// ── посев ──
const P = { est: false, x: 0, y: 0, avto: false, zap: 0, pokoj: 0, sila: 0, vsego: 0, au: 0 }, pol = [], motes = [], volny = []; let zvT = 0, soT = 0;
function kisl() { return P.est || P.avto; }
function brosit(tx, ty, bystro = 1, ot = null) { // tx, ty — точки экрана
  if (!S.zhdut.length) return null; const b = S.zhdut.shift(); let x, y; if (S.final) { [x, y] = V.izGal(L, tx, ty, M.phi); [x, y] = ogran(x, y, 0.2, 1.05); } else [x, y] = ogran((tx - L.cx) / L.R, (ty - L.cy) / L.R);
  const o = N.brosit(b, x, y, !!S.final), A = ot || [L.sx, L.sy], u = Math.random() * 6.28; pol.push({ ...o, x0: A[0] + Math.cos(u) * 34, y0: A[1] + Math.sin(u) * 20, t: 0, T: 0.34 * bystro, iz: (Math.random() - 0.5) * 90, cv: N.cvet(b) });
  for (let k = 0; k < 6; k++) { const w = Math.random() * 6.28, r = 20 + Math.random() * 26; motes.push({ x0: A[0] + Math.cos(w) * r, y0: A[1] + Math.sin(w) * r * 0.6, x1: tx + (Math.random() + Math.random() - 1) * 34, y1: ty + (Math.random() + Math.random() - 1) * 34, t: -Math.random() * 0.12, T: 0.3 * bystro + Math.random() * 0.22, iz: (Math.random() - 0.5) * 130, cv: k % 3 ? N.cvet(b) : '#ffffff' }); }
  if (typeof b === 'number' && b >= 0 && (vstup() || P.est)) { const q = BOI[b]; if (vstup() && !M.F) zagolovok(I.D.sektora[q.sektor], `${q.strazh ? '' : q.k + ' '}${q.imya} · ${vr(I.st.t[q.k])}${q.porazh > 2 ? ` · с ${q.porazh + 1}-й попытки` : ''}`, 2.5); }
  if (vstup()) Z.kolcoDo(kolN()); return o;
}
function zazhech(o) { const c = N.cvZv(o); o.vsp = 1; volny.push({ o, t: 0, cv: c }); if (M.t - soT > 0.12) { soT = M.t; const f = [392, 440, 523, 587, 659][S.ob.indexOf(o) % 5]; zvuk(f, 0.9, 0.07); zvuk(f * 1.5, 1.2, 0.04, 'sine', 0.05); } drozh(14); }
function posev(dt) {
  const zh = S.zhdut.length; P.sila = mix(P.sila, kisl() && zh ? 1 : 0, 1 - Math.exp(-dt * 12));
  if (vstup() && !M.per && !M.F) { if (zh && !P.est) { P.pokoj += dt; if (P.pokoj > 6 && !P.avto) { P.avto = true; P.gorst = null; } } if (P.est) { P.avto = false; P.pokoj = 0; } }
  if (P.avto) { const b = S.zhdut[0]; if (b == null) P.avto = false; else { const u = Math.max(0, typeof b === 'number' ? b : 60) / 80, [x, y] = ruka(u), k = 1 - Math.exp(-dt * 7); if (!P.gorst) { P.x = L.sx; P.y = L.sy; P.gorst = 1; } P.x = mix(P.x, L.cx + x * L.R, k); P.y = mix(P.y, L.cy + y * L.R, k); } }
  if (kisl() && zh) { const d = Math.hypot(P.x - L.cx, P.y - L.cy) / L.R; if (d < 1.22) { P.zap -= dt; while (P.zap <= 0 && S.zhdut.length) { const s = 9; brosit(P.x + gaus(Math.random) * s, P.y + gaus(Math.random) * s); P.vsego++; P.zap += S.zhdut.length > 20 ? 0.085 : 0.15; } } if (!S.zhdut.length) { S.umeet = 1; I.zapis(); if (S.final) M.per0 = 1; } }
  for (const q of pol) { q.t += dt; if (q.t >= q.T && !q.vse) { q.vse = 1; if (S.final) Z.iskraG(q.q, q.i); else Z.iskra(q.q, q.i); q.o.pr = (q.o.pr || 0) + 1; q.o.dy = 1; if (M.t - zvT > 0.05) { zvT = M.t; zvuk(820 + Math.random() * 500, 0.07, 0.022, 'triangle'); } if (q.zazhglas) zazhech(q.o); } }
  for (let i = pol.length; i--;) if (pol[i].vse) pol.splice(i, 1); for (const q of motes) q.t += dt; for (let i = motes.length; i--;) if (motes[i].t > motes[i].T + 0.5) motes.splice(i, 1);
  M.soj = (M.soj || 0) - dt; if (M.soj < 0 && !pol.length) { M.soj = 0.11; const s = N.sojtis(); if (!P.est) N.razojtis(); if (s) { s.o.dy = 1; if (s.zazhglas) zazhech(s.o); I.zapis(); } }
  for (const o of S.ob) { if (o.vsp > 0) o.vsp = Math.max(0, o.vsp - dt * 1.3); if (o.dy > 0) o.dy = Math.max(0, o.dy - dt * 3); } for (const v of volny) v.t += dt; for (let i = volny.length; i--;) if (volny[i].t > 1.1) volny.splice(i, 1);
  if (vstup() && !S.zhdut.length && !pol.length && !P.est && M.rezh === 'dom' && !M.per) { M.zhdF = (M.zhdF || 0) + dt; if (M.zhdF > 1.1) nachatFinal(); } else M.zhdF = 0;
}
// «Играть», не сея: горсть летит сама и достраивает ближайшее облачко
function gorst() { const p = N.pochti() || S.ob.filter(o => o.n).slice(-1)[0], a = p ? G(p) : [L.cx - 40, L.cy + L.R * 0.45]; const n = Math.min(3, S.zhdut.length); for (let i = 0; i < n; i++) brosit(a[0] + gaus(Math.random) * 7, a[1] + gaus(Math.random) * 7, 0.8 + i * 0.25); if (n) I.zapis(); }

// ── бой ──
function v_boj(d) {
  if (M.per || M.rezh === 'boj') return; zvuk(196, 0.5, 0.09); zvuk(294, 0.6, 0.06, 'sine', 0.06); const izF = !!M.F; if (izF) konecFinala(); if (!vstup()) gorst(); P.est = P.avto = false; M.eshe = 0; const m = d.mesto ? L.mesta[d.mesto] : d.o_ ? G(d.o_) : d.b.k === 'с5' ? [L.cx, L.cy + L.R] : [L.sx, L.sy];
  M.per = { t: 0, T: 1.15, x: m[0], y: m[1], d }; M.zag = null; zagolovok(d.mesto ? d.naz : d.b.imya, d.mesto || d.tip === 'noch' ? (d.mesto ? REZH[d.mesto][1]() : 'и ' + BOI[d.o.b[1]].imya) : d.b.strazh ? '' : d.b.k, 9); M.vybor = null; nadpisi();
}
function nachatBoj(d) { M.per = null; M.rezh = 'boj'; M.d = d; M.zag = null; M.B = boj(d.b, H, r => setTimeout(() => M.B && posle(d, r), 1000)); nadpisi(); }
function domoj() { M.rezh = 'dom'; M.B = null; P.pokoj = 0; nadpisi(); }
function snimok() { const c = document.createElement('canvas'); c.width = H.c.width; c.height = H.c.height; c.getContext('2d').drawImage(H.c, 0, 0); M.snim = { c, t: 0 }; }
function posle(d, r) {
  snimok(); const ya = M.B.pl.find(p => p.tip === 'h' && p.Y > 0) || M.B.pl[1], ot = M.B.mesto(ya), i = BOI.indexOf(d.b), byl = I.vzyato(), byloO = Object.keys(REZH).filter(otkryt); M.kolBylo = byl; let zv = 0, rz, tag;
  if (d.tip === 'pohod') { const st = I.st.t[d.b.k]; rz = I.itog(d.b.k, r); zv = rz.zvPlus; tag = i; rz.st = st; } else { I.st.sygrano++; S.bylo[d.tip] = 1; zv = r.zv; tag = d.tip; if (d.tip === 'drug') r.pobeda ? S.duel.ya++ : S.duel.on++; if (d.tip === 'noch' && r.pobeda) d.o.nov = 0; }
  domoj(); M.prihod = 0;
  if (r.pobeda) {
    for (let k = 0; k < zv; k++) S.zhdut.push(tag); M.letyat = zv; for (let k = 0; k < zv; k++) M.pri.push({ x0: ot.x, y0: ot.y, t: -0.25 - k * 0.16, T: 0.85, iz: (k - (zv - 1) / 2) * 150, cv: N.cvet(tag) });
    if (d.b.k === 'с5' && !S.final) { M.letyat = 0; M.pri.length = 0; I.zapis(); return nachatFinal(); }
    if (I.vzyato() > byl && !S.final) M.kolZ = { t: -0.9, n: I.vzyato() };
    const nov = Object.keys(REZH).find(k => otkryt(k) && !byloO.includes(k)); if (nov) { M.rodilos = { k: nov, t: -1.2 }; }
    zagolovok(d.tip === 'drug' ? `Давид ${S.duel.ya} : ${S.duel.on}` : 'Победа', nov ? (nov === 'drug' ? 'Рядом загорелась галактика Давида' : 'На твоём небе новое место: ' + REZH[nov][0]) : zv ? `${REZH[d.tip] ? d.naz : d.tip === 'noch' ? 'Новая звезда' : d.b.imya} · ${vr(r.t)} · +${cel(zv, 'искра', 'искры', 'искр')}` : rz && rz.rekord ? `Быстрее на ${cel(rz.st - r.t, 'секунду', 'секунды', 'секунд')}` : `${d.b.imya} · ${vr(r.t)}`, 6);
  } else {
    const o = S.ob.filter(o => o.n).slice(-1)[0], t = o ? { x: o.x + 0.06, y: o.y + 0.05, gx: o.gx, gy: o.gy } : { x: -0.12, y: 0.42 }; if (S.tuman.length < 40) S.tuman.push(t); M.tum = { t: 0, x0: ot.x, y0: ot.y, o: t }; M.eshe = d.tip === 'pohod' && I.sled() === d.b;
    zagolovok(d.tip === 'drug' ? `Давид ${S.duel.ya} : ${S.duel.on}` : 'Ядро устояло', `Лучший миг: ${Math.round(r.luchshaya * 100)} % сил твои. От боя остался розовый туман`, 7);
  }
  I.zapis(); nadpisi();
}
M.pri = [];

// ── финал ── 1) разрыв смыкается 2) пять секторов вспыхивают по порядку похода 3) кольцо падает в центр и закручивает небо 4) слова 5) кнопка
function nachatFinal() {
  if (S.final && S.iskry.some(q => !q.g) === false) return; M.rezh = 'final'; M.vybor = null; M.per = null; M.zag = null; P.est = P.avto = false; pol.length = motes.length = volny.length = 0; const povtor = !!S.final;
  M.F = { t: 0, kn: 10.6, povtor, sek: -1, zh: S.zhdut.length }; while (S.zhdut.length) { const b = S.zhdut[0]; const a = Math.random() * 6.28; S.final ? brosit(L.cx + Math.cos(a) * 90, L.cy + Math.sin(a) * 60) : brosit(L.cx + gaus(Math.random) * 30, L.cy + L.R * 0.8 + gaus(Math.random) * 9); } while (N.sojtis()); for (const q of pol) if (!S.final) Z.iskra(q.q, q.i); motes.length = 0;
  for (const q of pol) { q.T = 0.9; q.t = -0.3; q.fin = 1; }
  if (!povtor) N.zakrutit(); for (const t of S.tuman) if (t.gx == null) { const o = S.ob.filter(o => o.n).sort((a, c) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(c.x - t.x, c.y - t.y))[0]; t.gx = o.gx; t.gy = o.gy; }
  const sekt = b => typeof b === 'number' && b >= 0 ? BOI[b].sektor : b === -9 ? 0 : b === -1 ? 0 : 4, ch = p => { const a0 = Math.atan2(p.y, p.x), a1 = Math.atan2(p.gy, p.gx); let d = (a1 - a0) % V.TAU; if (d < 1.6) d += V.TAU; if (d < 1.6) d += V.TAU; return { r0: Math.hypot(p.x, p.y), a0, r1: Math.hypot(p.gx, p.gy), d, cv: p.cv, a: p.a, w: p.w, s: p.sek != null ? p.sek : sekt(p.b) }; };
  const v = []; S.iskry.forEach((q, i) => { for (const p of N.pyl(q, i, 24)) v.push(ch(p)); }); const kol = V.yadroPyl.map(ch); v.sort((a, c) => a.cv < c.cv ? -1 : 1); M.F.v = v; M.F.kol = kol; M.F.z = N.zvezdy().map(o => ({ o, ...ch({ ...o, cv: N.cvZv(o), a: 1, w: 1, b: o.noch ? 40 : o.b[o.b.length - 1] }) }));
  if (povtor) { Z.nebo(); Z.kolco(); } Z.kolcoDo(79); S.final = 1; Z.gal(); M.phi = 0; I.zapis(); const p = $('final').querySelector('p'); p.innerHTML = `80 боёв, 5 стражей, ${I.zvezd()} ★<br>Твоё небо стало галактикой`; nadpisi(); zvuk(65, 2.6, 0.2); zvuk(98, 2.4, 0.1); drozh(40);
}
function konecFinala() { M.F = null; M.rezh = 'dom'; M.zag = null; $('final').classList.add('net'); $('final').children[0].classList.add('net'); $('final').children[1].classList.add('net'); M.rodilos = { k: 'vse', t: -0.2 }; nadpisi(); }
const SK = 1.5, SD = 0.68, SV = SK + SD * 5 + 0.15; // начало секторов, шаг, начало закрутки
function risFinal(dt) {
  const F = M.F; const t = F.t += dt, x = X; if (t > SV + 3.4) M.phi += dt * 0.03; const q = pl((t - SV) / 3.6), phi = M.phi, ygas = 1 - 0.86 * pl(t / 0.9) , c = [L.cx, L.cy];
  const sn = zazh((t - SK) / SD, -1, 5), s = Math.floor(sn); if (s !== F.sek && s >= 0 && s < 5) { F.sek = s; zagolovok(I.D.sektora[s], cel(BOI.filter(b => b.sektor === s).length, 'бой', 'боя', 'боёв'), 9); zvuk([196, 220, 262, 294, 330][s], 1.1, 0.08); drozh(18); } if (t > SV && M.zag) { M.zag = null; pokaz('shapka', false); zvuk(49, 4.5, 0.24); zvuk(73, 4.2, 0.12); drozh([60, 40, 200]); }
  const ya = k => { if (t < SK) return ygas; const u = sn - k; return u < 0 ? 0.14 : u < 0.35 ? mix(0.14, 1.9, u / 0.35) : mix(1.9, 1, zazh((u - 0.35) / 1.2)); }, Y = [0, 1, 2, 3, 4].map(ya), nab = 1 + 0.035 * pl(t / SV) , pred = pl((t - SV + 0.5) / 0.5);
  // пыль: сперва слоем с яркостью по секторам частиц, в закрутке каждая сама
  const vst = zazh((t - 8.6) / 0.9); if (q < 1 || vst < 1) {
    x.globalCompositeOperation = 'lighter'; let cv = ''; const kA = 1 - vst; const ris = (p, zad, da) => { const e = pl((t - SV - zad) / 2.9), a = p.a0 + p.d * e + phi * e, r = mix(p.r0, p.r1, e) * (1 - 0.42 * Math.sin(Math.PI * e)) * nab; const g = V.vGal(L, r * Math.cos(a), r * Math.sin(a), q, 0); return g; };
    for (const p of F.v) { const g = ris(p, p.r0 * 0.5), al = p.a * Y[p.s] * kA; if (al < 0.02) continue; if (cv !== p.cv) x.fillStyle = cv = p.cv; x.globalAlpha = Math.min(1, al); const w = p.w * (1.15 + 0.7 * Math.max(0, Y[p.s] - 1)); x.fillRect(g[0], g[1], w, w); }
    if (t > SV - 0.4) for (const p of F.kol) { const g = ris(p, 0), al = p.a * pred * kA; x.fillStyle = p.cv; x.globalAlpha = al; x.fillRect(g[0], g[1], p.w * 1.3, p.w * 1.3); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  }
  const na = t - SV - 1.5; if (na > 0) { const e = pl(na / 2.6); V.sloiG(x, Z, L, phi - (1 - e) * 2.2, Math.pow(zazh(na / 2.4), 1.5), mix(0.35, 1, e)); } if (vst > 0) { }
  else { V.sloj(x, Z.n, L, 0.45 * (t < SK ? ygas : Math.min(1, 0.2 + sn * 0.12)) * (1 - pl((t - SV) / 1.2)), nab); }
  // кольцо пути смыкается, вспыхивает и падает в центр
  const zam = pl((t - 0.45) / 0.75), pad = pl((t - SV) / 1.9), kk = mix(nab, 0.12, pad); if (pad < 1) { V.sloj(x, Z.k, L, (0.75 + 0.5 * Math.max(0, 1 - Math.abs(t - 1.25) * 2)) * (1 - pad * 0.4), kk, pad * 2.4); if (zam >= 1 && Z.kN < 80) { Z.kolcoDo(80); F.vsp = 1; zvuk(392, 1.6, 0.12); zvuk(587, 1.8, 0.08); drozh(40); } if (Z.kN < 80) for (const z of [1, -1]) for (let j = 0; j <= 10; j++) { const u = mix(V.ugolKolca(79), V.ugolKolca(79) + 0.3 * zam, j / 10) * z; svet2(x, L.cx + Math.sin(u) * L.R * nab, L.cy - Math.cos(u) * L.R * nab, 13 + 9 * zam, '#ffd59a', 0.5); } }
  F.vsp = Math.max(0, (F.vsp || 0) - dt * 0.9); if (F.vsp) { svet2(x, L.cx, L.cy + L.R, 40 + (1 - F.vsp) * 230, '#ffe2ae', F.vsp); }
  for (const p of F.z) { const e = pl((t - SV - p.r0 * 0.5) / 2.9), a = p.a0 + p.d * e + phi * e, r = mix(p.r0, p.r1, e) * (1 - 0.42 * Math.sin(Math.PI * e)) * nab, g = V.vGal(L, r * Math.cos(a), r * Math.sin(a), q, 0); if (t > SK) svet2(x, g[0], g[1], 46 + 26 * Math.max(0, Y[p.s] - 1), p.cv, 0.3 * Math.min(1.6, Y[p.s] * 1.1) * (1 - q * 0.7)); zvezda(x, g[0], g[1], p.o.n, p.cv, M.t, Math.min(1, Y[p.s]), (0.9 + 0.55 * Math.max(0, Y[p.s] - 0.8)) * mix(1, 0.86, q)); }
  const ud = t - SV - 1.75; if (ud > 0) { const f = Math.max(0, 1 - ud / 1.5); if (!F.ud) { F.ud = 1; zvuk(131, 2.8, 0.16); zvuk(196, 2.8, 0.1); zvuk(330, 3, 0.05); drozh(90); } svet2(x, ...c, 40 + vyh(ud / 1.4) * H.w * 0.95, '#ffcf8e', f * 0.95); svet(x, ...c, 30 + 130 * vyh(ud / 0.5), '#ffe2b0', f); V.dyra(x, ...c, mix(0.2, 0.66, vyh(ud / 1.1)), zazh(ud * 3)); }
  for (const p of pol) { p.t += dt; const e = pl(p.t / p.T); if (e < 1) svet(x, mix(L.sx, L.cx, e) + Math.sin(e * 3.14) * p.iz * 0.3, mix(L.sy, L.cy + L.R, e), 11, p.cv, p.t > 0 ? 1 : 0); }
  if (t < SK + 1) V.solnce(x, L.sx, L.sy, 1, M.t, 1 - pl((t - 0.8) / 1)); const niz = L.cy + L.R * 0.9; if (t > 8.2) { pokaz('final', true); } if (t > 8.5) { $('final').children[0].classList.remove('net'); } if (t > 9.6) $('final').children[1].classList.remove('net'); if (t > F.kn && !F.vyshel) { F.vyshel = 1; pol.length = 0; nadpisi(); }
}

// ── дом ──
function risDom(dt) {
  const x = X, t = M.t, vs = vstup(); if (S.final) M.phi += dt * 0.026;
  if (prizrak && !S.final) { const k = I.vzyato() ? 0.22 * Math.max(0, 1 - I.vzyato() / 30) : M.t < 0.3 ? M.t / 0.3 : 1 - 0.78 * pl((M.t - 1.5) / 1.3); V.sloiG(x, prizrak.Z, L, t * 0.05, k); if (k > 0.23) for (const o of prizrak.P.zvezdy()) { const g = V.vGal(L, o.gx, o.gy, 1, t * 0.05); zvezda(x, g[0], g[1], o.n, prizrak.P.cvZv(o), t, k * (k - 0.22) * 1.3, 0.9); } V.dyra(x, L.cx, L.cy, 0.62, Math.max(0, k * 1.4 - 0.4)); }
  if (S.final) V.sloiG(x, Z, L, M.phi); else { V.sloj(x, Z.n, L); V.sloj(x, Z.k, L, 0.95 + 0.05 * Math.sin(t)); }
  // приход победы в кольцо
  if (M.kolZ) { const q = M.kolZ; q.t += dt; if (q.t > 0) { if (Z.kN < q.n) { Z.kolcoDo(q.n); zvuk(330, 0.8, 0.06); } const f = Math.max(0, 1 - q.t / 1.2), u = V.ugolKolca(q.n - 0.5); for (const s of [1, -1]) svet2(x, L.cx + Math.sin(u) * L.R * s, L.cy - Math.cos(u) * L.R, 26 + 30 * (1 - f), '#ffe2ae', f); if (!f) M.kolZ = null; } }
  // концы кольца: горят навстречу друг другу; перед финалом разрыв — главное в кадре
  if (!S.final && Z.kN > 0 && Z.kN < 80) { const posl = Z.kN === 79 && !vs, u = V.ugolKolca(Z.kN), p = 0.5 + 0.5 * Math.sin(t * 2.1); for (const s of [1, -1]) { const ex = L.cx + Math.sin(u) * L.R * s, ey = L.cy - Math.cos(u) * L.R; svet2(x, ex, ey, posl ? 46 + 10 * p : 20, '#ffcf8a', posl ? 0.85 : 0.5); svet(x, ex, ey, posl ? 15 + 3 * p : 7, '#ffe2ae', 1); if (posl) for (let j = 0; j < 7; j++) { const e = (t * 0.55 + j / 7) % 1, w = u * s + s * 0.3 * e; svet(x, L.cx + Math.sin(w) * L.R + Math.sin(j * 9) * 5 * e, L.cy - Math.cos(w) * L.R + Math.cos(j * 5) * 6 * e, 5, '#ffe2ae', (1 - e) * 0.9); } } if (posl) { x.save(); x.translate(L.cx, L.cy + L.R); x.scale(1, 1.9); svet2(x, 0, 0, 56, '#ffb95e', 0.30 + 0.12 * p); x.restore(); } }
  // туман поражения летит в небо
  if (M.tum) { const q = M.tum; q.t += dt; const e = pl((q.t - 0.3) / 1.4), g = G(q.o), X1 = mix(q.x0, g[0], e), Y1 = mix(q.y0, g[1], e); for (let j = 0; j < 5; j++) svet2(x, X1 + Math.sin(j * 4 + t) * 13, Y1 + Math.cos(j * 3 + t) * 10, 44, j % 2 ? '#ff4f8b' : '#b04fff', 0.28); if (e >= 1) { Z.tuman(q.o); M.tum = null; } }
  // ночная пара тянется друг к другу
  const krup = 2.3 - Math.min(1.3, N.zvezdy().length / 9); // в пустом небе первая звезда горит крупно
  const pr = !vs && !S.zhdut.length && !M.vybor ? N.para() : null, V1 = M.vybor && M.vybor.o;
  for (const o of S.ob) { if (!o.n && !o.noch) continue; let [px, py] = G(o); if (pr && pr.includes(o)) { const g = G(pr[0] === o ? pr[1] : pr[0]), d = Math.hypot(g[0] - px, g[1] - py) || 1, k = 1.6 + 1.6 * Math.sin(t * 1.6); px += (g[0] - px) / d * k; py += (g[1] - py) / d * k; svet2(x, (px + g[0]) / 2, (py + g[1]) / 2, d * 0.7, '#cfd6ff', 0.05 + 0.04 * Math.sin(t * 1.6)); }
    if (o.noch) { const r = M.rozh && M.rozh.o === o ? M.rozh.t : 9; if (r < 1.7) continue; const f = vyh((r - 1.7) / 1.2), p = 0.5 + 0.5 * Math.sin(t * 1.8); svet2(x, px, py, 44 + (o.nov ? 10 * p : 0), '#9fc4ff', 0.55 * f); zvezda(x, px, py, 14, '#d8e6ff', t, f, 1.12 * f * (o.nov ? 1 : 0.8)); if (r < 3.4) svet(x, px, py, 40 + (r - 1.7) * 130, '#cfe0ff', Math.max(0, 1 - (r - 1.7) / 1.2)); }
    else if (o.n >= ZAZH) { const k = (1 + 0.9 * (o.vsp || 0) + 0.12 * (o.dy || 0)) * krup; zvezda(x, px, py, o.n, N.cvZv(o), t, V1 && V1 !== o ? 0.45 : 1, k); if (V1 === o) { svet2(x, px, py, 58 + 5 * Math.sin(t * 3), N.cvZv(o), 0.6); } }
    else { const p = o.n === 4 ? Math.max(0, Math.sin(t * 3.2)) : 0, c = N.cvet(o.b[o.b.length - 1]); svet2(x, px, py, 15 + o.n * 5 + p * 7, c, 0.12 * o.n + p * 0.16); for (let i = 0; i < o.n; i++) { if (pol.some(q => q.o === o) && i >= o.n - pol.filter(q => q.o === o).length) break; const w = i * V.TAU / o.n + t * 0.55, r = o.n === 1 ? 0 : 8 - p * 1.6; svet(x, px + Math.cos(w) * r, py + Math.sin(w) * r, 6.2 + p, i % 2 ? '#ffe9b0' : c, 1); } } }
  if (M.rozh) { const q = M.rozh; q.t += dt; const g = G(q.o); for (const i of q.o.ot) { const a = G(S.ob[i]); for (let j = 0; j < 14; j++) { const e = (q.t - 0.5 - j * 0.06) / 0.9; if (e > 0 && e < 1) { const k = e * e, d = Math.sin(e * 3.14) * (i % 2 ? 12 : -12); svet(x, mix(a[0], g[0], k) + d, mix(a[1], g[1], k) + d * 0.5, 9, '#dfe8ff'); } } } if (q.t > 1.7 && !q.zv) { q.zv = 1; zvuk(523, 1.4, 0.09); zvuk(784, 1.6, 0.06); } if (q.t > 4) M.rozh = null; }
  for (const v of volny) { const [px, py] = G(v.o), e = vyh(v.t / 0.9), a = Math.max(0, 1 - v.t / 0.9); svet2(x, px, py, 24 + e * 64, v.cv, a * 0.8); }
  if (S.final) V.dyra(x, L.cx, L.cy, 0.66);
  // места
  const R = M.rodilos; if (R) { R.t += dt; if (R.t > 1.6) M.rodilos = null; } for (const m in L.mesta) if (otkryt(m)) { let k = R && (R.k === m || R.k === 'vse' && m === 'roj') ? vyh(R.t / 1.1) : 1; const [px, py] = L.mesta[m]; if (k <= 0) continue; if (k < 1) svet2(x, px, py, 120 * k, '#ffffff', (1 - k) * 0.7); (m === 'drug' ? V.galDruga : m === 'brosok' ? V.brosok : V.roj)(x, px, py, t, k); }
  // твоя звезда и искры вокруг неё
  const zh = Math.max(0, S.zhdut.length - (M.letyat || 0)), sk = 0.86 + Math.min(0.22, S.iskry.length / 700); V.solnce(x, L.sx, L.sy, sk * (1 + 0.05 * P.sila), t);
  for (let i = 0; i < zh; i++) { const b = S.zhdut[i], w = i * 2.39996 + t * (0.5 + (i % 5) * 0.09), r = zh < 8 ? 52 : 33 + 34 * Math.sqrt((i % 61) / 61), kr = 0.42 + 0.2 * Math.sin(i * 1.7), nk = Math.sin(i * 2.1) * 0.5; const a = Math.cos(w) * r, c = Math.sin(w) * r * kr; svet(x, L.sx + a * Math.cos(nk) - c * Math.sin(nk), L.sy + a * Math.sin(nk) + c * Math.cos(nk), zh < 8 ? 12 : 5 + (i % 4), N.cvet(b), 0.95); }
  if (zh && !S.umeet && !P.est && !P.avto && t > 2.6) { const e = (t * 0.45) % 1, k = pl(e / 0.75); svet(x, L.sx - 46 * Math.sin(k * 2.4), mix(L.sy - 20, L.cy + L.R * 0.15, k), 15, '#bff6ff', Math.sin(Math.min(1, e / 0.9) * 3.14) * 0.9); } // приглашение руке
  for (const q of M.pri) { q.t += dt; const e = pl(q.t / q.T); if (q.t < 0) { svet(x, q.x0, q.y0, 13, q.cv); continue; } if (e >= 1) { if (!q.vse) { q.vse = 1; M.letyat = Math.max(0, M.letyat - 1); zvuk(660 + M.letyat * 60, 0.25, 0.06, 'triangle'); drozh(8); } continue; } svet(x, mix(q.x0, L.sx, e) + Math.sin(e * 3.14) * q.iz, mix(q.y0, L.sy, e), 17 - 5 * e, q.cv); } M.pri = M.pri.filter(q => !q.vse);
  // поток под пальцем
  for (const q of motes) { if (q.t < 0) continue; const e = zazh(q.t / q.T), k = 1 - Math.pow(1 - e, 2.2), d = Math.sin(e * 3.14) * q.iz, dx = q.x1 - q.x0, dy = q.y1 - q.y0, l = Math.hypot(dx, dy) || 1; svet(x, q.x0 + dx * k - dy / l * d, q.y0 + dy * k + dx / l * d, e < 1 ? 5 : 4.5, q.cv, e < 1 ? 0.85 : Math.max(0, 1 - (q.t - q.T) * 2) * 0.8); }
  for (const q of pol) { const [gx, gy] = S.final ? V.vGal(L, q.q.x, q.q.y, 1, M.phi) : [L.cx + q.q.x * L.R, L.cy + q.q.y * L.R], e = zazh(q.t / q.T), k = 1 - Math.pow(1 - e, 2.2), d = Math.sin(e * 3.14) * q.iz, dx = gx - q.x0, dy = gy - q.y0, l = Math.hypot(dx, dy) || 1; svet(x, q.x0 + dx * k - dy / l * d, q.y0 + dy * k + dx / l * d, 13, q.cv); }
  if (P.sila > 0.02) { svet2(x, P.x, P.y, 74, S.zhdut.length ? N.cvet(S.zhdut[0]) : '#5fe4ff', 0.6 * P.sila); svet2(x, P.x, P.y, 30, '#ffffff', 0.35 * P.sila); }
}

// ── кадр ──
let pr0 = performance.now(), nk = 0, nT = 0;
function kadr(n) {
  requestAnimationFrame(kadr); const zhivo = M.rezh !== 'dom' || kisl() || pol.length || motes.length || volny.length || M.per || M.snim || M.pri.length || M.tum || M.rozh || M.kolZ || M.rodilos || M.t < 3.2 || S.ob.some(o => o.vsp > 0); if (!zhivo && n - pr0 < 38) return;
  const dt = Math.min(0.05, (n - pr0) / 1000); pr0 = n; M.t += dt; nk++; const x = X; if (M.rezh === 'dom') posev(dt);
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.drawImage(FON, 0, 0, H.w, H.h);
  if (M.rezh === 'boj') { const B = M.B; x.fillStyle = '#02030a66'; x.fillRect(0, 0, H.w, H.h); M.bt = (M.bt || 0) + dt; x.globalAlpha = zazh(M.bt / 0.4); B.shag(dt); B.risovat(x); x.globalAlpha = 1; }
  else { M.bt = 0; const p = M.per; x.save(); if (p) { p.t += dt; const e = Math.pow(zazh(p.t / p.T), 2.4), k = 1 + e * 5; x.translate(mix(p.x, H.w / 2, e), mix(p.y, H.h * 0.5, e)); x.scale(k, k); x.translate(-p.x, -p.y); } if (M.rezh === 'final') risFinal(dt); else risDom(dt); x.restore(); if (p) { x.globalAlpha = pl((p.t - p.T * 0.62) / (p.T * 0.38)); x.fillStyle = '#04050d'; x.fillRect(0, 0, H.w, H.h); x.globalAlpha = 1; if (p.t >= p.T) nachatBoj(p.d); } }
  if (M.snim) { const s = M.snim; s.t += dt; x.globalAlpha = 1 - pl(s.t / 0.7); x.drawImage(s.c, 0, 0, H.w, H.h); x.globalAlpha = 1; if (s.t > 0.7) M.snim = null; }
  if (M.t - nT > 0.2) { nT = M.t; if (M.rezh !== 'boj') nadpisi(); }
}

// ── палец ──
const xy = e => [e.clientX, e.clientY]; let nazh = null;
H.c.addEventListener('pointerdown', e => {
  const [px, py] = xy(e); try { H.c.setPointerCapture(e.pointerId); } catch (_) { } if (M.rezh === 'boj') { M.B.palec('vniz', px, py); return; } if (M.rezh !== 'dom' || M.per) return;
  if (S.zhdut.length && py < L.sy + 60) { M.vybor = null; P.est = true; P.avto = false; P.x = px; P.y = py; P.zap = 0; if (Math.hypot(px - L.cx, py - L.cy) < L.R * 1.22) { P.sila = 0.8; zvuk(330, 0.3, 0.03); } } else nazh = [px, py];
});
H.c.addEventListener('pointermove', e => { const [px, py] = xy(e); if (M.rezh === 'boj') { M.B && M.B.palec('hod', px, py); return; } if (P.est) { P.x = px; P.y = py; } });
const otp = e => { const [px, py] = xy(e); if (M.rezh === 'boj') { M.B && M.B.palec('vverh', px, py); return; } if (P.est) { P.est = false; P.pokoj = 0; I.zapis(); nadpisi(); return; } if (!nazh || M.rezh !== 'dom') return; nazh = null;
  if (S.final && Math.hypot(px - L.cx, py - L.cy) < 30) { nachatPovtor(); return; }
  let l = null, ld = 34; for (const o of N.zvezdy()) { const g = G(o), d = Math.hypot(g[0] - px, g[1] - py); if (d < ld && (o.noch || N.boiZv(o).length)) { ld = d; l = o; } }
  if (l) { const b = N.boiZv(l), d = dobory().find(q => b.includes(q.i)); M.vybor = { o: l, b: l.noch ? l.b[0] : d ? d.i : b[0] }; zvuk(587, 0.4, 0.05); zagolovok(l.noch ? 'Ночная звезда' : 'Звезда из ' + cel(b.length, 'боя', 'боёв', 'боёв'), l.noch ? 'сошлась из двух твоих' : 'выбери бой и играй', 999); } else { M.vybor = null; M.zag = null; } nadpisi(); };
H.c.addEventListener('pointerup', otp); H.c.addEventListener('pointercancel', () => { P.est = false; nazh = null; if (M.B) M.B.put = null; });
function nachatPovtor() { for (const q of S.iskry) if (q.g) { const o = S.ob[q.c]; q.g = 0; q.x = o.x; q.y = o.y; } S.povt = 1; nachatFinal(); }
$('igrat').onclick = () => v_boj(delo()); $('vnebo').onclick = konecFinala; $('vyhod').onclick = () => { domoj(); };
for (const m in REZH) $('m_' + m).onclick = () => v_boj(rezhim(m));
{ let s = null; $('m_brosok').addEventListener('pointerdown', e => s = xy(e)); $('m_brosok').addEventListener('pointermove', e => { if (s && Math.hypot(e.clientX - s[0], e.clientY - s[1]) > 22) { s = null; v_boj(rezhim('brosok')); } }); $('m_brosok').addEventListener('pointerup', () => s = null); $('m_brosok').style.touchAction = 'none'; }
const list = da => { pokaz('list', da); pokaz('fon', da); }; $('nastr').onclick = () => list(true); $('gotovo').onclick = $('fon').onclick = () => list(false);
$('n_zvuk').onclick = () => { S.tiho = !S.tiho; I.zapis(); nadpisi(); }; $('n_final').onclick = () => { list(false); nachatPovtor(); }; $('n_snova').onclick = () => I.snova();
$('n_zanovo').onclick = () => { const v = [...S.iskry.map(q => q.b), ...S.zhdut].sort((a, c) => (typeof a === 'number' ? a : 99) - (typeof c === 'number' ? c : 99)); N.novoe(); S.zhdut = v; S.umeet = 0; I.zapis(); list(false); M.vybor = M.zag = null; M.eshe = 0; P.pokoj = 0; razmetka(); nadpisi(); };
$('n_zavtra').onclick = () => { list(false); while (N.sojtis()); I.zavtra(); const o = N.noch(); I.zapis(); if (S.final) Z.gal(); M.vybor = M.zag = null; if (o) M.rozh = { o, t: 0 }; nadpisi(); };
addEventListener('resize', () => { razmetka(); nadpisi(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) I.zapis(); });
razmetka(); nadpisi(); if (vstup() && S.zhdut.length) zagolovok(`${I.zvezd()} ★ твоего похода`, 'Высыпь их в своё небо', 60);
document.fonts && document.fonts.ready.then(() => 0); requestAnimationFrame(kadr);
window.__a9 = { M, S, N, L, P, I, get kadrov() { return nk; } };
