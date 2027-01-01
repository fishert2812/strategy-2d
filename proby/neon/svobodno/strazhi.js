// Стражи: у каждого своё правило боя и вторая жизнь (АРИЗ design/neon_svobodno/ariz_strazhi_2212.md). Числа — urovni.json → strazhi[…].strazh, в партию их кладёт urovni.js (D.strazh).
// Страж — сторона 2. Бой один: Ядро пробито первый раз — страж не гаснет, а взрывается (волна сметает искры рядом, осколки летят во все стороны) и его правило идёт злее.
// Вторая жизнь помнится в телефоне (faza: 1): проиграл после взрыва — начинаешь со второй жизни.
// Числа правил парами: [первая жизнь, вторая].
const yadro = (S, v) => S.doma.find(d => d.tip === 'hq' && d.vlad === v), st = S => S.strazhT != null ? 1 : 0;

export function postavit(S, D) { const Z = D.strazh; if (!Z) return; if (Z.faza) { S.strazhT = 0; if (obmenVkl(Z)) obmen(S, Z.obratno); } kolco(S, D); }

// «Ворота» (kolco): вокруг Ядра стража ходит кольцо камней: dug дуг по n камней, между ними ворота. После взрыва оно идёт в другую сторону и быстрее.
function kolco(S, D) { const K = D.strazh.kolco, h = yadro(S, 2); if (!K || !h) return; const w = K.w[st(S)], nashi = (S.kamni || (S.kamni = [])).filter(k => k.strazh);
  for (const k of nashi) { k.f += (k.w - w) * S.t; k.w = w; } // те же камни с того же места: меняется только ход
  if (!nashi.length) for (let q = 0; q < K.dug; q++) for (let j = 0; j < K.n; j++) S.kamni.push({ cx: h.x, cy: h.y, R: K.R, r: K.r, w, f: K.f + q * 2 * Math.PI / K.dug + j * K.shag, strazh: 1 }); }

// Первая смерть Ядра стража. Вернёт true — партия идёт дальше. Щит: shchit_s секунд «Осада» его не гасит — броня полная, Ядро растёт (sim.js → osada).
export function upal(S, D, c, vlad, iskra) { const V = D.strazh && D.strazh.vtoroe; if (!V || S.strazhT != null || c.tip !== 'hq' || c.vlad !== 2 || vlad !== 1) return false;
  if (obmenVkl(D.strazh)) { S.strazhT = S.t; for (const w of S.voiny) w.ubit = true; const bylo = S.doma.map(d => d.vlad); obmen(S, D.strazh.obratno); S.sob.push({ tip: 'strazh_obmen', dom: c.id, vlad: 1, x: c.x, y: c.y, bylo }); return true; }
  S.strazhT = S.t; c.n = V.n; c.ochered = []; c.plan = null; c.zas = null; c.udar = 1.2; S.ekho = []; const K = D.strazh.kolco, R = K ? K.R + K.r + 0.1 : 0;
  for (const w of S.voiny) if (w.vlad === 1 && Math.hypot(w.x - c.x, w.y - c.y) < V.volna) w.ubit = true;
  for (let i = 0; i < V.oskolki; i++) { const a = (i + 0.5) / V.oskolki * Math.PI * 2; iskra(S, D, c, { v: -1, cel: -1, tx: c.x + 9 * Math.cos(a), ty: c.y + 9 * Math.sin(a), vet: 0 }); const w = S.voiny[S.voiny.length - 1]; w.x += R * Math.cos(a); w.y += R * Math.sin(a); if (R) w.vysh = true; } // осколки летят от наружного края ворот
  kolco(S, D); S.sob.push({ tip: 'strazh_vzryv', dom: c.id, vlad: 2, x: c.x, y: c.y }); return true; }
export const podShchitom = (S, D) => !!(S.strazhT > 0 && S.t < S.strazhT + D.strazh.vtoroe.shchit_s);

