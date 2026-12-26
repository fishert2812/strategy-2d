// Правила «Башен» без экрана: поле, рост гарнизонов, отряды, захват, бот. Числа — bashni.json.
// Владелец: 0 ничей, 1 игрок (синие, внизу), 2 соперник (красные, вверху).

export function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const mezhdu = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Поле зеркальное через середину: расклад каждый раз новый, но честный.
export function novayaPartiya(D, seed, uroven = 0) {
  const r = rng(seed), P = D.pole;
  const doma = [];
  const dom = (x, y, tip, vlad, n) => { doma.push({ id: doma.length, x, y, tip, vlad, n, ochered: [], strel: 0, udar: 0 }); };
  dom(0, -P.hq_y, 'hq', 1, D.doma.hq.start);
  dom(0, P.hq_y, 'hq', 2, D.doma.hq.start);
  const A = D.urok || D.ur; // поле нарочно, без случая: узел-урок или уровень блока (urovni.json)
  if (A) for (const [x, y, tip, n, zerk, vlad = 0] of A.doma) { dom(x, y, tip, vlad, n); if (zerk) dom(-x, -y, tip, vlad && 3 - vlad, n); } // узел-урок: поле нарочно, без случая
  if (A && A.chervo && D.chervo) { const [x, y, n] = A.chervo, a = doma.length; dom(x, y, 'chervo', 0, n); dom(-x, -y, 'chervo', 0, n); doma[a].para = a + 1; doma[a + 1].para = a; } // урок Червоточины: пара на месте
  const tipy = ['korzina', 'korobok', 'katushka'];
  const par = A ? 0 : P.par[0] + Math.floor(r() * (P.par[1] - P.par[0] + 1));
  const ser = P.seredina[Math.floor(r() * P.seredina.length)];
  const otTrona = D.popkorn ? D.popkorn.ot_trona : 0, svobodno = (x, y) => doma.every(d => Math.hypot(d.x - x, d.y - y) >= (d.tip === 'hq' ? Math.max(P.mezhdu, otTrona) : P.mezhdu)) && Math.hypot(x + x, y + y) >= P.mezhdu;
  if (!A && ser === 1) dom(0, 0, tipy[Math.floor(r() * 3)], 0, Math.round(D.nichyi.seredina[0] + r() * (D.nichyi.seredina[1] - D.nichyi.seredina[0])));
  if (!A && ser === 2) { const x = 1.9 + r() * 1.3, t = tipy[Math.floor(r() * 3)], n = Math.round(D.nichyi.seredina[0] + r() * (D.nichyi.seredina[1] - D.nichyi.seredina[0])); dom(-x, 0, t, 0, n); dom(x, 0, t, 0, n); }
  const chv = !A && !!D.chervo && r() < D.chervo.shans; // червоточина встаёт вместо одной обычной пары: планет на поле столько же
  let est = 0, popytki = 0;
  while (est < par - (chv ? 1 : 0) && popytki++ < 400) {
    const x = (r() * 2 - 1) * P.kraj_x, y = -(P.niz_y[0] + r() * (P.niz_y[1] - P.niz_y[0]));
    if (!svobodno(x, y)) continue;
    const t = est === 0 ? 'korzina' : tipy[Math.floor(r() * 3)]; // одна корзина рядом есть всегда: первая цель понятна
    const n = Math.round(D.nichyi.garnizon[0] + r() * (D.nichyi.garnizon[1] - D.nichyi.garnizon[0]));
    dom(x, y, t, 0, n); dom(-x, -y, t, 0, n); est++;
  }
  if (chv) { const C = D.chervo; // червоточина: зеркальная пара, по одной на каждой половине; искры из одной в другую прыгают мигом
    for (let i = 0; i < 80; i++) { const x = (r() * 2 - 1) * P.kraj_x, y = -(C.y[0] + r() * (C.y[1] - C.y[0])); if (!svobodno(x, y)) continue;
      const n = Math.round(C.garnizon[0] + r() * (C.garnizon[1] - C.garnizon[0])), a = doma.length; dom(x, y, 'chervo', 0, n); dom(-x, -y, 'chervo', 0, n); doma[a].para = a + 1; doma[a + 1].para = a; break; } }
  if (D.syurpriz && doma.length >= 4) { doma[doma.length - 1].dar = doma[doma.length - 2].dar = true; } // подарок над последней парой ничьих
  if (D.sop) { // причуда соперника (lestnica.js): запас на Троне, Пушка с начала
    doma[1].n += D.sop.start; if (D.sop.pushka) { const c = doma.filter(d => d.vlad === 0).sort((a, b) => mezhdu(a, doma[1]) - mezhdu(b, doma[1]))[0]; if (c) { c.tip = 'katushka'; c.vlad = 2; c.n = D.lestnica.pushka_n; } } }
  if (D.cel && D.cel.tip === 'derzhis') doma[1].n = Math.round(doma[1].n * D.cel.k); // «Продержись»: у соперника в Ядре в k раз больше
  return { t: 0, doma, voiny: [], sob: [], itog: 0, botT: D.urok && D.urok.son_s != null ? D.urok.son_s : D.bot.pervyj_hod_s, uroven: Math.max(0, Math.min(D.bot.dumaet_s.length - 1, uroven)), r, sled: 1, poslano: 0, bezRad: -(D.rezh ? D.rezh.razgon_s : 0), podarokT: -99, kombo: 0, komboT: -99, rezhim: '', poslT: -99, zevokDo: -1, zevokSled: 0, volny: [], uzly: [] };
}

