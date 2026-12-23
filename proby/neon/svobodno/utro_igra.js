// utro_igra.js — «Утро» в игре: наблюдает обычные бои, запускает спор, поворачивает поле на глазах, держит временную дверь на доме (АРИЗ design/neon_svobodno/utro_2312/ariz_utro_2312.md).
// Правило и память — utro.js. Дверь живёт, пока место на сети не поставил тред меню: ему хватит tochka(), zavtra(), vzyatye() и nachat().
import * as U from './utro.js';
const mix = (a, b, t) => a + (b - a) * t, gl = t => (t = Math.min(1, Math.max(0, t)), t * t * (3 - 2 * t));
// o: V, hran, chas, sposob, vkl, ZH, TEN, Zh, D, S, P, partiya, start(z), klyuch(b), dom() → дом на экране, imya(k), tx, blesk, metki, zvuk
export function sozdat(o) {
  const R = U.sozdat({ V: () => o.V, hran: o.hran, chas: o.chas, sposob: o.sposob }); let T = null, ruka = null, zh = null, pov = null, el = null, X = null, kl = '', posl = null;
  const drugoe = k => { const [b, u] = k.split('.').map(Number); return (b % 15 + 1) + '.' + (u % 4 + 2); };
  const Z = () => o.D.svob.zhivoj, spor = () => { const p = o.partiya(); return p && p.zavtra && p.zavtra.utro || null; };
  const pocherk = () => { const r = R.ruka(); return r && o.TEN.pocherk(r, { ...Z().ten, zhestov_min: o.V.zhestov_min }, o.Zh.roman) || o.Zh.roman; };
  return {
    ...R, U, spor, posl: () => posl,
    nachat(i = 0) { const t = R.tochka(); if (!t || !o.vkl()) return false; if (t.rostki) Object.assign(t, { r: i }, i ? { m: null } : {}, i === 1 ? { zk: [(t.zk || []).includes('sv_kleshchi') ? 'sv_volosok' : 'sv_kleshchi'] } : i === 2 ? { pl: drugoe(t.k) } : {}); /* конкурс, «Сон»: 0 — та же минута с другой стороны, 1 — другая стихия, 2 — другое поле */ o.start({ k: 'у' + t.k, pl: t.pl, zak: t.k, utro: t }); return true; },
    // Новая партия собрана: спору — миг, рука и поворот; обычному бою — наблюдатель
    pole(S) { const s = spor(); T = ruka = zh = pov = null; if (!o.vkl()) return S; T = U.nachat(); ruka = o.TEN.nachat(S);
      if (s && !s.m) { S.botT = Infinity; zh = o.ZH.nachalo(Z(), pocherk(), S, 2); zh.fora = R.fora(); } else if (s) { U.postavit(S, s.m); S.botT = Infinity; zh = o.ZH.nachalo(Z(), pocherk(), S, 2); zh.fora = R.fora(); zh.hodT = Math.max(zh.hodT, o.V.osmotr_s); /* дать глазу узнать поле */ pov = { t: 0, v: S.doma.map(d => d.vlad), m: s.pob === 1 }; if (pov.m) S.doma.forEach(d => { d.vlad = d.vlad && 3 - d.vlad; }); o.metki.style.opacity = 0; } return S; },
    zh: () => zh,
    // Каждый кадр боя. Вернёт true, пока поле поворачивается и бой стоит
    kadr(dt, cam) { if (!pov) return false; const V = o.V.povorot, S = o.S(); pov.t += dt; const q = pov.t < V.stoit_s ? 0 : gl((pov.t - V.stoit_s) / V.s); cam.rotation.z = pov.m ? Math.PI * (1 - q) : 0; cam.zoom = 1 - Math.sin(q * Math.PI) * V.otjezd; cam.updateProjectionMatrix();
      if (pov.v && q >= 0.5) { S.doma.forEach((d, i) => { d.vlad = pov.v[i]; }); if (zh) zh.vl = pov.v.slice(); pov.v = null; o.blesk(V.blesk); } if (q >= 1) { cam.rotation.z = 0; cam.zoom = 1; cam.updateProjectionMatrix(); o.metki.style.opacity = ''; pov = null; } return true; },
    shag(S) { if (!T) return; U.smotret(T, S, o.V); if (ruka) o.TEN.smotret(ruka, S, 1, Z().ten); },
    konec(kto) { if (!T || !o.vkl()) return; const S = o.S(), L = U.perelom(T, kto, o.V), s = spor(), p = o.partiya(), b = p.urBlk || p.ub, r = o.TEN.konec(ruka, R.ruka(), Z().ten, null); T = null;
      if (s) { posl = R.itog(kto === 1, L, s.r); return; } posl = null; if (!b || b.boss || p.pobej || p.vyzov) { R.boj({ k: '' }, null, r); return; }
      R.boj({ k: o.klyuch(b), b: { blok: b.blok, uroven: b.uroven }, pl: p.zavtra ? p.zavtra.pl : o.klyuch(b), zk: o.zk(), zakon: p.zakon, semya: p.semya }, L && { ...L, m: kto === 1 ? U.povernut(L.m) : L.m, nazad: kto === 1 ? L.nazad.map(U.povernut) : L.nazad, nak: U.nakal(L, S.t), pob: kto }, r); },
    // Временная дверь: круг с полем того мига. Стоит, пока дом на экране
    dver(chas) { const t = o.vkl() && o.dom() ? R.tochka() || R.zavtra() : null, zhdet = t && t.m && !('b' in t); if (!t) { if (el) el.classList.remove('est'); return; }
      if (!el) { el = document.createElement('button'); el.id = 'utro'; el.innerHTML = '<canvas width="192" height="192"></canvas><b></b><small></small>'; X = el.querySelector('canvas').getContext('2d'); document.body.appendChild(el); el.addEventListener('click', e => { e.stopPropagation(); const t = R.tochka(); if (t) this.nachat(t.rostki ? +(e.target.dataset.r ?? t.rostki[0]) : 0); }); for (const s of ['pointerdown', 'pointerup']) el.addEventListener(s, e => e.stopPropagation()); }
      const nov = R.tochka() ? 1 : 0, k2 = t.k + t.n + nov + (t.pop || 0); el.classList.add('est'); el.classList.toggle('zavtra', !nov); if (k2 !== kl) { kl = k2; el.querySelector('b').textContent = nov ? o.tx(t.pob === 1 || t.n > 1 ? 'storona' : 'dogovori') : o.tx('zavtra'); el.querySelector('small').innerHTML = t.rostki ? t.rostki.map(i => `<i data-r="${i}">${['другая сторона', 'другая стихия', 'другое поле'][i]}</i>`).join('') : o.imya(t.k); } if (t.m) ris(t, chas, nov); } };
  function ris(t, chas, nov) { const s = 192, r = s / 2, k = 13.5; X.clearRect(0, 0, s, s); X.save(); X.translate(r, r); X.globalCompositeOperation = 'lighter'; for (const [x, y, tip, v, n] of t.m.d) { const q = (tip === 'hq' ? 15 : 8 + Math.min(6, n / 5)) * (1 + 0.06 * Math.sin(chas * 2 + x)), c = v === 1 ? '90,200,255' : v === 2 ? '255,80,150' : '120,125,160', g = X.createRadialGradient(x * k * 0.9, -y * k, 0, x * k * 0.9, -y * k, q * 1.9); g.addColorStop(0, `rgba(${c},${nov ? 1 : 0.5})`); g.addColorStop(0.45, `rgba(${c},${nov ? 0.75 : 0.3})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x * k * 0.9 - q * 2, -y * k - q * 2, q * 4, q * 4); } X.restore(); }
}
