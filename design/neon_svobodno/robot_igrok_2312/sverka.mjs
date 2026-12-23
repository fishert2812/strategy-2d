// ПАСПОРТ ПРИБОРА: тот же ли бой играет робот, что игра на экране. Каждый бой похода открывается в настоящей игре (браузер, телефон с той же памятью) и собирается прибором (igra.mjs → sobrat).
//   node design/neon_svobodno/robot_igrok_2312/sverka.mjs [--s <коммит|ветка>] [--boi 4.1,с2] [--podrobno 1]
//   …--samoproverka 1 — у прибора нарочно испорчен запас соперника на одну искру и снята одна планета: сверка обязана это увидеть
// Телефон в сверке сыграл 5 партий: с 10-й партии игра кидает случайный «Закон вечера» (sv_vecher), его прибор не играет и говорит об этом в паспорте.
// Сверяется всё, из чего состоит бой: все числа правил (P), планеты, камни, запасы, сила и темп соперника. Одно расхождение — код 1, числам прибора на этой версии верить нельзя.
import { execFileSync, execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { igra, vklyuchena } from './igra.mjs';
import { nachala, otmetka } from './pohod.mjs';
const { values: v } = parseArgs({ options: { s: { type: 'string' }, boi: { type: 'string' }, podrobno: { type: 'string' }, samoproverka: { type: 'string' } } }), koren = fileURLToPath(new URL('../../../', import.meta.url)), t0 = Date.now();
const { chromium } = await import(pathToFileURL(join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).href);
const vr = mkdtempSync(tmpdir() + '/sverka_'), git = (...a) => execFileSync('git', ['-C', koren, ...a], { maxBuffer: 1e9 }), kor = v.s ? vr : koren;
if (v.s) execFileSync('tar', ['x', '-C', vr, '--exclude=*.mp3'], { input: git('archive', v.s, 'proby/neon', 'proby/zaplyv') });
const TIPY = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const srv = createServer((q, r) => { let f = normalize(join(kor, 'proby', decodeURIComponent(q.url.split('?')[0]))); if (f.endsWith('/')) f += 'index.html'; try { const b = readFileSync(f); r.writeHead(200, { 'Content-Type': TIPY[extname(f)] || 'application/octet-stream' }); r.end(b); } catch (_) { r.writeHead(404); r.end(); } }); await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
// Снимок боя. Счётчики, которые идут вместе со временем, сюда не входят: на экране бой уже идёт.
const snimok = (S, P, mk, nt) => ({ P, doma: S.doma.map(d => ({ id: d.id, x: d.x, y: d.y, tip: d.tip, vlad: d.vlad })), n0: S.t < 0.5 ? S.doma.map(d => Math.floor(d.n)) : null, kamni: (S.kamni || []).map(k => [k.cx, k.cy, k.R, k.r, k.w]), mk: mk && { x: mk.x, b: mk.b, u: mk.u, r: mk.r, zerk: !!mk.zerk }, dumaet: nt && nt.b });
// Имена соперников, список галочек (игра его переставляет для меню) поля для двоих и колода случайных карт бой похода не меняют.
const SLOVA = new Set(['imya', 'bezImeni', 'nrav', 'opyty', 'polya_vdvoem', 'karty']);
const raznica = (a, b, put, o) => { if (o.length > 400) return o; if (typeof a === 'number' && typeof b === 'number') { if (Math.abs(a - b) > 1e-6) o.push(`${put}: игра ${a}, прибор ${b}`); } else if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (k[0] !== '_' && !SLOVA.has(k)) raznica(a[k], b[k], put ? put + '.' + k : k, o); } else if (a !== b) o.push(`${put}: игра ${JSON.stringify(a)?.slice(0, 60)}, прибор ${JSON.stringify(b)?.slice(0, 60)}`); return o; };
let kod = 0; const br = await chromium.launch({ args: ['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
try { const G = await igra(join(kor, 'proby/neon/svobodno')), och = nachala(G, v.samoproverka ? '1.2,4.1' : v.boi), vsego = och.length, plokho = []; if (!vsego) throw new Error('ни одного боя не заказано');
  const rabota = async () => { while (och.length) { const { kl, st } = och.shift(), T = st.tel; const c = await br.newContext({ viewport: { width: 440, height: 956 }, locale: 'ru-RU', serviceWorkers: 'block' });
      await c.addInitScript(z => { for (const k in z) if (z[k] != null) localStorage.setItem(k, JSON.stringify(z[k])); }, { neon_blok: st.b, neon_merka: T.merka, neon_pocherk: T.pocherk, neon_zerkalo: T.zerkalo, neon_rezhisser: { ist: T.rezhisser }, sv_ab_pristrel: T.pristrel ? 1 : 0, neon_partij: 5, neon_zv_urovni: { 1.1: 3 } });
      const p = await c.newPage(); let r; try { await p.goto(`http://127.0.0.1:${srv.address().port}/neon/svobodno/?posylka=net&pristrel=${T.pristrel ? 1 : 0}`); await p.waitForFunction(() => window.__neon && window.__neon.S && window.__neon.P, null, { timeout: 60000 });
        const iz = await p.evaluate(`(() => { const N = window.__neon; return JSON.stringify((${snimok})(N.S, N.P, N.mk, N.nt)); })()`), q = G.sobrat(st.b, T); if (v.samoproverka) { q.P.sop.start++; q.S.doma.pop(); } r = raznica(JSON.parse(iz), JSON.parse(JSON.stringify(snimok(q.S, q.P, q.mk, q.nt))), '', []); } catch (e) { r = ['не открылся: ' + e.message.split('\n')[0]]; } await c.close(); if (r.length) plokho.push([kl, r]); } };
  await Promise.all([1, 2, 3].map(rabota)); for (const [kl, r] of plokho.slice(0, v.podrobno ? 99 : 8)) console.log(`${kl}: расхождений ${r.length}\n   ${r.slice(0, v.podrobno ? 60 : 6).join('\n   ')}`);
  if (v.samoproverka) { const ok = plokho.length === vsego && plokho.every(([, r]) => r.some(q => q.startsWith('P.sop.start')) && r.some(q => q.startsWith('doma.'))); console.log(`самопроверка: испорчено боёв ${vsego}, поймано ${plokho.length} — ${ok ? 'ок' : 'ПРОВАЛ'}`); kod = ok ? 0 : 1; } else kod = plokho.length ? 1 : 0; if (!v.samoproverka && !v.boi && !kod) writeFileSync(await otmetka(join(kor, 'proby/neon/svobodno')), `${v.s || 'папка'} ${new Date().toISOString()}\n`); if (!v.samoproverka) console.log(`паспорт: версия ${v.s || 'эта папка'}, боёв заказано ${vsego}, совпало с игрой ${vsego - plokho.length}, ${vklyuchena(G.D, 'sv_vecher') ? 'ВНИМАНИЕ: «Закон вечера» включён, прибор его не играет, ' : ''}${((Date.now() - t0) / 60000).toFixed(1).replace('.', ',')} мин${kod ? '. ЧИСЛАМ ПРИБОРА НА ЭТОЙ ВЕРСИИ НЕ ВЕРИТЬ' : ''}`);
} finally { await br.close(); srv.close(); rmSync(vr, { recursive: true, force: true }); } process.exit(kod);