// Послать долю гарнизона из дома в дом. Воины выходят по одному, гарнизон тает на глазах.
export function poslat(S, D, izId, vId, vTakt = false) { // vTakt: посыл точно в долю — сверху идут дарёные воины, гарнизон за них не платит
  const iz = S.doma[izId], v = S.doma[vId];
  if (!iz || !v || iz === v || iz.vlad === 0 || S.itog) return 0;
  if (D.etazhi && S.berezhEt === iz.vlad && iz.tip !== 'hq' && (iz.et || 0) < D.etazhi.max && iz.n >= D.etazhi.berech * D.etazhi.F) return 0; // компьютер знает «Этажи»: с планеты, что копит этаж, он не шлёт (S.berezhEt — его сторона)
  const zanyato = iz.ochered.reduce((s, o) => s + o.ost, 0);
  const k = Math.ceil((Math.floor(iz.n) - zanyato) * D.posyl.dolya);
  if (k < 1) return 0;
  const dar = vTakt && D.takt ? Math.ceil(k * D.takt.bonus) : 0;
  if (D.nit) { const l = mezhdu(iz, v) || 1; iz.nit = vId; iz.nitDo = S.t + D.nit.zhivet_s; iz.nak = 0; iz.lx = (v.x - iz.x) / l; iz.ly = (v.y - iz.y) / l; } // «Нить»: жест оставляет нить к цели; со стороны нити планета закрыта щитом
  iz.ochered.push({ v: vId, ost: k, t: 0, dar }); if (D.rozhd && D.rost === 'posev' && D.posev) poseyat(S, D, iz, v, k);
  if (iz.vlad === 1) { S.poslano++; S.poslT = S.t; }
  return k + dar;
}

