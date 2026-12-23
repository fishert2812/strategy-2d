// ekran_igry.js — «Другие игры»: четыре живых окна, в каждом игра сама играет три секунды; коснулся окна — оно выросло в бой (описание игры, раздел 09_drugie_igry, пункт 2).
// Только вид и касания. vid(состояние): { igry: { grozd: { s — лучшее в секундах | hodov — лучшее в ходах, nov — побил только что, zhdet — бой ждёт, net — не скачана и сети нет }, … }, vernulsya — имя игры, из которой пришёл }
// c.kasanie: 'nazad'; 'igra' + имя ('grozd', 'sverhnovaya', 'brosok', 'zagovor'). vhod(имя, дальше): окно за 0,6 с растёт до экрана, потом зовёт «дальше».
import { holst } from './holst_ekranov.js?b=45da6ca';
import { SCENY } from './ekran_igry_sceny.js?b=45da6ca';
for (const f of ['ekran_dvoih.css?b=45da6ca', 'ekran_igry.css?b=45da6ca']) if (!document.querySelector(`link[href$="${f}"]`)) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL(f, import.meta.url).href; document.head.append(l); }
const pl = v => (v = Math.max(0, Math.min(1, v)), v * v * (3 - 2 * v)), mz = (a, b, q) => a + (b - a) * q;

