// «Последняя искра» (design/neon_svobodno/ariz_iskra_2312.md): проиграл — бросаешь от павшего Ядра одну искру.
// Где она погасла, там в следующем бою на этом поле стоит ничья планета. Числа — neon.json → svob.iskra. Проба: ?iskra=1.
const L = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Помещается ли здесь планета: не ближе Z.ot к планетам, камням (у летающих — ко всему их кругу) и порталам.
export function mozhno(S, Z, q) { const O = Z.ot;
  return Math.abs(q.x) <= Z.kraj_x && q.y >= Z.y[0] - 1e-6 && q.y <= Z.y[1] + 1e-6 && S.doma.every(d => d.iskra || L(d, q) >= (d.tip === 'hq' ? O.hq : O.dom)) && (S.portaly || []).every(p => L(p, q) >= O.portal)
    && (S.kamni || []).every(k => k.R ? Math.abs(Math.hypot(k.cx - q.x, k.cy - q.y) - k.R) >= k.r + O.kamen : Math.hypot(k.cx - q.x, k.cy - q.y) >= k.r + O.kamen); }
// Ближайшее свободное место: кольцами от точки, не дальше Z.sdvig. Нет — null.
export function ryadom(S, Z, q) { if (mozhno(S, Z, q)) return q; for (let r = 0.2; r <= Z.sdvig + 1e-6; r += 0.2) for (let i = 0, k = 24 + Math.round(r * 24); i < k; i++) { const u = i / k * Math.PI * 2, w = { x: q.x + Math.cos(u) * r, y: q.y + Math.sin(u) * r }; if (mozhno(S, Z, w)) return w; } return null; }
// Бросок от Ядра h к пальцу: место, где искра погаснет и встанет планета, — ближайшее свободное к пальцу от середины поля до y[1]: на своей половине планета слишком помогает (замер в АРИЗ).
// Искра гасит сама себя, поэтому планеты на пути её не держат: рука решает, где, а не мимо чего. Палец почти не сдвинут или места нет — null.
export function brosok(S, Z, h, x, y) { if ((y - h.y) * (Math.sign(-h.y) || 1) < Z.min) return null; const v = (q, a, b) => Math.max(a, Math.min(b, q)); return ryadom(S, Z, { x: v(x, -Z.kraj_x, Z.kraj_x), y: v(y, Z.y[0], Z.y[1]) }); }

// c: Z() — числа и включена ли, S(), vMir, vPx, sloj, svet() — лист света, luch, kolco, chislo(видно) — число павшего Ядра: пока горит единица, оно убрано, zvuk, pam (чтение и запись), zametka
export function sozdat(c) {
  let kl = '', h = null, t = 0, palec = null, let_ = null, broshena = false, zhdal = 0, vhod = null, znak = null, list = null;
  const pam = () => c.pam() || {}, ubrat = () => { if (znak) { znak.remove(); znak = null; c.chislo(true); } if (list) list.visible = false; }, svet = (x, y, r) => { list = list || c.svet(); list.visible = true; list.position.set(x, y, 0); list.scale.setScalar(r); };
  const konchit = m => c.pam({ ...pam(), [kl]: [+m.x.toFixed(2), +m.y.toFixed(2)] });
  return {
    // Начало боя: klyuch боя или '' (искры в нём нет). Планета прошлого поражения встаёт последней в списке.
    nachalo(S, klyuch, gotovaya) { ubrat(); kl = klyuch; h = palec = let_ = vhod = null; broshena = false; const Z = c.Z(), m = Z && kl && pam()[kl]; if (!m || gotovaya) return; const q = ryadom(S, Z, { x: m[0], y: m[1] }); if (!q) return;
      const d = { id: S.doma.length, x: q.x, y: q.y, tip: Z.tip, vlad: 0, n: Z.garnizon, ochered: [], strel: 0, udar: 0, iskra: 1 }; S.doma.push(d); vhod = { d, h: S.doma[0], t: 0 }; },
    konec(kto) { if (!c.Z() || !kl) return; if (kto === 1) { const p = pam(); if (p[kl]) { delete p[kl]; c.pam(p); } return; } if (!ryadom(c.S(), c.Z(), { x: 0, y: 1 })) return; h = c.S().doma[0]; t = zhdal = 0; },
    vniz(e) { const Z = c.Z(); if (!h || broshena || palec || t < Z.pauza_s) return false; const [x, y] = c.vMir(e.clientX, e.clientY); if (Math.hypot(x - h.x, y - h.y) > Z.hvat) return false; palec = { id: e.pointerId, x, y }; c.zvuk('vzyal', 660, 880, 0.05, 0.08); return true; },
    vedi(e) { if (!palec || e.pointerId !== palec.id) return false; [palec.x, palec.y] = c.vMir(e.clientX, e.clientY); return true; },
    vverh(e) { if (!palec || e.pointerId !== palec.id) return false; const g = palec; palec = null; const S = c.S(), q = e.type === 'pointercancel' ? null : brosok(S, c.Z(), h, g.x, g.y); if (!q) return true; broshena = true; let_ = { q, t: 0, T: L(h, q) / c.Z().skorost }; konchit(q); c.zametka('бросил', q.x.toFixed(1) + ';' + q.y.toFixed(1)); c.zvuk('posyl', 700, 1400, 0.2, 0.12, 'triangle'); return true; },
    // Кадр. pora — итогу пора выйти. Вернёт true, если итог должен подождать.
    shag(dt, pora) { const Z = c.Z(); if (vhod) { const v = vhod; v.t += dt; const q = Math.min(1, v.t / Z.vhod_s); if (q >= 1) { c.kolco(v.d.x, v.d.y, 0xffffff, 2.4); vhod = null; if (list) list.visible = false; } else svet(v.h.x + (v.d.x - v.h.x) * q, v.h.y + (v.d.y - v.h.y) * q, Z.svet); }
      if (!h || !Z) return false; t += dt;
      if (let_) { let_.t += dt; const q = Math.min(1, let_.t / let_.T), g = let_.q; svet(h.x + (g.x - h.x) * q, h.y + (g.y - h.y) * q, Z.svet); if (znak) { znak.remove(); znak = null; c.chislo(true); } if (q >= 1 && !let_.sel) { let_.sel = true; list.visible = false; c.zvuk('bah', 160, 60, 0.3, 0.2); c.kolco(g.x, g.y, 0x8f8ab8, 1.7); c.kolco(g.x, g.y, 0xffffff, 2.6); } else if (q >= 1) list.visible = false; return pora && let_.t < let_.T + Z.posle_s; }
      if (t < Z.pauza_s) return false; if (!znak) { znak = document.createElement('div'); znak.className = 'metka hq v1'; znak.id = 'iskra1'; znak.textContent = '1'; c.sloj.append(znak); c.chislo(false); } const [px, py] = c.vPx(h.x, h.y - Z.chislo_y); znak.style.transform = `translate(${px}px, ${py}px) translate(-50%, -50%)`; svet(h.x, h.y - Z.chislo_y + Z.tolchok * Math.max(0, Math.sin(t * 6.283 / Z.dyh_s)), Z.svet * 1.6);
      if (palec) { const q = brosok(c.S(), Z, h, palec.x, palec.y); if (q) c.luch(h.x, h.y, q.x, q.y); if (pora && (zhdal += dt) < Z.zhdet_s) return true; }
      return false; },
    itog() { if (h && !broshena) c.zametka('не бросил', ''); palec = null; h = null; ubrat(); },
    sost: () => ({ kl, zhdet: !!h && !broshena, broshena, pam: pam()[kl] || null })
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['00f87a0'] = 1;