export function shag(S, D, dt) {
  if (S.itog) return;
  S.t += dt;
  if (D.cel && S.t >= D.cel.t_s) { if (D.cel.tip === 'derzhis') { S.itog = 1; S.uderzhal = true; S.sob.push({ tip: 'konec', kto: 1, uderzhal: true }); } else { S.itog = 2; S.neUspel = true; S.sob.push({ tip: 'konec', kto: 2, ne_uspel: true }); } return; } // время цели вышло: «Продержись» — выстоял, «Успей» — не успел
  const V = D.voin;
  for (const d of S.doma) {
    const T0 = D.doma[d.tip], E = D.etazhi; // «Этажи»: своя планета (не Ядро) держит F искр derzhat_s секунд — этаж: рост и потолок выше
    if (E && d.tip !== 'hq' && d.vlad) { if (d.n >= E.F) { d.etT = (d.etT || 0) + dt; if (d.etT >= E.derzhat_s && (d.et || 0) < E.max) { d.et = (d.et || 0) + 1; d.etT = 0; S.sob.push({ tip: 'etazh', dom: d.id, vlad: d.vlad, et: d.et }); } } else d.etT = 0; }
    const T = E && d.et ? { ...T0, rost: T0.rost * Math.pow(E.rost_k, d.et), potolok: T0.potolok + E.potolok_plus * d.et } : T0;
    if (D.nit && d.nit != null) { if (!d.vlad || S.t > d.nitDo) { d.nit = null; d.lx = d.ly = null; } // нить погасла — щит погас
      else { d.nak = (d.nak || 0) + T.rost * D.nit.dolya * dt; if (d.nak >= 1 && d.n >= 2 && !d.ochered.length) { const k = Math.min(Math.floor(d.nak), Math.floor(d.n) - 1); d.nak -= k; d.ochered.push({ v: d.nit, ost: k, t: 0, dar: 0, nit: 1 }); S.poNiti = (S.poNiti || 0) + k; } } } // пока нить жива, рост планеты сам уходит по ней
    if (d.vlad && d.n < T.potolok) d.n = Math.min(T.potolok, d.n + T.rost * dt * (d.vlad === 2 && S.rezhim === 'zlost' ? D.rezh.zlost_rost : 1) * (D.sop && d.vlad === 2 && d.tip === 'hq' ? D.sop.hq_rost : 1));
    if (d.udar > 0) d.udar -= dt;
    if (D.kipyatok && d.vlad && (!D.kipyatok.tolko || d.vlad === D.kipyatok.tolko) && d.n >= Math.min(T.potolok, D.kipyatok.potolok) - 0.01) { d.n = Math.min(d.n, Math.max(Math.min(T.potolok, D.kipyatok.potolok), d.n - dt * 3)); // кипяток: полная башня сама шлёт половину в ближайшую чужую
      if (!d.ochered.length && S.t - (d.kipT == null ? -99 : d.kipT) >= D.kipyatok.pauza_s) { const c = S.doma.filter(x => x.vlad !== d.vlad).sort((p, q) => mezhdu(p, d) - mezhdu(q, d))[0]; if (c) { d.kipT = S.t; const bylo = S.poslano; poslat(S, D, d.id, c.id); S.poslano = bylo; S.sob.push({ tip: 'kipit', dom: d.id, vlad: d.vlad }); } } }
    // выход отряда
    const o = d.ochered[0];
    if (o) {
      o.t -= dt;
      while (o.t <= 0 && (o.ost > 0 && d.n >= 1 || o.dar > 0)) {
        o.t += V.vyhod_s; if (o.ost > 0 && d.n >= 1) { o.ost--; d.n -= 1; } else o.dar--;
        const c = S.doma[o.v], L = mezhdu(d, c) || 1, px = -(c.y - d.y) / L, py = (c.x - d.x) / L, b = (S.r() * 2 - 1) * V.razbros;
        const skok = d.tip === 'chervo' && d.para === o.v && D.chervo ? 1 - D.chervo.vyhod / L : 0; if (skok) S.sob.push({ tip: 'skachok', iz: d.id, v: c.id, vlad: d.vlad });
        S.voiny.push({ ox: d.x + (c.x - d.x) * skok, oy: d.y + (c.y - d.y) * skok, id: S.sled++, vlad: d.vlad, x: d.x + px * b + (c.x - d.x) * skok, y: d.y + py * b + (c.y - d.y) * skok, v: o.v, bok: b, iz: d.tip, sk: V.skorost * (D.sop && d.vlad === 2 ? Math.max(T.skorost || 1, D.sop.skorost) * Math.min(1, D.sop.skorost) : T.skorost || 1) * (0.92 + S.r() * 0.16) });
        S.sob.push({ tip: 'vyhod', dom: d.id, vlad: d.vlad });
      }
      if ((o.ost <= 0 || d.n < 1) && !(o.dar > 0)) d.ochered.shift();
    }
    // катушка стреляет по чужим рядом
    if (d.tip === 'katushka' && d.vlad) {
      d.strel -= dt;
      if (d.strel <= 0) {
        let cel = null, best = T.radius;
        for (const w of S.voiny) { if (w.vlad === d.vlad || w.ubit) continue; const L = Math.hypot(w.x - d.x, w.y - d.y); if (L < best) { best = L; cel = w; } }
        if (cel) { cel.ubit = true; d.strel = T.pauza; S.sob.push({ tip: 'vystrel', dom: d.id, x: cel.x, y: cel.y, vlad: d.vlad }); } else d.strel = 0;
      }
    }
  }
  if (D.veter) S.veter = Math.floor(S.t / D.veter.smena_s) % 2 ? -1 : 1;
  if (D.obmen) obmen(S, D, dt);
  for (const w of S.voiny) {
    if (w.ubit) continue;
    const c = S.doma[w.v], dx = c.x - w.x, dy = c.y - w.y, L = Math.hypot(dx, dy);
    if (L <= V.doshel) { w.ubit = true; prishel(S, D, w, c); continue; }
    w.x += dx / L * w.sk * dt + (D.veter ? D.veter.sila * S.veter * dt : 0); w.y += dy / L * w.sk * dt; w.dx = dx; w.put = (w.put || 0) + w.sk * dt;
  }
  if (D.sshibka) sshibki(S, D, dt);
  if (D.rozhd && D.rost === 'zhar' && D.zhar) zharko(S, D, dt); if (D.rozhd && D.rost === 'pochka' && D.pochka) pochki(S, D, dt); if (D.rozhd && D.rost === 'posev' && D.posev) posevy(S, D);
  if (S.voiny.length && S.voiny.some(w => w.ubit)) S.voiny = S.voiny.filter(w => !w.ubit);
  // бот соперника
  if (S.volny.length) { const gotovy = S.volny.filter(v => v.t <= S.t); if (gotovy.length) { S.volny = S.volny.filter(v => v.t > S.t); for (const v of gotovy) volna(S, D, v); } }
  // режиссёр радости: меряет игрока и подстраивает соперника на лету (числа — bashni.json, rezh)
  const Z = D.rezh; let k = 1, mir = false; S.bezRad += dt;
  if (Z && Z.vkl) {
    const a = sila(S, 1), b = sila(S, 2), dol = a / (a + b || 1);
    const aktiven = S.t - S.poslT < Z.aktiv_s; // стоящему на месте поблажек нет
    if (aktiven && (S.bezRad > Z.pauza_s || dol < Z.tonet) && S.t >= S.zevokSled) { S.zevokDo = S.t + Z.zevok_s; S.zevokSled = S.zevokDo + Z.zevok_pauza_s; }
    if (S.t < S.zevokDo) { k = Z.zevok_k; mir = true; S.rezhim = 'zevok'; }
    else if (dol > Z.davit) { k = Z.zlost_k; S.rezhim = 'zlost'; } else S.rezhim = '';
    if (aktiven && S.bezRad > Z.podarok_s && S.t - S.podarokT > Z.podarok_pauza_s) podarok(S, Z);
  }
  S.botT -= dt / k;
  if (S.botT <= 0) { S.botT = D.bot.dumaet_s[S.uroven] * (0.8 + S.r() * 0.4); botHod(S, D, 2, D.bot.oshibka[S.uroven], mir); }
}

