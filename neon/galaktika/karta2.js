// Большая карта «Неона» (галочка velk): весь главный экран — сеть из 30 узлов похода и дикие нити развилок.
// В секторах со второго по пятый после входа нить расходится на две — своя (погода сектора) и дикая (другой закон),
// обе по 4 узла сходятся в боссе. Узел дикой нити: id = 100 + 10 × сектор + место (узел 8 дикой нити «Пояса» — 122).
// Путь рисуется пучками светящихся волокон на холсте (как паутина на образцах Романа), узлы и номера — SVG поверх.
// Чистые функции, кроме volokna (рисует на переданном холсте). Числа — neon.json (karta.velk, sektora.spisok[].dikaya).
const sl = n => { let x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const dikId = (Sk, st) => { const po = Sk.po, n = Math.floor((st - 1) / po) + 1, m = (st - 1) % po + 1, s = Sk.spisok[n - 1]; return s && s.dikaya && m >= 2 && m <= po - 1 ? 100 + 10 * n + m : 0; };
export const dikSt = (Sk, id) => id > 100 ? (Math.floor((id - 100) / 10) - 1) * Sk.po + (id % 10) : id; // ступень (сила соперника) узла
export const dikZakon = (Sk, id) => id > 100 ? (Sk.spisok[Math.floor((id - 100) / 10) - 1].dikaya || {}).zakon || null : null;
// Узлы, где сейчас твой бой: на развилке до выбора — оба первых узла нитей; vetki: { сектор: 'd' (дикая) | 's' (своя) }.
export function tekushchie(Sk, st, vetki) { const d = dikId(Sk, st); if (!d) return [st]; const n = Math.floor((st - 1) / Sk.po) + 1, v = vetki[n];
  return v === 'd' ? [d] : v === 's' || (st - 1) % Sk.po + 1 > 2 ? [st] : [st, d]; }
export const igrayemDik = (Sk, st, vetki) => { const t = tekushchie(Sk, st, vetki); return t.length === 1 && t[0] > 100 ? t[0] : 0; };
// Открыт ли спящий узел для переигровки: сектор уже пройден (босс позади).
export const otkryt = (Sk, id, rekord) => { const st = dikSt(Sk, id); return rekord > Math.ceil(st / Sk.po) * Sk.po; };
export function graf(K, Sk, N) { const V = K.velk, c = K.shir / 2, uz = [], E = [], y = st => K.vys - K.pole - (st - 1) / (N - 1) * (K.vys - 2 * K.pole);
  for (let st = 1; st <= N; st++) { const n = Math.floor((st - 1) / Sk.po) + 1, m = (st - 1) % Sk.po + 1, d = dikId(Sk, st), vil = d ? Math.sin(Math.PI * (m - 1) / (Sk.po - 1)) : 0, kach = Math.sin(st * K.volna + K.faza) * V.kach;
    uz.push({ id: st, st, n, x: c + (d ? -V.vilka * vil : kach * (n === 1 ? 2.2 : 1)) + (sl(st) - 0.5) * K.drozh, y: y(st) + (sl(st + 50) - 0.5) * K.drozh, boss: m === Sk.po, serd: st === N });
    if (d) uz.push({ id: d, st, n, dik: true, x: c + V.vilka * vil + (sl(d) - 0.5) * K.drozh, y: y(st) + V.sdvig + (sl(d + 50) - 0.5) * K.drozh }); }
  const po = id => uz.find(u => u.id === id);
  for (let st = 2; st <= N; st++) { const d = dikId(Sk, st), dp = dikId(Sk, st - 1); E.push([st - 1, st]); if (d) E.push([dp || st - 1, d]); else if (dp) E.push([dp, st]); }
  return { uz, E: E.filter(([a, b]) => po(a) && po(b)), po }; }
const ch = v => v.toFixed(1);
// SVG узлов: lit — зажжённые id, cur — твой бой (на развилке два), nov — только что зажжённый, zv — звёзды по id, vz — id вызова дня.
// Спит ли нить, которую не выбрал: в секторе выбор сделан (или ты уже прошёл развилку своей), босс ещё впереди — вторая нить гаснет до его победы.
export function nevybrana(Sk, u, vetki, st, rekord) { if (u.serd || u.st < 2) return false; const po = Sk.po, m = (u.st - 1) % po + 1, n = u.n; if (m < 2 || m > po - 1 || !Sk.spisok[n - 1].dikaya || otkryt(Sk, u.id, rekord)) return false;
  const v = vetki[n] || (st > (n - 1) * po + 2 ? 's' : ''); return v === 'd' ? !u.dik : v === 's' ? !!u.dik : false; }
export function kartaSvg2(K, G, imena, { lit, cur, nov = 0, zv = null, vz = 0, vetki = {}, st = 1, rekord = 1, zakony = null, straz = '', ty = '', dalee = '' }) { const V = K.velk, Sk0 = K.sk || null; let t = '';
  const Sk = K.sektora, ns = Sk.length; for (let q = 0; q < ns; q++) { const u = G.uz.filter(x => x.n === q + 1); if (!u.length || !imena || !imena[q]) continue; const y1 = Math.max(...u.map(p => p.y));
    const py = q && straz ? -V.shrift * 0.6 : V.podpis_y; /* под ui2 (straz) подпись сектора — у его первого узла, а не у стража прошлого сектора */ const sp = `${q + 1} · ${imena[q]}`, sw = sp.length * V.shrift * 0.6 + 20; t += `<rect class="ksp" x="${V.podpis_x - 1}" y="${ch(y1 + py - V.shrift * 1.05)}" width="${ch(sw)}" height="${ch(V.shrift * 1.6)}" rx="${ch(V.shrift * 0.8)}" stroke="${Sk[q]}"/>`; // плашка подписи сектора (видна под ui2)
    t += `<text class="ksi${lit.includes(u[0].id) || cur.includes(u[0].id) ? ' otk' : ''}" x="${V.podpis_x}" y="${ch(y1 + py)}" font-size="${V.shrift}" fill="${Sk[q]}">${q + 1} · ${imena[q]}</text>`; }
  for (const u of G.uz) { const moj = lit.includes(u.id), tut = cur.includes(u.id), r = K.r * (u.serd ? 1.7 : tut ? K.tut : u.boss ? 1.3 : 1), kl = (moj ? ' moj' : tut ? ' tut' : ' poch') + (u.boss ? ' boss' : '') + (u.dik ? ' dik' : '') + (u.serd ? ' serd' : '') + (u.id === nov ? ' nov' : '') + (tut && cur.length > 1 ? ' vyb' : '') + (!moj && !tut && !u.dik && cur.length === 1 && G.uz.some(c => c.id === cur[0] && c.st + 1 === u.st) ? ' sled' : '') + (!moj && Sk0 && nevybrana(Sk0, u, vetki, st, rekord) ? ' spit' : '');
    if (u.boss && !u.serd) { const R = r * 2.5, hx = [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI / 3 * i + Math.PI / 6; return ch(u.x + R * Math.cos(a)) + ',' + ch(u.y + R * Math.sin(a)); }).join(' '); // ворота стража: шестиугольник и засов поперёк нити (момент босса, шаг 1)
      t += `<g class="vor${moj ? ' otkr' : tut ? ' prosn' : ''}" pointer-events="none"><line class="zasov" x1="${ch(u.x - R * 1.9)}" y1="${ch(u.y)}" x2="${ch(u.x + R * 1.9)}" y2="${ch(u.y)}"/><polygon points="${hx}"/>${straz && !moj ? `<text x="${ch(u.x)}" y="${ch(u.y - R - 6)}" text-anchor="middle">${straz}</text>` : ''}</g>`; }
    t += `<g class="ku0${kl}" data-n="${u.id}"><circle class="or" cx="${ch(u.x)}" cy="${ch(u.y)}" r="${ch(r * 2.1)}" fill="${moj ? K.moj : tut ? K.vrag : Sk[u.n - 1]}"/><circle class="ya" cx="${ch(u.x)}" cy="${ch(u.y)}" r="${ch(r)}" fill="${moj ? K.moj : tut ? K.vrag : Sk[u.n - 1]}"/>`
      + (u.serd ? '' : `<text class="kno" x="${ch(u.x)}" y="${ch(u.y)}" font-size="${ch(r * V.nomer)}" text-anchor="middle" dominant-baseline="central">${u.st}</text>`) + '</g>';
    if (ty && tut && cur.length === 1) { const d = (u.boss ? r * 2.5 : r * 2.1) + 26, x = u.x + (u.x + d + 26 > K.shir ? -d : d); t += `<g class="tyz" pointer-events="none"><rect x="${ch(x - 22)}" y="${ch(u.y - 11)}" width="44" height="22" rx="11"/><text x="${ch(x)}" y="${ch(u.y)}" text-anchor="middle" dominant-baseline="central">${ty}</text></g>`; } // «ты здесь»: метка сбоку вплотную к твоему узлу (у стража — за шестиугольником)
    if (dalee && / sled/.test(kl) && !G.uz.some(c => c.id === cur[0] && c.boss)) { const d = (u.boss ? r * 2.5 : r * 1.3) + 46, x = u.x + (u.x + d + 46 > K.shir ? -d : d); t += `<g class="dalz" pointer-events="none"><rect x="${ch(x - 42)}" y="${ch(u.y - 10)}" width="84" height="20" rx="10"/><text x="${ch(x)}" y="${ch(u.y)}" text-anchor="middle" dominant-baseline="central">${dalee}</text></g>`; } // следующий узел: метка «ДАЛЬШЕ»
    if (zakony && zakony[u.id]) t += `<text class="kzk${u.dik ? ' dik' : ''}" x="${ch(u.x + (u.dik ? 1 : -1) * (r * 2.1 + 4))}" y="${ch(u.y + 4)}" font-size="${V.zakon_px}" text-anchor="${u.dik ? 'start' : 'end'}">${zakony[u.id]}</text>`; // у развилки — погода каждой нити
    if (zv && moj && zv[u.id]) t += `<text class="kz${u.id === nov ? ' nov' : ''}" x="${ch(u.x)}" y="${ch(u.y + r * V.zvezdy_y)}" font-size="${V.zvezdy_px}" text-anchor="middle">${'★'.repeat(zv[u.id])}${'☆'.repeat(3 - zv[u.id])}</text>`;
    if (u.id === vz) t += `<g class="kvz velk" data-vz="${u.id}"><circle cx="${ch(u.x)}" cy="${ch(u.y)}" r="${ch(K.r * 2.4)}"/></g>`; }
  return `<svg id="karta" class="velk" viewBox="0 0 ${K.shir} ${K.vys}" width="${K.shir}" height="${K.vys}">${t}</svg>`; }