export function sozdat(c) {
  const K = c.K, M = K.mesta, L = K[c.yaz] || K.ru, chas = c.chas || (() => performance.now() / 1000), tiho = c.tiho ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kor = document.createElement('div'); kor.className = 'dv ig'; kor.hidden = true; kor.innerHTML = '<div class="sl"></div><canvas class="r2"></canvas>'; document.body.append(kor);
  const sl = kor.firstChild, r2 = kor.lastChild, g = r2.getContext('2d'); let X = null, st = null, W = 0, H = 0, kadrT = 0, t0 = 0, vh = null, voz = null;
  const m2 = a => a[1] + (a[0] - a[1]) * Math.max(-.35, Math.min(1.15, (H - 667) / 289));
  const okno = n => { const u = W < K.uzkij ? 1 : 0, b = K.bok[u], z = K.mezh[u], w = (W - 2 * b - z) / 2; return { x: b + n % 2 * (w + z), y: m2(M.ryad[n >> 1]), w, h: m2(M.vysota) }; };
  const T = (k, v = {}) => L[k].replace(/\{(\w+)\}/g, (_, q) => v[q] ?? '');
  function slova() { sl.style.setProperty('--v', m2(M.verh) + 'px'); const s = m2(M.slova);
    sl.innerHTML = `<button class="nz" data-k="nazad" aria-label="${T('nazad')}"><svg width="13" height="22" fill="none" stroke="#c3d0e2" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 2 2 11l9 9"/></svg></button><h1>${T('zag')}</h1>` + K.poryadok.map((k, n) => { const o = okno(n), i = (st.igry || {})[k] || {};
      return `<button class="ok${i.net ? ' net' : ''}" data-k="igra" data-n="${k}" style="left:${o.x}px;top:${o.y}px;width:${o.w}px"><i style="height:${o.h}px;margin-bottom:${s}px"></i><b>${L[k][0]}</b>${i.zhdet ? `<span class="zh">${T('zhdet')}</span>` : i.net ? `<span>${T('net')}</span>` : `<span>${L[k][1]}</span>`}${i.s || i.hodov ? `<small${i.nov ? ' class="nov"' : ''}>${i.s ? T('s', { n: i.s }) : T('hodov', { n: i.hodov })}</small>` : ''}</button>`; }).join(''); }
  const razmer = () => { if (kor.hidden || W === innerWidth && H === kor.clientHeight) return; W = innerWidth; H = kor.clientHeight; const d = Math.min(2, devicePixelRatio || 1); X.razmer(W, H); r2.width = W * d; r2.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); if (st) slova(); };
  function kadr() { kadrT = 0; if (kor.hidden || !st) return; if (!X.moj(kor, chas())) { if (!c.stop) kadrT = requestAnimationFrame(kadr); return; } razmer(); const t = chas(), tela = [], iskry = []; g.clearRect(0, 0, W, H);
    const q = vh ? pl((t - vh.t) / K.vhod) : voz ? 1 - pl((t - voz.t) / .35) : 0, rost = vh ? vh.k : voz && q > 0 ? voz.k : null; if (voz && q <= 0) voz = null;
    K.poryadok.forEach((k, n) => { const i = (st.igry || {})[k] || {}; let o = okno(n), yar = i.net ? .4 : 1; if (rost) { if (k !== rost) yar *= Math.max(0, 1 - q * 4); else o = { x: mz(o.x, 0, q), y: mz(o.y, 0, q), w: mz(o.w, W, q), h: mz(o.h, H, q) }; } if (yar <= 0) return;
      const stoit = tiho || i.zhdet || i.net, u = stoit ? K.ostanov[k] : ((t - t0 + K.krug - n * K.sdvig % K.krug) % K.krug + K.krug) % K.krug, m = Math.min(o.w / 176, o.h / 230), S = { tela: [], iskry: [] };
      if (rost === k) { g.fillStyle = `rgba(120,170,220,${.085 * (1 - q)})`; g.beginPath(); g.roundRect(o.x, o.y, o.w, o.h, 24 * (1 - q)); g.fill(); }
      g.save(); g.beginPath(); g.rect(o.x, o.y, o.w, o.h); g.clip(); g.globalAlpha = yar; g.translate(o.x + o.w / 2, o.y + o.h / 2); g.scale(m, m); g.translate(-88, -115); SCENY[k](u, S, g, o.w / m, o.h / m); g.restore();
      const px = x => o.x + o.w / 2 + (x - 88) * m, py = y => o.y + o.h / 2 + (y - 115) * m; for (const b of S.tela) if (b.r > 1) tela.push({ ...b, x: px(b.x), y: py(b.y), r: b.r * m * (yar < 1 ? .5 + .5 * yar : 1) }); for (const b of S.iskry) iskry.push({ ...b, x: px(b.x), y: py(b.y), r: b.r * m, a: (b.a ?? 1) * yar }); });
    const a = { x: -900, y: H * .7, r: 40, cvet: [.1, .72, .88], rost: 0, svet: .4 }; X.G.ris([a, { ...a, y: H * .2, cvet: [.95, .2, .44] }], t); X.P.smena = 1e-4; X.P.ris(tela, t); X.P.smena = 0; X.G.iskry(iskry);
    if (vh && t - vh.t >= K.vhod) { const d = vh.dalshe; vh.dalshe = null; if (d) d(); if (!c.stop) return; } if (!c.stop) kadrT = requestAnimationFrame(kadr); }
  kor.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || !st || vh) return; const k = b.dataset.n; if (k && ((st.igry || {})[k] || {}).net) { b.classList.remove('drozh'); void b.offsetWidth; b.classList.add('drozh'); return; } c.kasanie(b.dataset.k, k); }); addEventListener('resize', razmer);
  return { kor, kadr, otkryt: () => !kor.hidden,
    vid(n) { X = holst(); if (!X) return false; const srazu = kor.hidden; st = n; vh = null; kor.classList.remove('vhod'); kor.hidden = false; if (srazu) { X.otkryt(kor, chas()); X.P.zabyt(); W = H = 0; t0 = chas(); voz = n.vernulsya ? { k: n.vernulsya, t: t0 } : null; razmer(); } else slova(); if (!kadrT && !c.stop) kadrT = requestAnimationFrame(kadr); },
    vhod(k, dalshe) { vh = { k, dalshe, t: chas() }; kor.classList.add('vhod'); },
    zakryt() { kor.hidden = true; st = null; vh = voz = null; cancelAnimationFrame(kadrT); kadrT = 0; } }; }
;(globalThis.__sb || (globalThis.__sb = {}))['45da6ca'] = 1;