// Подарок: у ближней к игроку чужой постройки защитники разбегаются — лёгкая добыча, когда радости давно не было.
function podarok(S, Z) {
  const moi = S.doma.filter(d => d.vlad === 1); if (!moi.length) return;
  const bliz = d => Math.min(...moi.map(m => mezhdu(m, d)));
  const kand = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq' && d.n > Z.podarok_n).sort((p, q) => (p.vlad - q.vlad) * 100 + bliz(p) - bliz(q))[0];
  if (!kand) return;
  kand.n = kand.vlad ? Math.max(Z.podarok_n, kand.n * 0.5) : Z.podarok_n; S.podarokT = S.t; S.sob.push({ tip: 'podarok', dom: kand.id });
}

// Смена владельца: общая для штурма и для волны цепной реакции. glub — звено цепи (0 — обычный штурм).
export const vesVoina = (D, w) => D.kom && (!D.kom.tolko || w.vlad === D.kom.tolko) ? Math.min(D.kom.max, 1 + D.kom.za_kletku * (w.put || 0)) : 1; // снежный ком: дальний путь — тяжёлый удар
// Великий обмен: кто долго давит, тот меняется числами с соперником — зеркальные башни обмениваются гарнизонами. Воины в пути остаются.
function obmen(S, D, dt) {
  const O = D.obmen; if (S.obmenByl) return;
  if (S.obOtschet != null) { S.obOtschet -= dt; if (S.obOtschet > 0) return; S.obmenByl = true; S.obOtschet = null;
    for (const a of S.doma) { const b = S.doma.find(x => x.id > a.id && Math.abs(x.x + a.x) < 1e-6 && Math.abs(x.y + a.y) < 1e-6); if (!b) continue; const n = a.n; a.n = b.n; b.n = n; a.ochered = []; b.ochered = []; }
    S.sob.push({ tip: 'obmen' }); return; }
  const a = sila(S, 1), b = sila(S, 2), dol = a + b ? a / (a + b) : 0.5;
  S.obDerzh = S.t >= O.ne_ranshe_s && (dol > O.dolya || dol < 1 - O.dolya) ? (S.obDerzh || 0) + dt : 0;
  if (S.obDerzh >= O.derzhat_s) { S.obOtschet = O.otschet_s; S.sob.push({ tip: 'obmen_skoro' }); }
}
function zahvatit(S, D, c, vlad, glub) {
  const byl = c.vlad; c.vlad = vlad; c.n = 1; c.ochered = []; c.strel = 0.4; c.nit = null; c.lx = c.ly = null; /* захват рвёт нить и снимает щит */ if (D.etazhi && c.et) { c.et--; c.etT = 0; S.sob.push({ tip: 'etazh_snyat', dom: c.id, et: c.et }); } if (D.svezh && byl && byl !== vlad && c.tip !== 'hq') c.svezhDo = S.t + D.svezh.s;
  S.sob.push({ tip: 'zahvat', dom: c.id, vlad, byl, glub }); if (byl === 1) S.poteryano = (S.poteryano || 0) + 1; // для звёзд: игрок потерял планету
  if (c.dar && D.syurpriz) { c.dar = false; const Y = D.syurpriz, x = S.r(), chto = x < Y.shans[0] ? 'plus' : x < Y.shans[0] + Y.shans[1] ? 'vzryv' : 'kloun'; // сюрприз в башне
    if (chto === 'plus') c.n += Y.plus; else if (chto === 'kloun') c.n = 1;
    else for (const o of S.doma) if (o.vlad !== vlad && o !== c && mezhdu(o, c) <= Y.radius) o.n = Math.max(o.vlad ? 1 : 0, o.n - Y.vzryv / (D.doma[o.tip].bronya || 1));
    S.sob.push({ tip: 'dar', dom: c.id, vlad, chto }); }
  if (vlad === 1) { S.bezRad = 0; S.zahvatov = (S.zahvatov || 0) + 1; }
  const K = D.kombo; // серия: захваты подряд дают бонусных воинов — честно, обеим сторонам
  if (K && !(K.tolko_igrok && vlad !== 1)) { const q = (S.serii = S.serii || { 1: { n: 0, t: -99 }, 2: { n: 0, t: -99 } })[vlad]; q.n = S.t - q.t <= K.okno_s ? q.n + 1 : 1; q.t = S.t; if (vlad === 1) { S.kombo = q.n; S.komboMax = Math.max(S.komboMax || 0, q.n); }
    if (q.n >= 2) { const bonus = Math.min(K.bonus_max, (q.n - 1) * K.bonus); c.n += bonus; S.sob.push({ tip: 'kombo', dom: c.id, n: q.n, bonus, vlad }); } }
  if (c.tip === 'hq') { S.itog = vlad; S.sob.push({ tip: 'konec', kto: vlad }); return; }
  if (vlad === 1 && D.cel && D.cel.tip === 'uspej' && S.zahvatov >= D.cel.n) { S.itog = 1; S.sob.push({ tip: 'konec', kto: 1, uspel: true }); return; } // цель «Успей»: зажёг сколько надо
  const C = D.cep; if (C && glub < C.glubina) S.volny.push({ t: S.t + C.zaderzhka_s, dom: c.id, vlad, glub: glub + 1 });
}

