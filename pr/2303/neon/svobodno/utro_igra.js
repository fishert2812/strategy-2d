// utro_igra.js — «Утро» в игре: наблюдает обычные бои, запускает спор, поворачивает поле на глазах, держит временную дверь на доме (АРИЗ design/neon_svobodno/utro_2312/ariz_utro_2312.md).
// Правило и память — utro.js. Дверь живёт, пока место на сети не поставил тред меню: ему хватит tochka(), zavtra(), vzyatye() и nachat().
import * as U from './utro.js?b=00f87a0';
const mix = (a, b, t) => a + (b - a) * t, gl = t => (t = Math.min(1, Math.max(0, t)), t * t * (3 - 2 * t));
// o: V, hran, chas, sposob, vkl, ZH, TEN, Zh, D, S, P, partiya, start(z), klyuch(b), dom() → дом на экране, imya(k), tx, blesk, metki, zvuk
export function sozdat(o) {
  const R = U.sozdat({ V: () => o.V, hran: o.hran, chas: o.chas }); let T = null, ruka = null, zh = null, pov = null, el = null, X = null, kl = '', posl = null, pr = null, risT = -9;
  const Z = () => o.D.svob.zhivoj, spor = () => { const p = o.partiya(); return p && p.zavtra && p.zavtra.utro || null; };
  const pocherk = () => { const r = R.ruka(); return r && o.TEN.pocherk(r, { ...Z().ten, zhestov_min: o.V.zhestov_min }, o.Zh.roman) || o.Zh.roman; };
  return {
    ...R, U, spor, posl: () => posl,
    nachat() { const t = R.tochka(); if (!t || !o.vkl()) return false; pr = null; o.start({ k: 'у' + t.k, pl: t.pl, zak: t.k, imya: o.imya(t.k, t.imya), utro: t }); return true; },
    // Новая партия собрана: спору — миг, рука и поворот; обычному бою — наблюдатель
    pole(S) { const s = spor(); T = ruka = zh = pov = null; if (!o.vkl()) return S; T = U.nachat(); ruka = o.TEN.nachat(S);
      if (s) { U.postavit(S, s.m); S.botT = Infinity; zh = o.ZH.nachalo(Z(), pocherk(), S, 2); zh.fora = R.fora(); zh.hodT = Math.max(zh.hodT, o.V.osmotr_s); /* дать глазу узнать поле */ pov = { t: 0, v: S.doma.map(d => d.vlad), m: s.pob === 1 }; if (pov.m) S.doma.forEach(d => { d.vlad = d.vlad && 3 - d.vlad; }); o.metki.style.opacity = 0; } return S; },
    zh: () => zh,
    // Каждый кадр боя. Вернёт true, пока поле поворачивается и бой стоит
    kadr(dt, cam) { if (!pov) return false; const V = o.V.povorot, S = o.S(); pov.t += dt; const q = pov.t < V.stoit_s ? 0 : gl((pov.t - V.stoit_s) / V.s); cam.rotation.z = pov.m ? Math.PI * (1 - q) : 0; cam.zoom = pov.m ? 1 - Math.sin(q * Math.PI) * V.otjezd : 1; cam.updateProjectionMatrix();
      if (pov.v && q >= 0.5) { S.doma.forEach((d, i) => { d.vlad = pov.v[i]; }); if (zh) zh.vl = pov.v.slice(); pov.v = null; o.blesk(V.blesk); } if (q >= 1) { cam.rotation.z = 0; cam.zoom = 1; cam.updateProjectionMatrix(); o.metki.style.opacity = ''; pov = null; } return true; },
    shag(S) { if (!T) return; U.smotret(T, S, o.V); if (ruka) o.TEN.smotret(ruka, S, 1, Z().ten); },
    konec(kto) { if (!T || !o.vkl()) return; const S = o.S(), L = U.perelom(T, kto, o.V), s = spor(), p = o.partiya(), b = p.karta != null ? o.V.karta_boj : p.urBlk || p.ub, r = o.TEN.konec(ruka, R.ruka(), Z().ten, null); T = null;
      if (s) { posl = R.itog(kto === 1, L); if (posl && posl.vzyal) pr = { t0: null, m: s.m, k: s.k, imya: s.imya, s: S.t, otvet: posl.otvet }; return; } posl = null; if (!b || b.boss || p.pobej || p.vyzov) { R.boj({ k: '' }, null, r); return; }
      const k = p.karta != null ? 'к' + p.karta : o.klyuch(b); /* случайная карта: поле целиком лежит в миге, от боя похода берётся только сила соперника */
      R.boj({ k, b: { blok: b.blok, uroven: b.uroven }, imya: p.imyaKarty || undefined, pl: p.zavtra ? p.zavtra.pl : k, zk: o.zk(), zakon: p.zakon, semya: p.semya }, L && { ...L, m: kto === 1 ? U.povernut(L.m) : L.m, nazad: kto === 1 ? L.nazad.map(U.povernut) : L.nazad, nak: U.nakal(L, S.t) + (kto === 2 ? o.V.nak_porazh : 0), pob: kto }, r); },
    // Временная дверь: круг с полем того мига. Стоит, пока дом на экране. Сразу после победы круг в середине празднует её prazdnik_s секунд
    dver(chas) {
      const dom = o.vkl() && o.dom(); if (dom && pr && pr.t0 == null) pr.t0 = chas; if (pr && pr.t0 != null && (!dom || chas - pr.t0 > o.V.prazdnik_s)) pr = null;
      const t = !dom ? null : pr || R.tochka() || (o.zavtraEst() ? null : R.zavtra()); if (!t) { if (el) el.className = ''; return; }
      if (!el) { el = document.createElement('button'); el.id = 'utro'; el.innerHTML = '<canvas width="192" height="192"></canvas><b></b><small></small>'; X = el.querySelector('canvas').getContext('2d'); document.body.appendChild(el); el.addEventListener('click', e => { e.stopPropagation(); if (pr) pr = null; else this.nachat(); }); for (const s of ['pointerdown', 'pointerup']) el.addEventListener(s, e => e.stopPropagation()); }
      const vid = pr ? 'vzyal' : 'b' in t ? 'zovet' : 'zavtra', k2 = vid + t.k + t.n + (t.pop || 0); el.className = 'est ' + vid;
      if (k2 !== kl) { kl = k2; risT = -9; el.querySelector('b').textContent = pr ? o.tx('tvoj') + ' · ' + Math.floor(pr.s / 60) + ':' + String(Math.floor(pr.s % 60)).padStart(2, '0') : vid === 'zavtra' ? o.tx('zavtra') : o.tx(t.pob === 1 ? 'storona' : 'dogovori'); el.querySelector('small').textContent = pr && pr.otvet ? o.tx('otvet') : o.imya(t.k, t.imya); }
      if (chas - risT > o.V.ris_s) { risT = chas; ris(t, chas, vid !== 'zavtra'); }
    } };
  function ris(t, chas, nov) { const s = 192, r = s / 2, k = 13.5; X.clearRect(0, 0, s, s); X.save(); X.translate(r, r); X.globalCompositeOperation = 'lighter'; for (const [x, y, tip, v, n] of t.m.d) { const q = (tip === 'hq' ? 15 : 8 + Math.min(6, n / 5)) * (1 + 0.06 * Math.sin(chas * 2 + x)), c = v === 1 ? '90,200,255' : v === 2 ? '255,80,150' : '120,125,160', g = X.createRadialGradient(x * k * 0.9, -y * k, 0, x * k * 0.9, -y * k, q * 1.9); g.addColorStop(0, `rgba(${c},${nov ? 1 : 0.5})`); g.addColorStop(0.45, `rgba(${c},${nov ? 0.75 : 0.3})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x * k * 0.9 - q * 2, -y * k - q * 2, q * 4, q * 4); } X.restore(); }
}
;(globalThis.__sb || (globalThis.__sb = {}))['00f87a0'] = 1;