// «Обратная сторона» (obratno у стража в urovni.json, числа и галочка — neon.json → svob.strazh_obratno; АРИЗ design/neon_svobodno/ariz_obratno_2312.md): взял Ядро стража — ты в нём, а всё построенное переходит ему вместе со старым Ядром. Планет и искр у сторон становится поровну: лишние планеты гаснут (ничьи, garn искр), не меньше min у каждого,
// сумму искр остальные делят почти поровну: часть перевеса игрока (pereves) остаётся с ним, его доля — в пределах dolya, в планете не больше do. Броня и сжатие считают время с chasy_s-й секунды, щит у обоих, эха больше нет, соперник молчит bot_zhdet_s секунд: игрок находит себя. Проиграл после обмена — faza 1: партия начинается сразу с другой стороны.
export const obmenVkl = Z => !!(Z && Z.obratno), chasy = S => S.zhdet ? 0 : S.t - (S.tObmen || S.tSon || 0) /* бой ждёт первого выстрела игрока (случайное поле стоит, первая партия новичка): часы щита и «Сжатия» не идут */;
function obmen(S, O) { const pl = v => S.doma.filter(d => d.vlad === v && d.tip !== 'hq'); S.tObmen = S.t - O.chasy_s; S.botZhdet = O.bot_zhdet_s; const sl = v => S.doma.reduce((q, d) => q + (d.vlad === v ? d.n : 0), 0), a = sl(1), b = sl(2), dol = Math.min(O.dolya[1], Math.max(O.dolya[0], 0.5 + O.pereves * (a / (a + b || 1) - 0.5))); S.ekho = []; S.osada = [0, 0, 0];
  for (const d of S.doma) { if (d.vlad) d.vlad = 3 - d.vlad; d.ochered = []; d.plan = null; d.zas = null; d.prosh = null; d.kor = null; if (d.tip === 'hq') d.n = O.n; }
  const blizko = (v, a) => { const h = yadro(S, v); return a.sort((p, q) => Math.hypot(p.x - h.x, p.y - h.y) - Math.hypot(q.x - h.x, q.y - h.y)); }, vsego = pl(1).length + pl(2).length, n = Math.max(Math.min(O.min, vsego >> 1), Math.min(pl(1).length, pl(2).length));
  for (const v of [1, 2]) while (pl(v).length < n) blizko(v, pl(3 - v))[0].vlad = v; // у жадного не осталось ничего: ближние к новому Ядру планеты его
  for (const v of [1, 2]) for (const d of blizko(v, pl(v)).slice(n)) { d.vlad = 0; d.n = O.garn; }
  const vse = pl(1).concat(pl(2)).reduce((q, d) => q + d.n, 0); for (const v of [1, 2]) for (const d of pl(v)) d.n = Math.min(O.do, vse * (v === 1 ? dol : 1 - dol) / n); }

// «Пояс кормит Ядро» (kormit): Ядро стража само не растёт; раз в kazhdye_s секунд все его планеты разом отдают ему по искре из своих. Взял планету или заслонил дорогу своей — струйка кончилась. Между порциями Ядро голодает: тает на golod искр. Кормильцев больше — толстеет, меньше — худеет.
export const rostYadra = (D, d) => D.strazh && D.strazh.kormit && d.vlad === 2 && d.tip === 'hq' ? 0 : 1;
export function shag(S, D, dt, iskra) { const Z = D.strazh; if (!Z) return; const i = st(S), h = yadro(S, 2);
  if (Z.kormit && h && (S.kormT = (S.kormT ?? Z.kormit.pervaya_s) - dt) <= 0) { S.kormT = Z.kormit.kazhdye_s[i]; let n = 0; for (const d of S.doma) if (d.vlad === 2 && d !== h && d.n >= Z.kormit.ot) { d.n -= 1; n++; iskra(S, D, d, { v: h.id, cel: h.id, tx: h.x, ty: h.y, vet: 0 }); S.voiny[S.voiny.length - 1].korm = 1; } const g = Z.kormit.golod[i]; if (n) S.sob.push({ tip: 'strazh_korm', dom: h.id, vlad: 2, n }); if (n < g) S.sob.push({ tip: 'strazh_golod', dom: h.id, vlad: 2, n }); }
  if (Z.kormit && h) h.n = Math.max(Math.min(1, h.n), h.n - Z.kormit.golod[i] / Z.kormit.kazhdye_s[i] * dt); // Ядро всё время голодает: golod искр за промежуток, порция возвращает
  if (Z.dyh) { const v = vdoh(D, S.t) > 0; if (v !== !!S.vdoh) { S.vdoh = v; if (h) S.sob.push({ tip: v ? 'strazh_vdoh' : 'strazh_vydoh', dom: h.id, vlad: 2 }); } }
  if (Z.ekho && S.ekho && S.tObmen == null) { S.ekho = S.ekho.filter(e => { if (!e.d) return otvet(S, D, e, Z.ekho, i); const d = S.doma[e.d]; if (d.vlad !== 2 || S.t >= e.p.pora) return false; d.plan = e.p; return true; }); } } // ход соперника объявленное эхо не затирает