// Цепная реакция: взятая башня через миг бьёт волной по чужим соседям; слабые переходят и бьют дальше.
function volna(S, D, v) {
  const C = D.cep, o = S.doma[v.dom]; if (o.vlad !== v.vlad || S.itog) return;
  const uron = Math.max(1, C.uron - (v.glub - 1) * C.zatuhanie); S.sob.push({ tip: 'volna', dom: o.id, vlad: v.vlad, glub: v.glub });
  for (const c of S.doma) {
    if (c.vlad === v.vlad || mezhdu(c, o) > C.radius) continue;
    c.udar = 0.6;
    if (c.tip === 'hq') { c.n = Math.max(1, c.n - uron / (D.doma.hq.bronya || 1)); continue; }
    if (c.n <= uron) zahvatit(S, D, c, v.vlad, v.glub); else c.n -= uron;
  }
}

// Сшибка на дороге: чужие воины, сойдясь, вяжутся в узел; все, кто подбежал, влетают в него. Стихло — узел лопается,
// и решает закон толпы: у большей стороны выживает корень из (a² − b²). 20 на 12 — прошли 16; поровну — никто.
// Вселенная растёт: сшибки греют её, и когда в них сошлось iskr воинов, очередная сшибка рождает на своём месте новую ничью планету. Числа — neon.json (rozhd). Честно для обоих: планета ничья.
// Вселенная растит узлы. posadit — общая посадка новой ничьей планеты у точки (x, y): не в тесноте, не за краем, не больше max за партию и planet_max на поле, не чаще pauza_s.
function posadit(S, D, x, y, garn) { const R = D.rozhd, P = D.pole;
  if ((S.rozhdeno || 0) >= R.max || S.doma.length >= R.planet_max || S.t - (S.rozhdT == null ? -99 : S.rozhdT) < R.pauza_s) return null;
  const mozhno = (x, y) => Math.abs(x) <= P.shir / 2 - R.kraj && Math.abs(y) <= P.vys / 2 - R.kraj && S.doma.every(d => Math.hypot(d.x - x, d.y - y) >= R.mezhdu), ot = { x, y }, f0 = S.r() * 6.283; let est = mozhno(x, y);
  for (let r = R.shag; !est && r <= R.daleko; r += R.shag) for (let k = 0; k < 12 && !est; k++) { const qx = ot.x + Math.cos(f0 + k * 0.5236) * r, qy = ot.y + Math.sin(f0 + k * 0.5236) * r; if (mozhno(qx, qy)) { x = qx; y = qy; est = true; } } // тесно — узел вылетает на ближайшее свободное место
  if (!est) return null; garn = garn || R.garnizon;
  const d = { id: S.doma.length, x, y, tip: R.tipy[Math.floor(S.r() * R.tipy.length)], vlad: 0, n: Math.round(garn[0] + S.r() * (garn[1] - garn[0])), ochered: [], strel: 0, udar: 0, rozhden: S.t };
  S.doma.push(d); S.rozhdeno = (S.rozhdeno || 0) + 1; S.rozhdT = S.t; S.sob.push({ tip: 'rozhd', dom: d.id, x, y, ot }); return d; }
