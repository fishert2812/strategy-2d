// nachalo.js — первые пять минут новичка (галочка sv_nachalo, ?nachalo=1; АРИЗ design/neon_nachalo/ariz_nachalo_2312.md, числа neon.json → nachalo).
// Телефон без побед открывает не дом, а темноту с одной искрой. Искра стоит на месте будущего Ядра. Касание — вспышка, её волна открывает поле боя 1.1,
// а палец уже держит своё Ядро: потянул — выстрелил. Слово приходит, только когда рука молчит. Итоги первых побед показывают одну мысль, не восемь.
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), gl = t => (t = lim(t), t * t * (3 - 2 * t)), vyh = t => 1 - Math.pow(1 - lim(t), 3);
const TAU = Math.PI * 2;

// Начинать ли с темноты: побед нет, адрес чужого не просит (друг, вызов, проба поля), партии с другом нет. ?test=1 открывает дом, как раньше.
export function pora({ N, vkl, Q, hash, pobed, setevaya }) {
  const p = Q.get('nachalo'); if (!N || p === '0' || !(vkl || p === '1')) return false;
  return !pobed && !hash && !setevaya && (p === '1' || [...Q.keys()].every(k => metka(N, k)));
}
// Слово адреса — чужая метка (реклама, соцсеть), а не просьба к игре: есть в списке или начинается и кончается как метка (neon.json → nachalo)
export const metka = (N, k) => N.adres_ok.includes(k) || (N.adres_ok_eshche || []).includes(k) || (N.adres_nach || []).some(p => k.startsWith(p)) || (N.adres_kon || []).some(p => k.endsWith(p));

