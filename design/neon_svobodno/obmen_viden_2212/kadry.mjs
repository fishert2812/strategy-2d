// Кадры «Обмен виден» (390 × 844, ×2, JPEG). АРИЗ: ../ariz_obmen_viden_2212.md.
//   node kadry.mjs <адрес /neon/svobodno/> <имя: pole1 | pole2 | blok8> [семя=5] [папка=эта]
// Партию собирает сама игра, ходит простая рука (одна планета раз в 1,4 с, как у проверяющего). Кадры: до отсчёта, на 5, 3 и 1 секунде, миг обмена, после.
// В последнюю секунду рука даёт залп с двух самых полных планет в Ядро соперника (RUKA=0 — не даёт). Печатает паспорт каждого кадра: время, отсчёт, числа планет, что показывает вид.
import path from 'node:path'; import { execSync } from 'node:child_process';
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const [URL0, imya, seed = '5', OUT = new URL('.', import.meta.url).pathname] = process.argv.slice(2); if (!URL0 || !imya) { console.log('нужны адрес и имя'); process.exit(2); }
const BLOK = { pole1: { blok: 10, uroven: 0, proigr: 0, vBloke: 0, boss: 3, faza: 0 }, pole2: { blok: 10, uroven: 0, proigr: 0, vBloke: 0, boss: 3, faza: 1 }, blok8: { blok: 8, uroven: +(process.env.UROVEN || 1), proigr: 0, vBloke: 0, boss: 0 } }[imya];
const Z = { neon_prolet: 1, neon_merka: { th: 1.03, n: 86, temp: 1.55 }, neon_blok: BLOK, neon_partij: 128, neon_zv_urovni: { '1.1': 3, '1.2': 3 }, neon_sv_znachki: { korzina: 1, korobok: 1, katushka: 1 } };
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage(); p.on('pageerror', e => console.log('ОШИБКА СТРАНИЦЫ', e.message));
await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const q in z) localStorage.setItem(q, JSON.stringify(z[q])); }, Z);
await p.goto(`${URL0}?seed=${seed}&posylka=net&skorost=1`); await p.waitForFunction(() => window.__neon && window.__neon.S, null, { timeout: 60000 }); await p.waitForTimeout(1500);
await p.evaluate(() => { const k = document.querySelector('[data-m="dalshe"]'); if (k) k.click(); });
const st = () => p.evaluate(() => { const S = window.__neon.S, V = window.__sv.obmenViden(); return { t: S.t, ot: S.obOtschet ?? null, by: !!S.obmenByl, itog: S.itog || 0, d: S.doma.map(d => ({ id: d.id, x: d.x, y: d.y, v: d.vlad, n: Math.floor(d.n), tip: d.tip })), px: S.doma.map(d => window.__sv.vEkran(d.x, d.y)), V }; });
const shot = async (s, a, z) => { const [x, y] = s.px[a.id], [u, w] = s.px[z.id]; await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move((x + u) / 2, (y + w) / 2); await p.mouse.move(u, w); await p.mouse.up(); };
const kad = new Set(), im = async (k, s) => { if (kad.has(k)) return; kad.add(k); await p.screenshot({ path: path.join(OUT, `${imya}_${k}.jpg`), type: 'jpeg', quality: 88 });
  console.log(`${imya}_${k}.jpg t ${s.t.toFixed(1)} отсчёт ${s.ot == null ? '—' : s.ot.toFixed(2)} Ядра ${s.d.filter(d => d.tip === 'hq').map(d => d.n).join(':')} вид f ${s.V.f} слоёв ${s.V.sloev} цель ${s.V.pricel} пары ${s.V.pary.map(q => q.id + (q.rol === 'otdaet' ? '↓' : '↑') + q.ur).join(' ')}`); };
let sn = 0, sl = 0, t0 = Date.now(), zalp = false;
while (Date.now() - t0 < 200000) { const s = await st(), my = s.d.filter(d => d.v === 1), his = s.d.filter(d => d.v === 2), h1 = my.find(d => d.tip === 'hq'), h2 = his.find(d => d.tip === 'hq');
  if (s.itog) { console.log('итог', s.itog, 't', s.t.toFixed(1), 'обмен был', s.by); break; }
  if (s.t >= 18.5 && s.ot == null && !s.by) await im('0_do', s);
  if (s.ot != null) { if (s.ot < 4.55) await im('1_sek5', s); if (s.ot < 2.55) await im('2_sek3', s); if (s.ot < 1.0) await im('3_sek1', s); }
  if (s.by) { if (!sn) sn = Date.now(); await im('4_mig', s); if (Date.now() > sn + 3200) { await im('5_posle', s); break; } } /* миг — сразу, как правило поменяло числа (снимок сам идёт около секунды); после — через 3,2 с настоящего времени: подпись и вспышка ушли */
  if (s.t >= sl && h1 && h2 && !s.by) {
    if (s.ot != null) { if (kad.has('3_sek1') && !zalp && process.env.RUKA !== '0') { zalp = true; for (const a of my.filter(d => d.n > 3).sort((a, z) => z.n - a.n).slice(0, 2)) await shot(s, a, h2); /* две самые полные: больше жестов не успеть до мига */ } }
    else { const src = my.filter(d => d.n >= (d.tip === 'hq' ? (s.t < 6 ? 8 : 20) : 8)).sort((a, z) => z.n - a.n)[0];
      if (src) { const D = (a, z) => Math.hypot(a.x - z.x, a.y - z.y), go = s.d.find(d => d.tip === 'katushka' && d.v !== 1 && d.y < 0) || s.d.filter(d => d.v !== 1 && d.tip !== 'hq').sort((a, z) => (a.n + D(src, a) * 3) - (z.n + D(src, z) * 3))[0] || h2; await shot(s, src, go); sl = s.t + 1.4; } } }
  await p.waitForTimeout(25); }
console.log(`ПАСПОРТ: заказано 6 кадров (до, 5, 3, 1, миг, после), вышло ${kad.size}: ${[...kad].join(' ')}`);
await b.close(); process.exit(kad.size === 6 ? 0 : 1);