export function rodit(S, D, x, y, iskr) { const R = D.rozhd; // звезда из сшибки: каждая сшибка греет вселенную; нагрелась до iskr — следующая сшибка рождает звезду
  S.zhar = (S.zhar || 0) + iskr; if (S.zhar < R.iskr) return null; const d = posadit(S, D, x, y); if (d) S.zhar = 0; return d; }
export function zharko(S, D, dt) { const Z = D.zhar, K = S.teplo || (S.teplo = new Map()); // узел там, где жарко: клетка, через которую пролетело больше всего искр, раз в kazhdye_s рождает планету
  for (const w of S.voiny) if (!w.ubit) { const k = Math.round(w.x / Z.kletka) + '_' + Math.round(w.y / Z.kletka); K.set(k, (K.get(k) || 0) + dt); }
  S.zharT = (S.zharT == null ? Z.pervyj_s : S.zharT) - dt; if (S.zharT > 0) return null; S.zharT = Z.kazhdye_s;
  let luch = null, mx = Z.porog; for (const [k, v] of K) if (v > mx && S.doma.every(d => Math.hypot(d.x - k.split('_')[0] * Z.kletka, d.y - k.split('_')[1] * Z.kletka) >= Z.ot_planet)) { mx = v; luch = k; }
  const d = luch ? posadit(S, D, luch.split('_')[0] * Z.kletka, luch.split('_')[1] * Z.kletka) : null; for (const [k, v] of K) K.set(k, v * Z.ostyvaet); return d; } // каждый срок поле остывает: жарко только там, где летают сейчас
