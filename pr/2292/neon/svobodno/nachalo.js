// nachalo.js — первые пять минут новичка (галочка sv_nachalo, ?nachalo=1; АРИЗ design/neon_nachalo/ariz_nachalo_2312.md, числа neon.json → nachalo).
// Телефон без побед открывает не дом, а темноту с одной искрой. Искра стоит на месте будущего Ядра. Касание — вспышка, её волна открывает поле боя 1.1,
// а палец уже держит своё Ядро: потянул — выстрелил. Слово приходит, только когда рука молчит. Итоги первых побед показывают одну мысль, не восемь.
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), gl = t => (t = lim(t), t * t * (3 - 2 * t)), vyh = t => 1 - Math.pow(1 - lim(t), 3);
const TAU = Math.PI * 2;

// Начинать ли с темноты: побед нет, адрес чужого не просит (друг, вызов, проба поля), партии с другом нет. ?test=1 открывает дом, как раньше.
export function pora({ N, vkl, Q, hash, pobed, setevaya }) {
  const p = Q.get('nachalo'); if (!N || p === '0' || !(vkl || p === '1')) return false;
  return !pobed && !hash && !setevaya && (p === '1' || [...Q.keys()].every(k => N.adres_ok.includes(k)));
}

// c: N, S(), vPx, hran, pobed(), mt — удары и звон игры, tiho(), zvuk() — модуль звуков вспышки или null, NEM — «меньше движения»
export function sozdat(c) {
  const N = c.N, B = document.body.classList; let cv = null, X, W, H, pl = 1, o = null, t = 0, tk = -1, p0 = 0, vol = [], pyl = [], sloj, SX, videli = null, palec = null, sleditT = 0, byl = null, ZVU = null, molch = null;
  const pyatna = {}, pyatno = cvet => { if (pyatna[cvet]) return pyatna[cvet]; const k = document.createElement('canvas'); k.width = k.height = 128; const x = k.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, cvet); g.addColorStop(0.18, cvet + 'aa'); g.addColorStop(0.5, cvet + '2a'); g.addColorStop(1, cvet + '00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return pyatna[cvet] = k; };
  const svet = (x, y, r, cvet, a) => { if (a < 0.004) return; X.globalAlpha = Math.min(1, a); X.drawImage(pyatno(cvet), x - r, y - r, r * 2, r * 2); };
  const yadro = () => { const d = c.S().doma[0]; return c.vPx(d.x, d.y); };
  const razmer = () => { pl = Math.min(N.plotnost, devicePixelRatio || 1); W = innerWidth; H = innerHeight; for (const k of [cv, sloj]) { k.width = Math.round(W * pl); k.height = Math.round(H * pl); } X.setTransform(pl, 0, 0, pl, 0, 0); SX.setTransform(pl, 0, 0, pl, 0, 0); SX.globalCompositeOperation = 'lighter'; SX.lineCap = 'round'; for (const v of vol) v.i = 0; };
  const pererisovat = () => { razmer(); ris(0); }; // новый размер стирает холст: рисуем в тот же миг, иначе поле мелькнёт сквозь темноту

  // Волокно: дрожащая нить от точки вспышки наружу, по дороге двоится. Растёт по отрезку за раз и остаётся на своём листе.
  function volokno(x, y, ug, dal, w, kol) { const n = Math.max(6, Math.round(dal / 15)), v = { t: [[x, y]], ug, w, kol, zad: 0, i: 0, n, cv: N.cveta[Math.floor(Math.random() * N.cveta.length)] }; let u = ug, kr = 0; for (let i = 0; i < n; i++) { kr = kr * 0.82 + (Math.random() - 0.5) * N.drozh; u += kr * 0.5 + (ug - u) * 0.06; x += Math.cos(u) * 15; y += Math.sin(u) * 15; v.t.push([x, y]); } return v; }
  function vspyhnut(x, y) {
    o = [x, y]; tk = 0; if (palec) { palec.remove(); palec = null; } vol = []; const D = Math.hypot(W, H);
    for (let i = 0; i < N.volokon; i++) vol.push(volokno(x, y, i / N.volokon * TAU + (Math.random() - 0.5) * 0.25, D * (0.35 + 0.6 * Math.random()), 0.7 + 1.9 * Math.random() ** 3, 2));
    for (let i = 0; i < N.pyl; i++) { const u = Math.random() * TAU, s = 90 + 760 * Math.random() ** 2; pyl.push({ x, y, vx: Math.cos(u) * s, vy: Math.sin(u) * s, r: 1.5 + 4 * Math.random() ** 2, zh: 0.7 + 1.5 * Math.random(), c: i % 5 ? N.cveta[i % N.cveta.length] : '#ffffff' }); }
    videli = new Set(); if (!c.tiho() && ZVU) { ZVU.zavesti(); ZVU.Z.vzryv(N.grom); } // звук будим прямо в касании: после ожидания iPhone его не даст
  }
  const front = () => vyh(tk / N.volna_s) ** 1.25 * Math.hypot(W, H) * 1.12;

  function kadr(z) {
    if (!cv) return; requestAnimationFrame(kadr); const dt = Math.min(0.05, (z - p0) / 1000 || 0); p0 = z; t += dt; if (tk >= 0) tk += dt; ris(dt);
    if (tk > N.volna_s + N.tayat_s) ubrat();
  }
  function ris(dt) {
    let [yx, yy] = yadro(); if (tk < 0) { const q = gl(t / 0.6); yx = W / 2 + (yx - W / 2) * q; yy = H * N.zastavka_y + (yy - H * N.zastavka_y) * q; } /* искра заставки сама доплывает до места Ядра */ X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1; X.clearRect(0, 0, W, H);
    if (tk < 0) { // темнота: искра бьётся как сердце (два удара и пауза), волоски тянутся наружу и не дотягиваются
      X.fillStyle = '#000'; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'lighter'; const f = t % N.serdce_s, ud = Math.exp(-f * 7) + 0.7 * Math.exp(-Math.max(0, f - 0.26) * 7) * (f > 0.26), k = c.NEM ? 0.5 : ud, rozh = gl(t / 0.8);
      X.lineCap = 'round'; for (let i = 0; i < N.voloskov; i++) { const u0 = i * 2.399, d = (16 + 44 * ((i * 0.618) % 1)) * (0.45 + 0.75 * k), a = (0.12 + 0.5 * k) * rozh; let x = yx, y = yy, u = u0; X.strokeStyle = N.cveta[i % N.cveta.length]; X.lineWidth = 1; X.beginPath(); X.moveTo(x, y); for (let q = 0; q < 6; q++) { u += Math.sin(i * 7.3 + q * 1.9 + t * 0.7) * 0.42; x += Math.cos(u) * d / 6; y += Math.sin(u) * d / 6; X.lineTo(x, y); } X.globalAlpha = a; X.stroke(); }
      svet(yx, yy, 70 + 60 * k, N.cveta[0], (0.25 + 0.4 * k) * rozh); svet(yx, yy, 20 + 12 * k, '#bfefff', 0.9); svet(yx, yy, 7 + 4 * k, '#ffffff', 1);
      if (t > N.palec_s && !palec) { palec = document.createElement('div'); palec.className = 'nachpalec'; palec.textContent = '👆'; palec.style.left = yx + 'px'; palec.style.top = yy + 10 + 'px'; document.body.appendChild(palec); }
      return;
    }
    const R = front(), [x, y] = o, gas = 1 - gl((tk - N.volna_s * 0.45) / (N.volna_s * 0.55 + N.tayat_s)); // темнота уходит дырой с мягким рваным краем
    X.fillStyle = '#000'; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'destination-out'; { const g = X.createRadialGradient(x, y, Math.max(0, R - N.kraj), x, y, R + 1); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H); }
    for (const v of vol) { const m = Math.min(v.n, Math.floor((R + 30) / 15 * (0.8 + 0.35 * (v.w / 2.6)))); while (v.i < m) { const a = v.t[v.i], b = v.t[++v.i], q = 1 - v.i / (v.n + 1); SX.strokeStyle = v.cv; for (const [w, al] of [[5, 0.07], [1, 0.75]]) { SX.lineWidth = v.w * w * (0.35 + q); SX.globalAlpha = al * (0.3 + 0.7 * q); SX.beginPath(); SX.moveTo(...a); SX.lineTo(...b); SX.stroke(); } if (v.kol && v.i > 2 && Math.random() < N.dvoit) { const w = volokno(b[0], b[1], v.ug + (Math.random() < 0.5 ? -1 : 1) * (0.3 + 0.5 * Math.random()), (v.n - v.i) * 15 * 0.7, v.w * 0.6, v.kol - 1); w.cv = v.cv; w.ot = v.i; vol.push(w); } } }
    X.globalCompositeOperation = 'lighter'; X.globalAlpha = gas; X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(sloj, 0, 0); X.setTransform(pl, 0, 0, pl, 0, 0);
    { const v = Math.exp(-tk * 2.6), r1 = 1 - Math.exp(-tk * 5); svet(x, y, 60 + 900 * r1, '#5a9cff', v); svet(x, y, 30 + 280 * r1, '#ffffff', Math.exp(-tk * 3.4) * 1.5); svet(x, y, 320, '#7a5cff', 0.55 * gl(tk / 0.5) * gas); }
    for (const p of pyl) { p.zh -= dt; if (p.zh <= 0) continue; const k = Math.exp(-dt * 1.7); p.vx *= k; p.vy *= k; const w = p.vx; p.vx += -p.vy * dt * 0.5; p.vy += w * dt * 0.5; p.x += p.vx * dt; p.y += p.vy * dt; svet(p.x, p.y, p.r * 2.2, p.c, Math.min(1, p.zh)); }
    const S = c.S(); for (const d of S.doma) { const [dx, dy] = c.vPx(d.x, d.y), da = Math.hypot(dx - x, dy - y); if (R - N.kraj * 0.5 > da && !videli.has(d.id)) { videli.add(d.id); d.nachT = tk; if (d.vlad === 2) c.udar('vrag', d); else c.udar(d.tip === 'hq' ? 'moj' : 'mir', d, videli.size); } if (d.nachT != null) { const e = Math.exp(-(tk - d.nachT) * 3.2); svet(dx, dy, d.tip === 'hq' ? 110 : 70, d.vlad === 2 ? '#ff3d8b' : d.vlad ? '#25e0ff' : '#b9b2e6', e); svet(dx, dy, 34, '#ffffff', e * 0.8); } } // волна дошла — планета родилась
    { const k = gl(tk / 0.35) * (1 - gl((tk - 0.35) / 0.6)); if (Math.hypot(x - yx, y - yy) > 60 && k > 0) { const q = gl(tk / 0.55); svet(x + (yx - x) * q, y + (yy - y) * q, 40, '#ffffff', k); } } // коснулся не искры: свет сам собирается в Ядро
  }
  // Касание темноты. Рядом с Ядром оно достаётся и полю: тот же палец тянет выстрел. В другом месте поле его не видит.
  const kas = e => { if (!cv || tk >= 0) return; const [yx, yy] = yadro(), rjadom = Math.hypot(e.clientX - yx, e.clientY - yy) < N.hvat; vspyhnut(rjadom ? yx : e.clientX, rjadom ? yy : e.clientY); if (!rjadom) { e.stopPropagation(); e.preventDefault(); } else addEventListener('pointerup', () => setTimeout(c.snyat, 0), { once: true }); }; // первое касание без движения ничего не выбирает: иначе второе касание стреляет, а третье уже нет, и человек учится тыкать
  function ubrat() { if (!cv) return; cv.remove(); cv = null; sloj = null; vol = []; pyl = []; if (palec) { palec.remove(); palec = null; } removeEventListener('pointerdown', kas, true); removeEventListener('resize', pererisovat); for (const d of c.S().doma) delete d.nachT; }

  // Слова боя ждут, пока рука молчит: N.slova_s секунд без выстрела при открытом поле. Повтор после поражения говорит сразу.
  function sledit() { clearInterval(sleditT); const S = c.S(); let s = 0; B.add('nachtiho'); sleditT = setInterval(() => { const S1 = c.S(); if (S1 !== S || S.poslano || S.itog) { clearInterval(sleditT); if (S1 === S) setTimeout(() => { if (c.S() === S) B.remove('nachtiho'); }, 700); /* строка гаснет невидимой */ return; } if (cv && tk < N.volna_s || document.querySelector('#menu.on')) return; s += 0.25; if (s >= N.slova_s) { clearInterval(sleditT); B.remove('nachtiho'); molch = S; } }, 250); }
  // Первые итоги: слов и кнопок нет, поэтому касание в любом месте ведёт в следующий бой, как только кнопка проявилась.
  addEventListener('click', e => { if (!B.contains('perv1') && !B.contains('perv2') || e.target.closest('button')) return; const k = document.querySelector('#menu.itog button[data-m="dalshe"]'); if (k && +getComputedStyle(k).opacity > 0.9) k.click(); });
  return {
    tma() { try { cv = document.createElement('canvas'); cv.id = 'nachalo'; sloj = document.createElement('canvas'); X = cv.getContext('2d'); SX = sloj.getContext('2d'); razmer(); document.body.appendChild(cv); addEventListener('pointerdown', kas, true); addEventListener('resize', pererisovat); p0 = performance.now(); ris(0); requestAnimationFrame(kadr); c.zvuk().then(z => { ZVU = z; }).catch(() => {}); return true; } catch (_) { try { ubrat(); } catch (_) {} return false; } },
    // Новая партия. nash — поход, урок до N.boev-й победы; proigr — сколько раз этот бой уже проигран.
    boj(nash, proigr) { const n = c.pobed(); B.toggle('nach1', nash && !n); B.remove('perv1', 'perv2'); clearInterval(sleditT); B.remove('nachtiho'); byl = nash ? n : null; if (nash && n < N.boev && !proigr) sledit(); },
    // Открылось меню v. Итоги первых N.itogov побед: первая — одна сеть, дальше ещё звезда и время.
    menu(v) { const n = c.pobed(), it = v === 'itog' && c.S().itog === 1 && byl != null && n > byl; B.toggle('perv1', it && n === 1); B.toggle('perv2', it && n > 1 && n <= N.itogov); if (v !== 'itog') B.remove('nach1'); },
    pervyj: () => B.contains('nach1'), // бой до первой победы: рука ведёт до самого Ядра соперника
    molchit: () => molch === c.S(), // в этом бою рука молчала slova_s секунд: вместе со словом снова виден палец
    zhdet: () => !!cv && tk < 0, idet: () => !!cv, t: () => tk, ubrat,
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['8eadabb'] = 1;
