// Короткая сводка: журнал против робота по главным числам. node svod.mjs [повторов] [otlozh]  (TUNE='{"blizh":0.2}' — проба чисел подгонки)
import { execFileSync } from 'node:child_process';
const run = (f, a) => execFileSync('node', [new URL(f, import.meta.url).pathname, ...a], { encoding: 'utf8', env: process.env }).trim().split('\n');
const L = process.env.LOGI || '/tmp/logi', otl = process.argv[3] === 'otlozh'; if (otl) { process.env.CHAST = 'a'; run('zhurnal.mjs', [L, '--json', '/tmp/zh_a.json']); process.env.CHAST = 'b'; } // otlozh: почерк снят с 13 партий, журнал для сверки — другие 12
const zh = run('zhurnal.mjs', [L]), ro = (delete process.env.CHAST, run('vecher.mjs', ['zhivye', process.argv[2] || '8', ...(otl ? ['--zhivye', '/tmp/zh_a.json'] : [])])), J = (ls, k) => JSON.parse(ls.find(l => l.startsWith(k + ' ')).slice(k.length + 1));
console.log(zh[0], '|', ro[0]);
const bezSv = c => { const k = 1 - c.vid.svoya; return { n: c.vid.nichya / k, ch: c.vid.chuzhaya / k, ya: c.vid.yadro / k, mi: c.vid.mimo / k }; }, f = x => x == null ? '—' : (+x).toFixed(2);
for (const [a, b] of [['roman', 'robot-roman'], ['david', 'robot-david']]) { const x = J(zh, a), y = J(ro, b), vx = bezSv(x), vy = bezSv(y);
  console.log(a.padEnd(6), 'журнал | робот');
  for (const [im, p, q] of [['жестов/мин', x.v_minutu, y.v_minutu], ['пауза 10%', x.pauza[0], y.pauza[0]], ['пауза 50%', x.pauza[2], y.pauza[2]], ['пауза 90%', x.pauza[4], y.pauza[4]], ['серии <0,7с', x.seriya, y.seriya], ['связь пауз', x.svyaz_pauz, y.svyaz_pauz], ['1 рука', x.ruki[0], y.ruki[0]], ['2 руки', x.ruki[1], y.ruki[1]], ['ничья*', vx.n, vy.n], ['чужая*', vx.ch, vy.ch], ['Ядро*', vx.ya, vy.ya], ['мимо*', vx.mi, vy.mi], ['своя', x.vid.svoya, y.vid.svoya], ['повтор', x.povtor, y.povtor], ['ближняя', x.blizhnyaya, y.blizhnyaya], ['из Ядра', x.iz_yadra, y.iz_yadra], ['месть', x.otvet, y.otvet], ['месть, с', x.otvet_s, y.otvet_s]]) console.log('  ' + im.padEnd(12), f(p).padStart(6), '|', f(q).padStart(6)); }