// Сигнал сеет узел: большой отряд (от iskr искр) на дальнем пути (от dal) оставляет посередине пути новый ничей узел — он проклюнется, когда там пролетит середина отряда
function poseyat(S, D, iz, v, k) { const C = D.posev, L = mezhdu(iz, v); if (k < C.iskr || L < C.dal || iz.tip === 'chervo' && iz.para === v.id) return; (S.posevy || (S.posevy = [])).push({ t: S.t + L / 2 / D.voin.skorost + k * D.voin.vyhod_s / 2, x: (iz.x + v.x) / 2, y: (iz.y + v.y) / 2, ot: { x: iz.x, y: iz.y } }); }
export function posevy(S, D) { if (!S.posevy || !S.posevy.length) return null; const g = S.posevy.findIndex(p => p.t <= S.t); if (g < 0) return null; const p = S.posevy.splice(g, 1)[0], d = posadit(S, D, p.x, p.y, D.posev.garnizon); if (d) S.sob[S.sob.length - 1].ot = p.ot; return d; }
export function pochki(S, D, dt) { const C = D.pochka; let rod = null; // почкование: планета, что держит ot искр дольше derzhit_s, выпускает рядом маленький ничей узел и платит за него долей cena
  for (const d of S.doma) { if (!d.vlad || d.n < C.ot) { d.polnT = 0; continue; } d.polnT = (d.polnT || 0) + dt; if (d.polnT < C.derzhit_s || rod) continue; d.polnT = 0; const f = Math.atan2(-d.y, -d.x) + (S.r() - 0.5) * C.razbros, q = posadit(S, D, d.x + Math.cos(f) * C.ryadom, d.y + Math.sin(f) * C.ryadom, C.garnizon); if (q) { d.n -= Math.round(d.n * C.cena); S.sob[S.sob.length - 1].ot = { x: d.x, y: d.y }; rod = q; } }
  return rod; }
function sshibki(S, D, dt) {
  const Z = D.sshibka, zh = S.voiny.filter(w => !w.ubit);
  for (const w of zh) for (const u of S.uzly) if (Math.hypot(w.x - u.x, w.y - u.y) <= Z.vlet) { w.ubit = true; u.kto[w.vlad].push(w); u.tish = 0; break; }
  const A = zh.filter(w => !w.ubit && w.vlad === 1), B = zh.filter(w => !w.ubit && w.vlad === 2);
  for (const a of A) for (const b of B) { if (a.ubit) break; if (b.ubit || Math.hypot(a.x - b.x, a.y - b.y) > Z.radius) continue;
    a.ubit = b.ubit = true; const u = { id: S.sled++, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, kto: [null, [a], [b]], tish: 0 }; S.uzly.push(u); S.sob.push({ tip: 'uzel', x: u.x, y: u.y }); }
  for (const u of S.uzly) { u.tish += dt; if (u.tish < Z.tishina) continue; u.vse = true;
    const a = u.kto[1].length, b = u.kto[2].length, pob = a > b ? 1 : b > a ? 2 : 0, k = pob ? Math.round(Math.sqrt(Math.abs(a * a - b * b))) : 0;
    if (pob) u.kto[pob].slice(0, k).forEach((w, i) => { const f = i * 2.4, r = Math.min(0.45, 0.08 * Math.sqrt(i)); w.ubit = false; w.x = u.x + Math.cos(f) * r; w.y = u.y + Math.sin(f) * r; S.voiny.push(w); });
    S.sshibok = (S.sshibok || 0) + 1; S.sob.push({ tip: 'sshibka', x: u.x, y: u.y, a, b, vlad: pob, proshlo: k, bolshaya: a + b > Z.bolshoj }); if (D.rozhd && (D.rost || 'sshibka') === 'sshibka') rodit(S, D, u.x, u.y, a + b); }
  if (S.uzly.some(u => u.vse)) S.uzly = S.uzly.filter(u => !u.vse);
}

