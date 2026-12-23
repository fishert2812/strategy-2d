// ЗАМЕР СЛОЖНОСТИ ОДНОЙ КОМАНДОЙ. Перед выкладкой любой правки боя, поля или соперника:
//   node design/neon_svobodno/robot_igrok_2312/slozhnost.mjs            — эта папка против origin/main, блоки 1–3, 200 походов
//   …--do <блок> (докуда идти, всегда с блока 1)  --serij 400  --s <коммит или ветка> (с чем сравнить)  --strazhi 1 (и бои стражей: сходство с людьми там НЕ доказано, верь только разнице «было → стало»)
// Печатает у каждого боя долю побед с первой попытки «было → стало», разброс и вердикт. Код выхода 1 — какой-то бой просел.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';
import { parseArgs } from 'node:util';
import { sluchaj } from './robot.mjs';
const { values: v } = parseArgs({ options: { do: { type: 'string', default: '3' }, serij: { type: 'string', default: '200' }, s: { type: 'string', default: 'origin/main' }, strazhi: { type: 'string', default: '0' } } }), N = +v.serij, papka = fileURLToPath(new URL('.', import.meta.url)), git = (...a) => execFileSync('git', ['-C', papka, ...a], { maxBuffer: 1e9 });
const koren = String(git('rev-parse', '--show-toplevel')).trim(), sha = String(git('rev-parse', '--short', v.s)).trim(), vr = mkdtempSync(tmpdir() + '/slozhnost_'), PUT = 'proby/neon/svobodno';
try {
  execFileSync('tar', ['x', '-C', vr, '--exclude=*.png', '--exclude=*.mp3', '--exclude=*.ogg', '--exclude=*.woff2'], { input: execFileSync('git', ['-C', koren, 'archive', sha, PUT], { maxBuffer: 1e9 }) });
  const progon = kor => Promise.all([0, 1, 2, 3].map(w => new Promise((ok, net) => { const W = new Worker(new URL('seriya.mjs', import.meta.url), { workerData: { seriya: 1, strazhi: v.strazhi === '1', bloki: [1, +v.do], popytok: 3, kto: 'novichki', papka: kor, sdvig: 0, s: Array.from({ length: N }, (_, i) => i).filter(i => i % 4 === w) } }); W.on('message', ok); W.on('error', net); }))).then(o => o.flat());
  const bylo = await progon(`${vr}/${PUT}`), stalo = await progon(`${koren}/${PUT}`), r = sluchaj(5), ruk = 10, sr = a => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length), kv = (a, q) => a[Math.floor(q * (a.length - 1))], pc = x => (100 * x).toFixed(0);
  // Разброс: пересдаём людей (рук всего 10) и их походы. Он честно широк: другие десять новичков дали бы другое число.
  const poRukam = o => { const m = Array.from({ length: ruk }, () => []); for (const q of o) if (!q.pop) m[q.s % ruk].push(q.itog === 1 ? 1 : 0); return m; }, vyb = a => a.map(() => a[Math.floor(r() * a.length)]);
  const kl = [...new Set(stalo.concat(bylo).map(q => q.kl))].sort((a, b) => a.localeCompare(b, 'en', { numeric: true })); let plokho = 0; console.log('бой    было → стало, 1-я попытка   стало у других десяти новичков   разница (95 %)');
  for (const k of kl) { const A = poRukam(bylo.filter(q => q.kl === k)), B = poRukam(stalo.filter(q => q.kl === k)), a = sr(A.flat()), b = sr(B.flat()), ab = [], raz = []; for (let i = 0; i < 1000; i++) { const h = Array.from({ length: ruk }, () => Math.floor(r() * ruk)), y = h.map(j => sr(vyb(B[j]))); ab.push(sr(y)); raz.push(sr(h.map((j, n) => y[n] - sr(vyb(A[j]))))); } ab.sort((x, y) => x - y); raz.sort((x, y) => x - y);
    const lo = kv(raz, 0.025), hi = kv(raz, 0.975), itog = hi < 0 ? 'ПРОСЕЛ' : lo > 0 ? 'легче' : 'в пределах шума'; if (hi < 0) plokho++; console.log(`${k.padEnd(6)} ${pc(a).padStart(3)} → ${pc(b).padStart(3)} %`.padEnd(34) + `${pc(kv(ab, 0.025))}–${pc(kv(ab, 0.975))} %`.padEnd(33) + `${pc(lo)}…${pc(hi)}  ${itog}`); }
  console.log(`паспорт: с чем ${v.s} (${sha}), блоки 1–${v.do}, походов ${N} × 2, партий ${bylo.length + stalo.length}, рук ${ruk}. ${plokho ? 'ПРОСЕЛО боёв: ' + plokho : 'Ни один бой не просел заметно.'}`); process.exitCode = plokho ? 1 : 0;
} finally { rmSync(vr, { recursive: true, force: true }); }