// «Дыхание» (dyh): Ядро стража раздувается vdoh_s секунд (искры летят как всегда), потом выдыхает — сносит твои искры прочь и закручивает вбок (vihr).
// Луч прицела гнётся так же, как полетят искры: поправку берёт рука. К Ядру не тянет никогда — это была бы автонаводка. vdoh: 0…1 — вдох, 0…−1 — выдох.
const medl = D => D.svob && D.svob.vremya_k || 1; // снаряды летят медленнее — страж дышит во столько же раз реже и мягче
export const vdoh = (D, t) => { const Y = D.strazh.dyh, q = t / medl(D) % Y.period_s; return q < Y.vdoh_s ? Math.sin(Math.PI * q / Y.vdoh_s) : -Math.sin(Math.PI * (q - Y.vdoh_s) / (Y.period_s - Y.vdoh_s)); };
export function tyaga(S, D, w, dt, t) { const Y = D.strazh && D.strazh.dyh, v = Y && w.vlad === 1 ? vdoh(D, t) : 0; if (v >= 0) return; const h = yadro(S, 2); if (!h) return; const dx = h.x - w.x, dy = h.y - w.y, L = Math.hypot(dx, dy) || 1; if (L > Y.dal) return;
  const a = Y.sila[st(S)] * v * (1 - L / Y.dal) * dt / medl(D); w.ux += (dx - dy * Y.vihr) / L * a; w.uy += (dy + dx * Y.vihr) / L * a; const n = Math.hypot(w.ux, w.uy) || 1; w.ux /= n; w.uy /= n; }

// «Эхо» (ekho): твой залп по чужому Сердце повторяет зеркально — с планеты напротив (нет её — с ближайшей к тому месту), через zad_s секунд. Его прицел виден сразу, как у любого хода соперника.
export function zalpIgroka(S, D, iz, tochka) { if (D.strazh && D.strazh.ekho && S.tObmen == null && !(S.doma[tochka.cel] && S.doma[tochka.cel].vlad === 1) && !tochka.ryad) (S.ekho || (S.ekho = [])).push({ x: iz.x, y: iz.y, tx: tochka.x, ty: tochka.y, rb: tochka.rb }); }
function otvet(S, D, e, E, i) { const dal = o => Math.hypot(o.x + e.x, o.y + e.y), d = S.doma.filter(o => o.vlad === 2 && o.n >= E.ot && !S.ekho.some(q => q.d === o.id)).sort((a, b) => dal(a) - dal(b))[0]; if (!d) return false;
  e.d = d.id; e.p = d.plan = { x: -e.tx, y: -e.ty, cel: -1, rb: e.rb ?? D.svob.fokus.igla, sila: E.sila[i], pora: S.t + E.zad_s[i], vl: 2 }; S.sob.push({ tip: 'strazh_ekho', dom: d.id, vlad: 2 }); return true; }
