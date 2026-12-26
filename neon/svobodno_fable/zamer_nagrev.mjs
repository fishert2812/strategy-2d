// zamer_nagrev: сколько работы делает устройство на экранах «Свободного выстрела» (для tools/perf.sh, правило «не тяжелее — только замером»).
// Градусы в облаке не измерить; меряем работу: секунды процессора всех процессов браузера (видеочип здесь программный, его работа тоже процессор),
// частые таймеры и вызовы рисования. Бой — работа на один кадр поля (мс), пауза после сна поля — доля процессора (%).
// Запуск: node proby/neon/svobodno/zamer_nagrev.mjs <адрес /neon/svobodno/> — печатает строку JSON.
import fs from 'node:fs';
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), URL0 = process.argv[2], SEK = +(process.env.SEK || 8);
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await ctx.newPage();
await ctx.addInitScript(() => { const C = window.__c = { to: 0, draw: 0 }, st = window.setTimeout.bind(window); window.setTimeout = (f, ms, ...a) => { if ((ms | 0) < 50) C.to++; return st(f, ms, ...a); };
  for (const P of [WebGLRenderingContext, WebGL2RenderingContext]) for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) { const o = P.prototype[k]; P.prototype[k] = function (...a) { C.draw++; return o.apply(this, a); }; } });
const svoi = () => { const r = [], deti = pid => { r.push(pid); for (const d of fs.readdirSync('/proc')) if (/^\d+$/.test(d)) try { if (fs.readFileSync(`/proc/${d}/stat`, 'utf8').split(') ')[1].split(' ')[1] === String(pid)) deti(+d); } catch (_) {} }; deti(process.pid); return r.slice(1); }; // только процессы этого браузера
const proc = () => { let s = 0; for (const pid of svoi()) try { const q = fs.readFileSync(`/proc/${pid}/stat`, 'utf8').split(') ')[1].split(' '); s += (+q[11] + +q[12]) / 100; } catch (_) {} return s; };
const okno = async () => { const a = await p.evaluate(() => ({ ...window.__c, kadr: window.__neon.info.render.frame })), c0 = proc(), t0 = Date.now(); await p.waitForTimeout(SEK * 1000);
  const c1 = proc(), s = (Date.now() - t0) / 1000, z = await p.evaluate(() => ({ ...window.__c, kadr: window.__neon.info.render.frame })); return { proc_pct: (c1 - c0) / s * 100, ms_na_kadr: z.kadr > a.kadr ? (c1 - c0) / (z.kadr - a.kadr) * 1000 : 0, tajmerov_s: (z.to - a.to) / s, risovanie_s: (z.draw - a.draw) / s, kadrov_s: (z.kadr - a.kadr) / s }; };
await p.goto(URL0 + '?bot=1&seed=5&puls=1'); await p.waitForFunction(() => window.__neon && window.__neon.S && window.__neon.info && window.__neon.S.t > 0.5, null, { timeout: 30000 });
const boj = await okno(), pole = await p.evaluate(() => ({ planet: window.__neon.S.doma.length, t: +window.__neon.S.t.toFixed(1), holst: document.getElementById('pole').width + '×' + document.getElementById('pole').height }));
await p.evaluate(() => document.getElementById('pz').click()); await p.waitForTimeout(4000); const pauza = await okno(), menu = await p.evaluate(() => document.getElementById('menu').className);
await b.close(); const o = n => +n.toFixed(1);
console.log(JSON.stringify({ pole, menu, boj_ms_na_kadr: o(boj.ms_na_kadr), boj_tajmerov_s: o(boj.tajmerov_s), boj_kadrov_s: o(boj.kadrov_s), pauza_proc_pct: o(pauza.proc_pct), pauza_tajmerov_s: o(pauza.tajmerov_s), pauza_risovanie_s: o(pauza.risovanie_s) }));