// c: N, S(), vPx, hran, pobed(), mt — удары и звон игры, tiho(), zvuk() — модуль звуков вспышки или null, NEM — «меньше движения»
export function sozdat(c) {
  const N = c.N, B = document.body.classList; let cv = null, X, W, H, pl = 1, o = null, t = 0, tk = -1, p0 = 0, tkan = null, pyl = [], sloj, SX, videli = null, palec = null, sleditT = 0, byl = null, ZVU = null, molch = null, molchT = 0;
  const pyatna = {}, pyatno = cvet => { if (pyatna[cvet]) return pyatna[cvet]; const k = document.createElement('canvas'); k.width = k.height = 128; const x = k.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, cvet); g.addColorStop(0.18, cvet + 'aa'); g.addColorStop(0.5, cvet + '2a'); g.addColorStop(1, cvet + '00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return pyatna[cvet] = k; };
  const svet = (x, y, r, cvet, a) => { if (a < 0.004) return; X.globalAlpha = Math.min(1, a); X.drawImage(pyatno(cvet), x - r, y - r, r * 2, r * 2); };
  const yadro = () => { const d = c.S().doma[0]; return c.vPx(d.x, d.y); };
  const razmer = () => { pl = Math.min(N.plotnost, devicePixelRatio || 1); W = innerWidth; H = innerHeight; for (const k of [cv, sloj]) { k.width = Math.round(W * pl); k.height = Math.round(H * pl); } X.setTransform(pl, 0, 0, pl, 0, 0);  };
  const pererisovat = () => { razmer(); ris(0); }; // новый размер стирает холст: рисуем в тот же миг, иначе поле мелькнёт сквозь темноту

  // Чёрное в картине делаем прозрачным один раз, ещё в темноте: иначе ткань закрыла бы поле под собой. Не пришла картина — вспышка без ткани.
  function gruzi() { const i = new Image(); i.onload = () => { try { const k = document.createElement('canvas'), x = k.getContext('2d'); k.width = i.naturalWidth; k.height = i.naturalHeight; x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, k.width, k.height), a = d.data; for (let q = 0; q < a.length; q += 4) { const m = Math.max(a[q], a[q + 1], a[q + 2]), f = m ? 255 / m : 0; a[q] *= f; a[q + 1] *= f; a[q + 2] *= f; a[q + 3] = m; } x.putImageData(d, 0, 0); if (cv) tkan = k; } catch (_) {} }; i.src = 'nachalo.webp'; }
  // Ткань — готовая картина той же сети, что игрок потом растит (nachalo.webp, tools/nachalo/zapech.py): две клетки и жгут между ними. Своя клетка ложится на моё Ядро,
  // красная — на чужое. Телефон нитей не считает. teplo — сила света от точки (x, y) до радиуса R.
  function polozhit(x, y, R, yx, yy, teplo) {
    SX.setTransform(1, 0, 0, 1, 0, 0); SX.globalCompositeOperation = 'source-over'; SX.globalAlpha = 1; SX.clearRect(0, 0, sloj.width, sloj.height); if (!tkan) return false;
    const w = tkan.width, h = tkan.height, v = c.S().doma.find(d => d.tip === 'hq' && d.vlad === 2), [vx, vy] = v ? c.vPx(v.x, v.y) : [yx, yy - H * 0.6], T = N.tkan;
    const ax = (T.vrag[0] - T.ya[0]) * w, ay = (T.vrag[1] - T.ya[1]) * h, bx = vx - yx, by = vy - yy, q = ax * ax + ay * ay, m = (bx * ax + by * ay) / q * pl, n = (by * ax - bx * ay) / q * pl; // поворот и масштаб: картина садится на оба Ядра
    SX.setTransform(m, n, -n, m, yx * pl, yy * pl); SX.drawImage(tkan, -T.ya[0] * w, -T.ya[1] * h); SX.setTransform(pl, 0, 0, pl, 0, 0); SX.globalCompositeOperation = 'destination-in';
    const g = SX.createRadialGradient(x, y, 0, x, y, R); for (const [q, a] of teplo) g.addColorStop(q, `rgba(0,0,0,${a})`); SX.fillStyle = g; SX.fillRect(0, 0, W, H); return true;
  }
  const UGOL = [[0, 1], [0.25, 0.8], [0.6, 0.3], [1, 0]], VOLNA = [[0, 0.8], [0.6, 0.8], [0.8, 1], [0.9, 0.55], [1, 0]]; // сила света от середины к краю: ткань вокруг искры и ткань за волной
  const list = a => { if (!sloj.width || !sloj.height) return; /* окно в первый миг 0×0: рисовать пустой слой нельзя, ждём размер */ for (; a > 0.004; a -= 1) { X.globalAlpha = Math.min(1, a); X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(sloj, 0, 0); } X.setTransform(pl, 0, 0, pl, 0, 0); };
  function vspyhnut(x, y) {
    o = [x, y]; tk = 0; if (palec) { palec.remove(); palec = null; }
    // Отъезд (Роман 23.12: «ещё чутка полета - и как будто ты отдалишься потом замедляешься»): поле рождается крупнее от середины моего Ядра и встаёт на место, пока идёт волна.
    // Ядро под пальцем не сдвигается, направления от него те же: прицел цел. Новое касание — поле доезжает за 0,15 с; палец, который зажёг вспышку, новым не считается.
    if (!c.NEM && N.otezd > 1 && cv.animate) { const [yx, yy] = yadro(), dl = N.volna_s * 1000, A = [document.getElementById('pole'), document.getElementById('metki'), cv].filter(Boolean).map(e => { e.style.transformOrigin = `${yx}px ${yy}px`; const a = e.animate([{ transform: `scale(${N.otezd})` }, { transform: 'scale(1)' }], { duration: dl, easing: 'cubic-bezier(.15, .75, .2, 1)' }); a.onfinish = a.oncancel = () => { e.style.transformOrigin = ''; }; return a; });
      const skoree = () => { removeEventListener('pointerdown', skoree, true); for (const a of A) if (a.playState === 'running') a.updatePlaybackRate(Math.max(1, (dl - a.currentTime) / 150)); }; setTimeout(() => addEventListener('pointerdown', skoree, true), 0); }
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
    if (tk < 0) { // темнота: искра бьётся как сердце (два удара и пауза), и каждый удар на миг высвечивает ткань рядом: сеть уже здесь, её не видно
      X.fillStyle = '#000'; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'lighter'; const f = t % N.serdce_s, ud = Math.exp(-f * 7) + 0.7 * Math.exp(-Math.max(0, f - 0.26) * 7) * (f > 0.26), k = c.NEM ? 0.5 : ud, rozh = gl(t / 0.8);
      if (polozhit(yx, yy, N.tlen[0] + N.tlen[1] * k, yx, yy, UGOL)) list((0.22 + 0.78 * k) * rozh);
      svet(yx, yy, 70 + 60 * k, N.cveta[0], (0.15 + 0.25 * k) * rozh); svet(yx, yy, 20 + 6 * k, '#bfefff', 0.9 - 0.45 * k); svet(yx, yy, 7 + 4 * k, '#ffffff', 1);
      if (t > N.palec_s && !palec) { palec = document.createElement('div'); palec.className = 'nachpalec'; palec.style.left = yx + 'px'; palec.style.top = yy + 'px'; /* кольцо света сжимается к искре: «коснись здесь» без пальца-смайлика */ document.body.appendChild(palec); }
      return;
    }
    const R = front(), [x, y] = o, gas = 1 - gl((tk - N.volna_s * 0.45) / (N.volna_s * 0.55 + N.tayat_s)); // темнота уходит дырой с мягким рваным краем
    X.fillStyle = '#000'; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'destination-out'; { const g = X.createRadialGradient(x, y, Math.max(0, R - N.kraj), x, y, R + 1); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H); }
    X.globalCompositeOperation = 'lighter'; if (polozhit(x, y, R + 40, yx, yy, VOLNA)) list((1 + 0.45 * Math.exp(-tk * 4)) * gas);
    { const v = Math.exp(-tk * 3.2), r1 = 1 - Math.exp(-tk * 5); svet(x, y, 60 + 700 * r1, '#3f7dff', v * N.vsp.sinij); svet(x, y, 24 + 60 * r1, '#ffffff', Math.exp(-tk * 9) * N.vsp.belyj); /* яркость вспышки числами: прежние 0,55 и 1,3 слепые судьи назвали «вырви глаз» */ }
    for (const p of pyl) { p.zh -= dt; if (p.zh <= 0) continue; const k = Math.exp(-dt * 1.7); p.vx *= k; p.vy *= k; const w = p.vx; p.vx += -p.vy * dt * 0.5; p.vy += w * dt * 0.5; p.x += p.vx * dt; p.y += p.vy * dt; svet(p.x, p.y, p.r * 2.2, p.c, Math.min(1, p.zh)); }
    const S = c.S(); for (const d of S.doma) { const [dx, dy] = c.vPx(d.x, d.y), da = Math.hypot(dx - x, dy - y); if (R - N.kraj * 0.5 > da && !videli.has(d.id)) { videli.add(d.id); d.nachT = tk; if (d.vlad === 2) c.udar('vrag', d); else c.udar(d.tip === 'hq' ? 'moj' : 'mir', d, videli.size); } if (d.nachT != null) { const e = Math.exp(-(tk - d.nachT) * 3.2); svet(dx, dy, d.tip === 'hq' ? 110 : 70, d.vlad === 2 ? '#ff3d8b' : d.vlad ? '#25e0ff' : '#b9b2e6', e); svet(dx, dy, 34, '#ffffff', e * 0.8); } } // волна дошла — планета родилась
    if (N.chislo_px) { X.globalCompositeOperation = 'destination-out'; for (const d of S.doma) if (d.nachT != null) { const [dx, dy] = c.vPx(d.x, d.y), r = N.chislo_px[d.tip === 'hq' ? 1 : 0], k = 1 - Math.exp(-(tk - d.nachT) * 3.2), g = X.createRadialGradient(dx, dy, r * 0.55, dx, dy, r); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(dx - r, dy - r, r * 2, r * 2); } X.globalCompositeOperation = 'lighter'; } // свет рождения погас — над планетой ткани нет: нити не идут сквозь её число, пока тает остальное (чужие игроки, пачка 21)
    { const k = gl(tk / 0.35) * (1 - gl((tk - 0.35) / 0.6)); if (Math.hypot(x - yx, y - yy) > 60 && k > 0) { const q = gl(tk / 0.55); svet(x + (yx - x) * q, y + (yy - y) * q, 40, '#ffffff', k); } } // коснулся не искры: свет сам собирается в Ядро
  }
  // Касание темноты. Рядом с Ядром оно достаётся и полю: тот же палец тянет выстрел. В другом месте поле его не видит.
  // За касанием приходит ещё и click, а под темнотой стоит пауза: в углу он открыл бы меню вместо боя. Гасим один ближайший.
  function glushit() { const g = e => { e.stopPropagation(); e.preventDefault(); snyat(); }, snyat = () => removeEventListener('click', g, true); addEventListener('click', g, true); addEventListener('pointerup', () => setTimeout(snyat, 400), { once: true, capture: true }); }
  const kas = e => { if (!cv || tk >= 0) return; const [yx, yy] = yadro(), rjadom = Math.hypot(e.clientX - yx, e.clientY - yy) < N.hvat; vspyhnut(rjadom ? yx : e.clientX, rjadom ? yy : e.clientY); if (!rjadom) { e.stopPropagation(); e.preventDefault(); glushit(); } else addEventListener('pointerup', () => setTimeout(c.snyat, 0), { once: true }); }; // первое касание без движения ничего не выбирает: иначе второе касание стреляет, а третье уже нет, и человек учится тыкать
  function ubrat() { if (!cv) return; cv.remove(); cv = null; sloj = null; tkan = null; pyl = []; if (palec) { palec.remove(); palec = null; } removeEventListener('pointerdown', kas, true); removeEventListener('resize', pererisovat); for (const d of c.S().doma) delete d.nachT; }

  // Слова боя ждут, пока рука молчит: N.slova_s секунд без выстрела при открытом поле. Повтор после поражения говорит сразу.
  function sledit() { clearInterval(sleditT); const S = c.S(); let s = 0; B.add('nachtiho'); sleditT = setInterval(() => { const S1 = c.S(); if (S1 !== S || S.poslano || S.itog) { clearInterval(sleditT); if (S1 === S) setTimeout(() => { if (c.S() === S) B.remove('nachtiho'); }, 700); /* строка гаснет невидимой */ return; } if (cv && tk < N.volna_s || document.querySelector('#menu.on')) return; s += 0.25; if (s >= N.slova_s) { clearInterval(sleditT); B.remove('nachtiho'); molch = S; molchT = performance.now(); } }, 250); }
  // Первые итоги: слов и кнопок нет, поэтому касание в любом месте ведёт в следующий бой, как только кнопка проявилась.
  addEventListener('click', e => { if (!B.contains('perv1') && !B.contains('perv2') || e.target.closest('button')) return; const k = document.querySelector('#menu.itog button[data-m="dalshe"]'); if (k && +getComputedStyle(k).opacity > 0.9) k.click(); });
  return {
    tma() { try { cv = document.createElement('canvas'); cv.id = 'nachalo'; sloj = document.createElement('canvas'); X = cv.getContext('2d'); SX = sloj.getContext('2d'); tkan = null; gruzi(); razmer(); document.body.appendChild(cv); addEventListener('pointerdown', kas, true); addEventListener('resize', pererisovat); p0 = performance.now(); ris(0); requestAnimationFrame(kadr); c.zvuk().then(z => { ZVU = z; }).catch(() => {}); return true; } catch (_) { try { ubrat(); } catch (_) {} return false; } },
    // Новая партия. nash — поход, урок до N.boev-й победы; proigr — сколько раз этот бой уже проигран.
    boj(nash, proigr) { const n = c.pobed(); B.toggle('nach1', nash && !n); B.remove('perv1', 'perv2'); clearInterval(sleditT); B.remove('nachtiho'); byl = nash ? n : null; if (nash && n < N.boev && !proigr) sledit(); },
    // Открылось меню v. Итоги первых N.itogov побед: первая — одна сеть, дальше ещё звезда и время.
    menu(v) { const n = c.pobed(), it = v === 'itog' && c.S().itog === 1 && byl != null && n > byl; B.toggle('perv1', it && n === 1); B.toggle('perv2', it && n > 1 && n <= N.itogov); if (v !== 'itog') B.remove('nach1'); },
    pervyj: () => B.contains('nach1'), // бой до первой победы
    molchit: () => molch === c.S(), // в этом бою рука молчала slova_s секунд: пришло слово
    // Знак пальца (описание, раздел 10, 5): приходит вместе со словом, один раз показывает путь выстрела и гаснет. faza — секунды этого показа.
    vedet: () => molch === c.S() && performance.now() - molchT < N.ruka_s * 1000, faza: () => (performance.now() - molchT) / 1000,
    zhdet: () => !!cv && tk < 0, idet: () => !!cv, t: () => tk, ubrat,
  };
}