const hex = (c, a) => { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
// Волокна: облака секторов, тёплое ядро Сердца, пучки между узлами пути, мелкие узлы паутины вокруг. Рисуется раз на открытие карты.
export function volokna(cv, K, G, { lit, cur, vetki = {}, st = 1, rekord = 1 }, dpr = 2) { const V = K.velk.volokna, w = K.shir, h = K.vys; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); const g = cv.getContext('2d'); if (!g) return;
  g.scale(dpr, dpr); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; let sd = 7; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, C = K.sektora, sv = u => lit.includes(u.id) || cur.includes(u.id);
  const pyatno = (x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, hex(c, a)); q.addColorStop(1, hex(c, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const puchok = (a, b, n, c, al, sh) => { const L = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L, izg = (R() - 0.5) * L * V.izgib;
    for (let f = 0; f < n; f++) { const o = (R() - 0.5) * sh * (0.4 + R()); g.strokeStyle = hex(c, al * (0.4 + R() * 0.6)); g.lineWidth = 0.4 + R() * 0.7; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo((a.x + b.x) / 2 + nx * (izg + o), (a.y + b.y) / 2 + ny * (izg + o), b.x, b.y); g.stroke(); } };
  for (const u of G.uz) pyatno(u.x, u.y, V.oblako, sv(u) ? K.moj : C[u.n - 1], sv(u) ? V.oblako_moj : V.oblako_a);
  const S = G.uz.find(u => u.serd); if (S) { pyatno(S.x, S.y, Math.min(V.serdce, S.y + 30), '#ff9a3c', 0.3); pyatno(S.x, S.y, 50, '#ffe0a0', 0.35); }
  const mel = []; for (let i = 0; i < V.melkih; i++) { const u = G.uz[Math.floor(R() * G.uz.length)], r = 40 + R() * 110, f = R() * 6.283; mel.push({ x: u.x + Math.cos(f) * r, y: u.y + Math.sin(f) * r, u }); }
  for (const p of mel) { puchok(p, p.u, 18, C[p.u.n - 1], 0.07, 30); const q = mel[Math.floor(R() * mel.length)]; if (Math.hypot(q.x - p.x, q.y - p.y) < 160) puchok(p, q, 14, C[p.u.n - 1], 0.05, 26); g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(p.x, p.y, 0.8 + R(), 0, 6.3); g.fill(); pyatno(p.x, p.y, 6, C[p.u.n - 1], 0.4); }
  for (const [ia, ib] of G.E) { const a = G.po(ia), b = G.po(ib), l = lit.includes(ia) && (lit.includes(ib) || cur.includes(ib)), dk = a.dik || b.dik, sp = K.sk && !l && (nevybrana(K.sk, a, vetki, st, rekord) || nevybrana(K.sk, b, vetki, st, rekord)) ? 0.3 : 1;
    puchok(a, b, l ? V.svoih : V.puti, l ? K.moj : dk ? V.dik_cvet : C[b.n - 1], (l ? 0.55 : dk ? 0.26 : 0.32) * sp, l ? 22 : 26); } }
