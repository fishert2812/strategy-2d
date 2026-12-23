// utro_igra.js — «Утро» в игре: наблюдает обычные бои, запускает спор, поворачивает поле на глазах, держит временную дверь на доме (АРИЗ design/neon_svobodno/utro_2312/ariz_utro_2312.md).
// Правило и память — utro.js. На доме «Сеть» дверь стоит на своём месте сети (o.mesto → dom_seti.js utro), на прежнем доме — вверху справа.
import * as U from './utro.js';
const mix = (a, b, t) => a + (b - a) * t, gl = t => (t = Math.min(1, Math.max(0, t)), t * t * (3 - 2 * t));
// o: V, hran, chas, sposob, vkl, ZH, TEN, Zh, D, S, P, partiya, start(z), klyuch(b), dom() → дом на экране, imya(k), tx, blesk, metki, zvuk
const vremya = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
export function sozdat(o) {
  const R = U.sozdat({ V: () => o.V, hran: o.hran, chas: o.chas }); let T = null, ruka = null, zh = null, pov = null, el = null, X = null, kl = '', posl = null, pr = null, risT = -9, tm = 0, tk = null;
  const Z = () => o.D.svob.zhivoj, spor = () => { const p = o.partiya(); return p && p.zavtra && p.zavtra.utro || null; };
  const pocherk = () => { const r = R.ruka(); return r && o.TEN.pocherk(r, { ...Z().ten, zhestov_min: o.V.zhestov_min }, o.Zh.roman) || o.Zh.roman; };
  // «Четыре подряд»: собранные миги идут одним боем, искры переходят из мига в миг. Не сыграно — зовёт первым; сыграно — ждёт, пока нет мига
  const cep = () => { const f = R.nedelya().cep; return f && (!f.igral || !R.tochka()) ? f : null; };
  const zveno = (f, i = 0, plus = 0) => { const q = f.migi[i]; pr = null; if (!plus) tm = f.s || 0; (plus ? o.dalshe : o.start)({ k: 'п' + q.k, pl: q.k, zak: q.k, imya: o.tx('podryad'), utro: { ...q, m: { ...q.m, d: q.m.d.map((d, j) => j ? d : d.with(4, d[4] + plus)) }, pob: 2, i, f } }); return true; };
  return {
    ...R, U, spor, posl: () => posl,
    nachat() { const f = o.vkl() && cep(); if (f) return zveno(f, f.i); const t = R.tochka(); if (!t || !o.vkl()) return false; pr = null; o.start({ k: 'у' + t.k, pl: t.pl, zak: t.k, imya: o.imya(t.k, t.imya), utro: t }); return true; },
    // Новая партия собрана: спору — миг, рука и поворот; обычному бою — наблюдатель
    pole(S) { const s = spor(); T = ruka = zh = pov = null; if (tk) tochki(null); if (!o.vkl()) return S; T = U.nachat(); ruka = o.TEN.nachat(S);
      if (s) { U.postavit(S, s.m); S.botT = Infinity; zh = o.ZH.nachalo(Z(), pocherk(), S, 2); zh.fora = R.fora(); zh.hodT = Math.max(zh.hodT, o.V.osmotr_s); /* дать глазу узнать поле */ pov = { t: 0, m: s.pob === 1, D: S.doma.map(d => [d.x, d.y, d.vlad]), d0: Math.min(...S.doma.map(d => d.y)), d1: Math.max(...S.doma.map(d => d.y)) }; if (pov.m) S.doma.forEach(d => { d.x *= -1; d.y *= -1; d.vlad = d.vlad && 3 - d.vlad; }); o.metki.style.opacity = 0; o.zapis(true); tochki(s); } return S; },
    zh: () => zh,
    // Каждый кадр до боя: вчерашнее поле стоит серым, как запись; планеты обходят середину и волной снизу меняют цвет. Вернёт true, пока бой стоит
    kadr(dt) {
      if (!pov) return false; const V = o.V.povorot, S = o.S(), t = (pov.t += dt) - V.stoit_s; if (!pov.m) { if (t < 0) return true; o.zapis(false); konecPov(); return true; }
      const a = Math.PI * (1 - gl(t / V.s)), uz = 1 - V.szhat * Math.sin(a), c = Math.cos(a) * uz, n = Math.sin(a) * uz, y = pov.d0 + (t - V.s) / V.volna_s * (pov.d1 - pov.d0 + 0.01);
      pov.D.forEach(([px, py, v], i) => { const d = S.doma[i]; if (!d) return; d.x = px * c - py * n; d.y = px * n + py * c; if (t > V.s && py <= y && d.vlad !== v) { d.vlad = v; o.tolk(i); } });
      if (t > V.s && !pov.z) { pov.z = 1; o.zapis(false); } if (t >= V.s + V.volna_s) { pov.D.forEach(([x, y, v], i) => { const d = S.doma[i]; if (d) { d.x = x; d.y = y; d.vlad = v; } }); konecPov(); } return true; },
    shag(S) { if (!T) return; const s = spor(); if (s && s.f && S.itog === 1 && s.i + 1 < s.f.migi.length) { const e = Math.round(S.doma.reduce((a, d) => a + (d.vlad === 1 ? d.n : 0), 0) * o.V.nedelya.perenos) || 1; tm += S.t; S.itog = 0; S.sob = S.sob.filter(q => q.tip !== 'konec'); T = null; o.blesk(0.35); setTimeout(() => zveno(s.f, s.i + 1, e), 0); return; } U.smotret(T, S, o.V); if (ruka) o.TEN.smotret(ruka, S, 1, Z().ten); },
    konec(kto) { if (!T || !o.vkl()) return; const S = o.S(), L = U.perelom(T, kto, o.V), s = spor(), p = o.partiya(), b = p.karta != null ? o.V.karta_boj : p.urBlk || p.ub, r = o.TEN.konec(ruka, R.ruka(), Z().ten, null); T = null;
      if (s && s.f) { tm += S.t; R.zveno(s.i, kto === 1, tm); if (kto === 1) { pr = { t0: null, m: s.m, k: s.k, s: tm, cep: 1, n: s.f.migi.length }; tm = 0; } return; }
      if (s) { posl = R.itog(kto === 1, L); if (posl && posl.vzyal) pr = { t0: null, m: s.m, k: s.k, imya: s.imya, s: S.t, otvet: posl.otvet, sobrano: posl.sobrano, n: posl.sobrano ? o.V.nedelya.migov : R.nedelya().n }; return; } posl = null; if (!b || b.boss || p.pobej || p.vyzov) { R.boj({ k: '' }, null, r); return; }
      const k = p.karta != null ? 'к' + p.karta : o.klyuch(b); /* случайная карта: поле целиком лежит в миге, от боя похода берётся только сила соперника */
      R.boj({ k, b: { blok: b.blok, uroven: b.uroven }, imya: p.imyaKarty || undefined, pl: p.zavtra ? p.zavtra.pl : k, zk: o.zk(), zakon: p.zakon, semya: p.semya }, L && { ...L, m: kto === 1 ? U.povernut(L.m) : L.m, nazad: kto === 1 ? L.nazad.map(U.povernut) : L.nazad, nak: U.nakal(L, S.t) + (kto === 2 ? o.V.nak_porazh : 0), pob: kto }, r); },
    // Временная дверь: круг с полем того мига. Стоит, пока дом на экране. Сразу после победы круг в середине празднует её prazdnik_s секунд
    dver(chas) {
      const dom = o.vkl() && o.dom(); if (dom && tk && tk.firstChild) tochki(null); if (dom && pr && pr.t0 == null) pr.t0 = chas; if (pr && pr.t0 != null && (!dom || chas - pr.t0 > o.V.prazdnik_s)) pr = null; const gde = v => o.mesto && o.mesto(v); // дом «Сеть»: место мига на сети, пустая строка — миг не зовёт
      const f = dom && !pr && cep(), t = !dom ? null : pr || f && { k: 'подряд', n: f.t, m: f.migi[f.i].m, cep: f } || R.tochka() || (o.zavtraEst() ? null : R.zavtra()); if (!t) { gde(''); if (el) el.className = ''; return; }
      if (!el) { el = document.createElement('button'); el.id = 'utro'; el.innerHTML = '<canvas width="192" height="192"></canvas><b></b><small></small>'; X = el.querySelector('canvas').getContext('2d'); document.body.appendChild(el); el.addEventListener('click', e => { e.stopPropagation(); if (pr) pr = null; else this.nachat(); }); for (const s of ['pointerdown', 'pointerup']) el.addEventListener(s, e => e.stopPropagation()); }
      const vid = pr ? 'vzyal' : t.cep ? 'zovet pole' : 'b' in t ? 'zovet' : 'zavtra', k2 = vid + t.k + t.n + (t.pop || 0); const M = gde(pr ? '' : vid === 'zavtra' ? vid : t.pob === 1 ? 'storona' : 'dogovori'); el.className = 'est ' + vid + (M && !pr ? ' vseti' : ''); el.style.cssText = M && !pr ? `left:${M.x}px;top:${M.y}px;opacity:${M.a};visibility:${M.a > 0.3 ? 'visible' : 'hidden'}` : '';
      if (k2 !== kl) { kl = k2; risT = -9; el.querySelector('b').textContent = pr ? o.tx(pr.cep ? 'podryad' : 'tvoj') + ' · ' + vremya(pr.s) : t.cep ? o.tx('podryad') : vid === 'zavtra' ? o.tx('zavtra') : o.tx('tvoj_boj'); el.querySelector('small').textContent = pr ? pr.sobrano ? o.tx('sobrano') : '' : t.cep ? t.cep.t ? vremya(t.cep.t) : o.tx('sobral') : vid === 'zavtra' ? o.imya(t.k, t.imya) : o.tx(t.pob === 1 ? 'storona' : 'dogovori'); }
      if (chas - risT > o.V.ris_s) { risT = chas; (M && !pr ? risSet : ris)(t, chas, vid !== 'zavtra'); }
    } };
  // Конец показа: числа вернулись, бой пошёл
  function konecPov() { pov = null; o.metki.style.opacity = ''; if (zh) zh.vl = o.S().doma.map(d => d.vlad); }
  // Четыре дуги вокруг мига: сколько собрано до «Четырёх подряд»; новая дуга на празднике загорается последней
  function dugi(R0, chas) { const m = o.V.nedelya.migov, f = pr ? null : cep(), n = pr ? pr.n : f ? m : R.nedelya().n; for (let i = 0; i < m; i++) { const a = -Math.PI / 2 + (i + 0.08) * Math.PI * 2 / m, est = i < n && !(pr && i === n - 1 && chas - pr.t0 < 0.9); X.beginPath(); X.arc(96, 96, R0, a, a + Math.PI * 1.68 / m); X.lineWidth = est ? 5 : 3; X.strokeStyle = est ? '#ffdf9a' : 'rgba(200,210,255,0.28)'; X.stroke(); } }
  // В цепочке над полем столько же точек, сколько мигов; пройденные горят
  function tochki(s) { if (!tk) { tk = document.createElement('div'); tk.id = 'utro-cep'; document.body.appendChild(tk); } tk.innerHTML = s && s.f ? s.f.migi.map((_, i) => `<i class="${i < s.i ? 'est' : i === s.i ? 'zdes' : ''}"></i>`).join('') : ''; }
  // То же поле на сети: чёткие планеты, как у соседних режимов; моё Ядро дышит
  function risSet(t, chas, nov) { const s = 192, k = 9.4; X.clearRect(0, 0, s, s); X.save(); X.translate(s / 2, s / 2); X.globalAlpha = nov ? 1 : 0.55; for (const [x, y, tip, v, n] of t.m.d) { const hq = tip === 'hq', q = hq ? 12 * (v === 1 ? 1 + 0.1 * Math.sin(chas * 3) : 1) : 7 + Math.min(3, n / 12), c = v === 1 ? ['#8ff0ff', '#0b6f8c'] : v === 2 ? ['#ff9bb4', '#a01746'] : ['#d6dcf0', '#30364e']; X.beginPath(); X.arc(x * k, -y * k, q, 0, Math.PI * 2); X.fillStyle = c[1]; X.fill(); X.lineWidth = 3; X.strokeStyle = c[0]; X.stroke(); } X.restore(); dugi(92, chas); }
  function ris(t, chas, nov) {
    const s = 192, r = s / 2, k = 13.5; X.clearRect(0, 0, s, s); X.save(); X.translate(r, r); X.globalCompositeOperation = 'lighter'; for (const [x, y, tip, v, n] of t.m.d) { const q = (tip === 'hq' ? 15 : 8 + Math.min(6, n / 5)) * (1 + 0.06 * Math.sin(chas * 2 + x)), c = v === 1 ? '90,200,255' : v === 2 ? '255,80,150' : '120,125,160', g = X.createRadialGradient(x * k * 0.9, -y * k, 0, x * k * 0.9, -y * k, q * 1.9); g.addColorStop(0, `rgba(${c},${nov ? 1 : 0.5})`); g.addColorStop(0.45, `rgba(${c},${nov ? 0.75 : 0.3})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x * k * 0.9 - q * 2, -y * k - q * 2, q * 4, q * 4); } X.restore(); dugi(90, chas); }
}
