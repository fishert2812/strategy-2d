// dom.js — «Дом-галактика» (галочка sv_dom, выключена; АРИЗ design/neon_dom/ariz_dom_1812.md; план 18.12, раздел 5.11).
// На доме одна МОЯ звезда. Звезда следующего боя пульсирует, имя стоит у неё. Друг — справа вверху, счёт вечера под именем,
// дуэли вечера роятся за ним. Письма кружат у моей звезды и по очереди подлетают к ней; у каждого рода письма свой вид.
// Жест: палец от моей звезды к телу, отпускание на горящей цели запускает её (GS.zapusk). Мимо — ничего.
// Модуль рисует на холсте карты её же кистями. GS — что даёт карта: razmer() → { W, H }, put() → звёзды пути (первая — бой),
// boj() → { n, iz }, dannye() → { drug: { imya, schet } | null, pisma: [род | письмо почты { id, rod, imya, t }] }, tekst, sl(s) («Без слов»), zapusk(k), chas(t) → «21:14».
// K — кисти и числа: svet, luchi, disk, luch, oblako, smes, vHex, hex, mulberry32, V (galaktika.json → dom).
export function sozdat(GS, K) {
  const { svet, luchi, disk, luch, oblako, smes, vHex, hex, mulberry32, V } = K, TAU = Math.PI * 2, SHR = 'Inter, -apple-system, system-ui, sans-serif';
  const svetlee = (c, k) => vHex(smes(hex(c), [255, 255, 255], k));
  const zn = {}; function znachok(im, c) { const kl = im + c, q0 = zn[kl]; if (q0) return q0.cv; const q = zn[kl] = { cv: null }, img = new Image(); img.onload = () => { const s = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d'); g.drawImage(img, 0, 0, 64, 64); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, 64, 64); q.cv = s; }; img.src = 'ik/' + im + '.svg'; return null; } // значок письма — файл из ik/, окрашенный в цвет отправителя (значки кодом не рисуем)
  let zh = null, pos = null, denP = null; const gor = {}; // zh — жест от моей звезды; pos — раскладка последнего кадра; gor — насколько разгорелась цель
  function raskl() { const { W, H } = GS.razmer(), x = W / 2, y = Math.round(H * V.moya.y), R = V.moya.r, d = GS.dannye();
    const put = GS.put().slice(0, V.put.length).map((m, i) => ({ k: i ? 'put' + i : 'boj', x: x + V.put[i][0], y: y + V.put[i][1], m }));
    return { x, y, R, d, put, drug: { k: d.drug ? 'drug' : 'mesto', x: x + V.drug.dx, y: y + V.drug.dy }, pis: [] }; }
  function tekst(ctx, s, x, y, px, c, ves = 600, vyr = 'center') { ctx.font = `${ves} ${px}px ${SHR}`; ctx.textAlign = vyr; ctx.fillStyle = c; ctx.fillText(s, x, y); }
  function ris(ctx, t, A) { const P = pos = raskl(), { x: cx, y: cy, R: Rc, d } = P, mc = V.moya.c, mcB = svetlee(mc, 0.55), dc = V.drug.c, cel = zh && zh.cel;
    for (const k in gor) gor[k] *= 0.86; if (cel) gor[cel] = Math.min(1, (gor[cel] || 0) + 0.25); const g = k => gor[k] || 0;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // путь похода: первая звезда — следующий бой, она живее всех (крупнее, пульсирует, длинные лучи); дальние тише
    P.put.forEach((q, i) => { const Z = q.m.Z, gq = g(q.k), boj = !i, pu = boj ? 0.5 + 0.5 * Math.sin(t * TAU / V.boj.puls_s) : 0, a = A * V.put_a[i] * (1 + 0.15 * gq), R = 7.5 * (0.55 + 0.65 * Z.r) * (boj ? V.boj.razmer * (1 + 0.1 * pu) : 1 - 0.1 * i) * (1 + 0.3 * gq); q.r = Math.max(16, R * 2);
      svet(ctx, q.x, q.y, R * (5 + 6 * Z.svet) * (1 + 0.3 * gq + 0.35 * pu), Z.c, Math.min(1, a * (0.7 + 0.3 * pu))); if (gq > 0.02) { svet(ctx, q.x, q.y, 70, mc, A * 0.55 * gq); svet(ctx, q.x, q.y, 26, '#ffffff', A * 0.4 * gq, 2); }
      svet(ctx, q.x, q.y, R * 1.5, svetlee(Z.c, 0.7), Math.min(1, a * 1.1), 2);
      luchi(ctx, q.x, q.y, R * (boj ? 5 + 2.5 * pu : 2.2 + 2 * Z.svet), Z.c, a * (boj ? 0.6 + 0.3 * pu : 0.25), boj ? t * 0.05 : 0.05, boj ? 0 : 0.25); if (boj) luchi(ctx, q.x, q.y, R * 2.6, svetlee(Z.c, 0.5), a * 0.4, TAU / 8 - t * 0.08, 0); });
    // письма: кружат у моей звезды и по очереди подлетают к ней. Род виден по телу: от друга — малая звезда его лучей, от студии — белый блик-крест, подарок — тёплая пара
    d.pisma.forEach((pm, i) => { const rod = pm.rod || pm, pal = V.pisma.palitra, c = rod === 'drug' && pm.ot && pal ? pal[[...pm.ot].reduce((a, s) => (a * 31 + s.charCodeAt(0)) % 9973, 7) % pal.length] : V.pisma.cveta[rod] || '#f4f6ff', /* письмо несёт цвет отправителя: у каждого друга свой */ f = V.pisma.duga[0] + (i + 0.5) / d.pisma.length * (V.pisma.duga[1] - V.pisma.duga[0]) + V.pisma.kach * Math.sin(t * V.pisma.skorost * TAU + i * 1.9), /* письма держатся нижней дуги: верх отдан бою и другу */ pd = Math.pow(Math.max(0, Math.sin(t * TAU / V.pisma.podlet[1] + i * 2.1)), 6) * V.pisma.podlet[0];
      const x = cx + Math.cos(f) * (V.pisma.orbita[0] - pd), y = cy + Math.sin(f) * (V.pisma.orbita[1] - pd), k = 'p' + i, gq = g(k), mg = 0.8 + 0.2 * Math.sin(t * (2.3 + i * 0.7) + i * 2), cB = svetlee(c, 0.55); P.pis.push({ k, x, y, r: 16, rod, id: pm.id || '', imya: pm.imya || '', c });
      const R = V.pisma.razmer * (1 + V.pisma.gorit_k * gq), zk = znachok(V.pisma.znachki[rod] || 'sparkles', cB);
      svet(ctx, x, y, R * 3.2, c, A * (0.7 + 0.3 * gq) * mg); if (gq > 0.02) { svet(ctx, x, y, 72, mc, A * 0.55 * gq); svet(ctx, x, y, 40, '#ffffff', A * 0.5 * gq); } /* цель жеста загорается */ svet(ctx, x, y, R * 1.5, c, A * 0.55, 2);
      if (zk) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = A; ctx.drawImage(zk, x - R, y - R, 2 * R, 2 * R); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1; } else svet(ctx, x, y, R, cB, A * mg, 2);
      if (pm.imya) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = A * (0.75 + 0.25 * gq); ctx.shadowColor = '#000'; ctx.shadowBlur = 6; tekst(ctx, pm.imya, x, y + R + 15, 12, cB, 700); if (pm.t) tekst(ctx, GS.chas(pm.t), x, y + R + 28, 11, '#c9cde0', 500); ctx.shadowBlur = 0; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter'; } }); /* у письма из почты — имя отправителя и время */
    // моя звезда: диск цвета игрока, свечение, свои лучи
    { const pu = 0.92 + 0.08 * Math.sin(t * 1.3); svet(ctx, cx, cy, Rc * 4.6 * pu, mc, A * 0.6); svet(ctx, cx, cy, Rc * 2.4, mcB, A * 0.55); const s = luch(mcB);
      const dn = GS.den ? GS.den() : null, DV = V.den; denP = dn; if (dn && DV) { const q = dn.segodnya ? 0 : dn.led ? 2 : 1, cl = q ? mcB : svetlee(mcB, 0.5), u0 = -TAU / 4 + (dn.n % 2 ? 0 : TAU / dn.n / 2); /* лучи дня: число — серия дней; сегодня играл — длинные и светлые, ждёт — короткие, лёд — почти без света и без дыхания. Луч — клин света, гаснущий к острию; вниз, на подпись, луч не смотрит */
        for (let j = 0; j < dn.n; j++) { const ug = u0 + j * TAU / dn.n + t * 0.02, L = Rc * DV.dlina[q] * (q === 2 ? 1 : 0.94 + 0.06 * Math.sin(t * 1.1 + j * 3)) * (j === dn.n - 1 ? dn.novyj : 1), w = DV.tolshch[q]; if (L < 1) continue; ctx.save(); ctx.translate(cx, cy); ctx.rotate(ug);
          for (const [k, a] of [[3.2, 0.22], [1, 1]]) { const g = ctx.createLinearGradient(Rc * 0.5, 0, Rc * 0.5 + L, 0); g.addColorStop(0, cl); g.addColorStop(0.2, cl); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.globalAlpha = A * DV.svet[q] * a; ctx.beginPath(); ctx.moveTo(Rc * 0.5, -w * k / 2); ctx.lineTo(Rc * 0.5 + L, 0); ctx.lineTo(Rc * 0.5, w * k / 2); ctx.fill(); } ctx.restore(); } } else
      for (let j = 0; j < 8; j++) { const ug = j * TAU / 8 + 0.05 + 0.3 * Math.sin(j * 2.7) + t * 0.02, L = Rc * 1.4 * (0.96 + 0.04 * Math.sin(t * 1.1 + j * 3)); ctx.save(); ctx.translate(cx, cy); ctx.rotate(ug); ctx.globalAlpha = A * 0.36; ctx.drawImage(s, 128, 0, 128, 8, Rc * 0.5, -1.2, L, 2.4); ctx.restore(); }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = A; disk(ctx, cx, cy, Rc, svetlee(mc, 0.35), t, false); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1; svet(ctx, cx, cy, Rc * 1.25, '#ffffff', A * 0.35, 2);
      const im = GS.sl(d.ya || GS.tekst.moya); if (im) { ctx.globalCompositeOperation = 'source-over'; ctx.shadowColor = 'rgba(2,2,10,0.95)'; ctx.shadowBlur = 6; ctx.globalAlpha = A; tekst(ctx, im, cx, cy + Rc + 22, 14, svetlee(mc, 0.7)); ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1; } }
    // друг: звезда его цвета со своим рисунком лучей; дуэли вечера — скопление за ним, в стороне от имени и счёта. Нет друга — туманность его цвета
    const D = P.drug, gd = g(D.k), rs = mulberry32(1812);
    if (d.drug) { const cB = svetlee(dc, 0.5), pu = 0.9 + 0.1 * Math.sin(t * 2.4), sch = d.drug.schet, vch = d.drug.vecher, n = vch ? Math.min(V.vecher.max, vch[0] + vch[1]) : 0, moih = n ? Math.round(n * vch[0] / (vch[0] + vch[1])) : 0; /* счёт у имени — за всё время, скопление — дуэли этого вечера */
      for (let i = 0; i < n; i++) { const ug = rs() * TAU, rr = Math.sqrt(rs()) * V.vecher.razbros, vel = 0.35 + 0.65 * rs(), x = D.x + V.vecher.mesto[0] + Math.cos(ug) * rr + 2 * Math.sin(t * 0.5 + i), y = D.y + V.vecher.mesto[1] + Math.sin(ug) * rr * 0.8 + 2 * Math.cos(t * 0.4 + i * 1.3), c2 = i < moih ? mc : dc, mg = 0.78 + 0.22 * Math.sin(t * (0.8 + rs()) + i * 1.7), r = 2.6 + vel * 4.2;
        svet(ctx, x, y, r * 4, c2, A * (0.3 + 0.35 * vel) * mg); svet(ctx, x, y, r * 1.1, svetlee(c2, 0.65), A * (0.65 + 0.35 * vel) * mg, 2); }
      svet(ctx, D.x, D.y, 70 * pu * (1 + 0.3 * gd), dc, A * (0.55 + 0.3 * gd)); if (gd > 0.02) { svet(ctx, D.x, D.y, 84, mc, A * 0.6 * gd); svet(ctx, D.x, D.y, 30, '#ffffff', A * 0.35 * gd, 2); }
      { const s = luch(cB); for (let i = 0; i < V.drug.luchej; i++) { const L = (i % 2 ? V.drug.luch[0] : V.drug.luch[1]) * (1 + 0.6 * gd); ctx.save(); ctx.translate(D.x, D.y); ctx.rotate(i * TAU / V.drug.luchej + 0.26 + t * 0.025); ctx.globalAlpha = A * (i % 2 ? 0.45 : 0.75); ctx.drawImage(s, 128, 0, 128, 8, 4, -1.6, L, 3.2); ctx.restore(); } ctx.globalAlpha = 1; }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = A; disk(ctx, D.x, D.y, V.drug.r, dc, t, false); ctx.globalCompositeOperation = 'lighter'; svet(ctx, D.x, D.y, 16, cB, A * 0.8, 2);
      ctx.globalCompositeOperation = 'source-over'; ctx.shadowColor = 'rgba(2,2,10,0.95)'; ctx.shadowBlur = 6; ctx.globalAlpha = A; tekst(ctx, d.drug.imya, D.x, D.y + 34, 14, 'rgba(240,240,250,0.92)');
      if (sch) { ctx.font = `700 16px ${SHR}`; const a = String(sch[0]), b = String(sch[1]), sr = ' : ', wa = ctx.measureText(a).width, ws = ctx.measureText(sr).width, l = D.x - (wa + ws + ctx.measureText(b).width) / 2, yy = D.y + 54;
        tekst(ctx, a, l, yy, 16, svetlee(mc, 0.55), 700, 'left'); tekst(ctx, sr, l + wa, yy, 16, 'rgba(230,232,255,0.7)', 700, 'left'); tekst(ctx, b, l + wa + ws, yy, 16, svetlee(dc, 0.5), 700, 'left'); }
      ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'lighter';
    } else { const ob = oblako(dc), mg = 0.75 + 0.25 * Math.sin(t * 1.2); // место друга: тусклая туманность его цвета, светлая, с искрой в середине
      for (let i = 0; i < 6; i++) { const ug = rs() * TAU + t * 0.03, rr = (6 + rs() * 16) * V.drug.mesto_k, s = (26 + rs() * 18) * V.drug.mesto_k; ctx.globalAlpha = A * (0.3 + 0.14 * rs()) * mg * (1 + 0.6 * gd); ctx.drawImage(ob, D.x + Math.cos(ug) * rr - s, D.y + Math.sin(ug) * rr * 0.8 - s, 2 * s, 2 * s); } ctx.globalAlpha = 1;
      svet(ctx, D.x, D.y, 44 * V.drug.mesto_k, dc, A * 0.42 * mg); svet(ctx, D.x, D.y, 9, svetlee(dc, 0.7), A * (0.55 + 0.3 * Math.sin(t * 2.1)), 2); if (gd > 0.02) svet(ctx, D.x, D.y, 56, mc, A * 0.45 * gd);
      ctx.globalCompositeOperation = 'source-over'; ctx.shadowColor = 'rgba(2,2,10,0.95)'; ctx.shadowBlur = 6; ctx.globalAlpha = A; { const { W } = GS.razmer(); ctx.font = `700 16px ${SHR}`; const w = ctx.measureText(GS.tekst.pozvat_druga).width / 2 + 10; tekst(ctx, GS.tekst.pozvat_druga, Math.min(D.x, W - w), D.y + 8, 16, '#ffffff', 700); } /* подпись стоит внутри туманности */ ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'lighter'; }
    // имя звезды боя стоит у неё, слева; под ним — который бой
    if (P.put[0]) { const q = P.put[0], b = GS.boj(), im = GS.sl(q.m.Z.imya); ctx.globalCompositeOperation = 'source-over'; ctx.shadowColor = 'rgba(2,2,10,0.95)'; ctx.shadowBlur = 6; ctx.globalAlpha = A;
      if (im) { tekst(ctx, im, q.x - q.r - 8, q.y - 2, 16, '#ffffff', 700, 'right'); tekst(ctx, GS.tekst.boj.replace('{n}', b.n).replace('{m}', b.iz), q.x - q.r - 8, q.y + 15, 12, 'rgba(215,220,250,0.75)', 500, 'right'); } ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'lighter'; }
    // подсказка жеста без слов: в покое раз в namek_s секунд из моей звезды в сторону звезды боя вырывается короткая вспышка и гаснет на полпути
    if (!zh && P.put[0]) { const u = (t % V.zhest.namek_s) / V.zhest.namek_dl; if (u < 1) { const q = P.put[0], ug = Math.atan2(q.y - cy, q.x - cx), ex = Math.cos(ug), ey = Math.sin(ug), L = (Math.hypot(q.x - cx, q.y - cy) - Rc) * 0.55, ob = oblako(mc), yar = Math.sin(u * Math.PI);
        for (let s = 0; s <= L * Math.min(1, u * 1.6); s += 2) { const v = s / L, h = 7 + 5 * v; ctx.globalAlpha = A * 0.09 * yar * (1 - v); ctx.drawImage(ob, cx + ex * (Rc + s) - h, cy + ey * (Rc + s) - h, 2 * h, 2 * h); } ctx.globalAlpha = 1; } }
    // жест: мягкий клин цвета игрока от края моей звезды к пальцу — тот же язык, что прицел в бою
    if (zh && zh.x != null) { const ug = Math.atan2(zh.y - cy, zh.x - cx), dd = Math.hypot(zh.x - cx, zh.y - cy), r0 = Rc + 4, dl = Math.max(0, Math.min(V.zhest.dlina, dd - r0 - 4)), ex = Math.cos(ug), ey = Math.sin(ug), kl = svetlee(mc, 0.3), ob = oblako(mc);
      for (let s = 0; s <= dl; s += 1.5) { const u = s / Math.max(1, dl), h = Math.max(4, 0.16 * (s + Rc * 0.4)) * 1.7, a = A * Math.pow(1 - u * 0.75, 1.3) * Math.min(1, u * 6 + 0.25), px = cx + ex * (r0 + s), py = cy + ey * (r0 + s); ctx.globalAlpha = a * 0.1; ctx.drawImage(ob, px - h, py - h, 2 * h, 2 * h); svet(ctx, px, py, h * 0.5, kl, a * 0.09, 2); }
      ctx.globalAlpha = 1; svet(ctx, cx + ex * Rc, cy + ey * Rc, Rc * 0.9, mcB, A * 0.5); svet(ctx, zh.x, zh.y, 22, mc, A * 0.7); svet(ctx, zh.x, zh.y, 9, '#ffffff', A * 0.9, 2); } /* на конце клина — светящаяся точка касания */
    ctx.restore(); ctx.globalAlpha = A; }
  const celi = () => pos ? [...(pos.put[0] ? [pos.put[0]] : []), pos.drug, ...pos.pis] : [];
  function celPod(x, y) { let best = '', bd = V.zhest.cel_px; for (const q of celi()) { const dd = Math.hypot(q.x - x, q.y - y); if (dd < bd) { bd = dd; best = q.k; } } return best; }
  return {
    ris, zhest: () => !!zh, kas: (x, y) => celPod(x, y), /* короткое касание тела: посмотреть (карточка боя, «Вдвоём», список писем); действие — только жестом от моей звезды */
    vniz(e) { if (!pos || Math.hypot(e.clientX - pos.x, e.clientY - pos.y) > pos.R * V.zhest.vzyat_k) return false; zh = { id: e.pointerId, x: null, y: null, cel: '' }; try { e.target.setPointerCapture(e.pointerId); } catch (_) {} return true; }, // жест начинается только на моей звезде
    dvig(e) { if (!zh || zh.id !== e.pointerId) return false; zh.x = e.clientX; zh.y = e.clientY; zh.cel = celPod(zh.x, zh.y); return true; },
    verh(e, otmena) { if (!zh || zh.id !== e.pointerId) return false; const k = zh.cel; zh = null; if (k && !otmena) GS.zapusk(k); return true; }, // запускает только отпускание на горящей цели
    info: () => pos && { x: pos.x, y: pos.y, R: pos.R, den: denP, drug: { ...pos.drug, schet: pos.d.drug ? pos.d.drug.schet : null, imya: pos.d.drug ? pos.d.drug.imya : '' }, pis: pos.pis.map(q => ({ ...q })), put: pos.put.map(q => ({ k: q.k, x: q.x, y: q.y, r: q.r, imya: q.m.Z.imya })), cel: zh ? zh.cel : null },
  };
}
// Данные и запуск дома для карты (main.js отдаёт это в obnovit({ dom })). c: Q — параметры адреса, vkl — галочка sv_dom, V — galaktika.json → dom,
// mem — память телефона, igrat() — нажать «Играть», dok — document. Адрес ?dom3=1 — образцовые данные для кадров, ?dom3=nov — новичок. Нет галочки и адреса — null.
import { sozdat as sozdatPochtu } from './pochta.js?b=5c14d14';
import { vNabore } from './imena.js?b=5c14d14';
export function opcii(c) {
  const q = c.Q.get('dom3'), obr = q && q !== '0' ? q : ''; if (!(obr || c.vkl) || !c.V) return null;
  const sfx = c.Q.get('profil') || '', chit = k => { try { return JSON.parse(c.mem.getItem(k + sfx) || 'null'); } catch (_) { return null; } }, klik = s => { const b = c.dok.querySelector(s); if (b) b.click(); return !!b; };
  const imDr = q => { const w = c.dok.defaultView, DR = w && w.__onlajn && w.__onlajn.DR; return DR && DR.pokaz ? DR.pokaz(q) : vNabore(c.Q) ? '' : q.imya; }; // имя друга — через ворота druzya.js: в приложении оно из набора слов (правило Apple 1.2), чужой текст из памяти на дом не идёт
  let kesh = null, keshT = 0; const PCH = sozdatPochtu({}, { mem: c.mem, klyuch: 'neon_pochta' + sfx, chas: () => Date.now() }), pisma = () => PCH.spisok(c.V.pochta); /* почта у моей звезды (pochta.js): письма — тела на нижней дуге */
  const chas = t => { const q = new Date(t); return q.getHours() + ':' + String(q.getMinutes()).padStart(2, '0'); }, spK = 'domPochta', spisok = sp => { let b = c.dok.getElementById(spK); const nado = sp.length > 0 && !!c.dok.querySelector('body:is(.dom3, .nebo) #menu.on.dom'); if (!nado) { if (b) b.remove(); return; }
    if (!b) { b = c.dok.createElement('div'); b.id = spK; b.innerHTML = `<button class="vtor" data-p="" aria-label="${c.T.pochta}"><img src="ik/envelope.svg" alt=""></button><div class="sp"></div>`; c.dok.body.appendChild(b); b.onclick = e => { const k = e.target.closest('button'); if (!k) return; if (k.dataset.p === '') { b.classList.toggle('otkr'); return; } b.classList.remove('otkr'); api.zapusk(k.dataset.p); }; }
    const kl = sp.map(p => p.id + p.t).join('|'); if (b.dataset.kl !== kl) { b.dataset.kl = kl; const e = b.querySelector('.sp'); e.textContent = ''; sp.map((p, i) => [p, i]).reverse().forEach(([p, i]) => { const k = c.dok.createElement('button'); k.className = 'vtor'; k.dataset.p = 'p' + i; k.textContent = p.rod === 'drug' ? c.T.zval.replace('{imya}', p.imya).replace('{chas}', chas(p.t)) : c.T.pismo_boj.replace('{imya}', p.imya || c.T.ot_studii); e.appendChild(k); }); } }; /* запасной список: конверт у ⚙ открывает те же письма строками, виден только когда письма есть */
  const O = c.V.obrazec, par = s => Array.isArray(s) && s.length === 2 && s[0] + s[1] > 0 ? s : null, drug1 = () => { const sp = chit('neon_druzya') || [], z = chit('neon_schet') || {}; return sp.find(q => q.id === z.posl) || sp[0] || null; }; /* на доме — друг, с которым играл последним */
  const api = {
    dannye() { if (obr) return obr === 'nov' ? { drug: null, pisma: O.pisma.slice(1, 2) } : { drug: { imya: O.drug, schet: O.schet, vecher: O.schet }, pisma: O.pisma };
      if (kesh && Date.now() - keshT < 2000) return kesh; keshT = Date.now(); const dr = drug1(), v = chit('neon_vecher'), vch = v && Date.now() - v.t < c.V.vecher.chasov * 3600e3 ? par(v.s) : null, vse = dr ? par((chit('neon_schet') || {})[dr.id]) : null;
      return kesh = { ya: (ya => ya && ya.svoe ? ya.imya : '')(chit('neon_ya')), drug: dr ? { imya: imDr(dr), schet: vse || vch, vecher: vch } : null, pisma: (sp => { spisok(sp); return sp; })(pisma()) }; },
    zapusk(k) { c.zapis && c.zapis(k); if (k === 'boj') return c.igrat();
      if (k[0] === 'p' && !obr) { const p = pisma()[+k.slice(1)]; if (!p) return; kesh = null; if (p.rod !== 'drug') { PCH.vzyat(p.id); return c.igrat(); } /* письмо студии: выстрел начинает бой */
        if (!klik('#menu [data-m="drug"]')) return; setTimeout(() => { if (klik(`#menu [data-m="dr_zov"][data-id="${p.ot}"]`)) { PCH.vzyat(p.id); kesh = null; } }, 60); return; } /* письмо друга: зовём его в ответ; его нет в сети — письмо остаётся */
      if (k === 'drug' || k === 'mesto') { if (!klik('#menu [data-m="drug"]')) return; const dr = drug1(); setTimeout(() => { if (!(dr && klik(`#menu [data-m="dr_zov"][data-id="${dr.id}"]`)) && k === 'mesto') klik('#menu [data-m="d_pozvat"]'); }, 60); } }, // друг в сети — зовём его сразу; место друга — зов с кодом
    den: () => c.den ? c.den() : null,
    kasanie(k, im) { c.zapis && c.zapis('kas:' + k); if (k === 'boj') return c.kartochka && c.kartochka(im); if (k === 'drug' || k === 'mesto') return void klik('#menu [data-m="drug"]'); if (k[0] === 'p') { const b = c.dok.getElementById(spK); if (b) b.classList.add('otkr'); } }, /* касание не зовёт и не начинает бой */
    chas, novosti: sp => { const n = PCH.novosti(sp); if (n) kesh = null; return n; },
  }; return api;
}
;(globalThis.__sb || (globalThis.__sb = {}))['5c14d14'] = 1;