function prishel(S, D, w, c) {
  if (c.vlad === w.vlad) { c.n += 1; S.sob.push({ tip: 'podmoga', dom: c.id, vlad: w.vlad }); return; }
  const mn = mnozhStrat(S, D, c, w.ox ?? w.x, w.oy ?? w.y); if (mn < 1 && c.lx != null) S.sob.push({ tip: 'shchit', dom: c.id, x: w.x, y: w.y, vlad: w.vlad });
  c.n -= vesVoina(D, w) * mn / (D.doma[c.tip].bronya || 1); c.udar = 1.2; // главную башню пробить труднее: один её защитник стоит нескольких нападающих
  const chej = c.vlad; if (c.n < 0) zahvatit(S, D, c, w.vlad, 0); else S.sob.push({ tip: 'udar', dom: c.id, vlad: w.vlad, ost: c.n });
  if (chej && !D.sshibka && D.rozhd && D.rozhd.boj && (D.rost || 'sshibka') === 'sshibka') rodit(S, D, c.x, c.y, D.rozhd.boj); // без сшибки на дороге вселенную греет бой у планеты: каждая искра, ударившая в чужую планету, даёт boj тепла
}

// Ход бота: самая выгодная цель, на которую хватает половин гарнизонов из ближних домов.
export function botHod(S, D, kto, oshibka = 0, mir = false) { // mir: бот «зевает» — берёт только ничьи постройки, игрока не трогает
  const B = D.bot, moi = S.doma.filter(d => d.vlad === kto);
  if (!moi.length) return false;
  const vPuti = {}; for (const w of S.voiny) if (w.vlad === kto) vPuti[w.v] = (vPuti[w.v] || 0) + 1;
  for (const d of moi) for (const o of d.ochered) vPuti[o.v] = (vPuti[o.v] || 0) + o.ost;
  const hody = [];
  for (const c of S.doma) {
    if (c.vlad === kto || mir && c.vlad !== 0) continue;
    const blizh = moi.slice().sort((a, b) => mezhdu(a, c) - mezhdu(b, c)).slice(0, B.istochnikov);
    const put = mezhdu(blizh[0], c) / D.voin.skorost;
    const nado = (c.n + (c.vlad ? D.doma[c.tip].rost * put : 0)) * (D.doma[c.tip].bronya || 1) + B.zapas - (vPuti[c.id] || 0);
    if (nado <= 0) continue;
    let sila = 0; const ist = [];
    for (const d of blizh) { const k = Math.ceil(Math.floor(d.n) * D.posyl.dolya); if (k < 2) continue; ist.push(d); sila += k; if (sila >= nado) break; }
    if (sila < nado) continue;
    hody.push({ c, ist, ves: (B.cena[c.tip] ?? D.doma[c.tip].cena) / (nado + put * 2) });
  }
  if (!hody.length && mir) return false;
  if (!hody.length) { // ни на что не хватает: стягиваем силы в дом, ближний к чужой кружке
    const vrag = S.doma.find(d => d.tip === 'hq' && d.vlad !== kto); if (!vrag || moi.length < 2) return false;
    const po = moi.slice().sort((a, b) => mezhdu(a, vrag) - mezhdu(b, vrag)), tyl = po[po.length - 1];
    if (tyl.n < 6) return false;
    poslat(S, D, tyl.id, po[0].id); return true;
  }
  hody.sort((a, b) => b.ves - a.ves);
  const h = S.r() < oshibka ? hody[Math.floor(S.r() * hody.length)] : hody[0];
  for (const d of h.ist) poslat(S, D, d.id, h.c.id);
  return true;
}

export const sila = (S, kto) => S.doma.reduce((s, d) => s + (d.vlad === kto ? d.n : 0), 0) + S.voiny.reduce((s, w) => s + (w.vlad === kto ? 1 : 0), 0);

// Проба режима «Стратегия» (design/neon_strategiya/fable/strategiya_fable.md). Числа — neon.json → nit, etazhi, svezh; без раздела правила нет.
// Щит нити: искра, что вышла со стороны нити (полукруг), бьёт в shchit раз слабее. У Ядра щита нет. lx, ly — куда смотрит нить (можно дать пробные).
export function mnozhShchit(D, c, ox, oy, lx = c.lx, ly = c.ly) { const N = D.nit; if (!N || !N.shchit || !c.vlad || lx == null || c.tip === 'hq') return 1; return (ox - c.x) * lx + (oy - c.y) * ly >= 0 ? 1 / N.shchit : 1; }
export function mnozhStrat(S, D, c, ox, oy) { let m = mnozhShchit(D, c, ox, oy); if (D.svezh && c.vlad && c.svezhDo > S.t) m /= D.svezh.k; return m; } // «Свежий захват»: взятая у соперника планета s секунд держит удар в k раз крепче
