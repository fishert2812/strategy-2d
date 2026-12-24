// СТОРОЖ СЛОЖНОСТИ: правка сделала бой заметно труднее или легче — красное, если об этом не сказано в коммите (шаг 24_slozhnost.sh, урок L172).
//   node design/neon_svobodno/robot_igrok_2312/storozh.mjs <с чем сравнить: коммит или ветка> [novichki|roman|strazhi|vse] [файл с текстом коммитов]
//   …storozh.mjs --samoproverka — сломанный нарочно соперник обязан дать красное, одинаковые версии — зелёное; поражения подряд обязаны облегчать бой.
// Эталон: коммит, с которым сравнивают. Если в этой версии стоит галочка sv_pravila17 («Правила 17 декабря»), а в том коммите её нет, эталон — сама игра 17 декабря, папка proby/neon/svobodno_1712: Роман выбрал её образцом.
// Как меряет: короткий прогон обеих версий теми же семенами. Партии совпали дословно — правка боя не тронула, замера нет. Разошлись — полный замер этой части похода,
// подозрение перепроверяется другими семенами. Новички (ruki.json) играют бои 1.1–3.5, рука Романа — блоки 4–15; стражей играют оба.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';
const N = { korotko: 4, novichki: 160, roman: 16, strazh: 40 }, Z1 = 2.5, Z2 = 3.5, ZAMETNO = 10, PUT = 'proby/neon/svobodno', papka = fileURLToPath(new URL('.', import.meta.url));
// Части похода. po: 'boj' — ответ по каждому бою, 'blok' — по блоку: у одной руки на бой мало партий.
export const CHASTI = [{ im: 'новички, блоки 1–3', kto: 'novichki', bloki: [1, 3], n: N.novichki, po: 'boj' }, ...[4, 7, 10, 13].map(b => ({ im: `рука Романа, блоки ${b}–${b + 2}`, kto: 'roman', bloki: [b, b + 2], n: N.roman, po: 'blok' })), ...[1, 2, 3, 4, 5].flatMap(q => ['novichki', 'roman'].map(kto => ({ im: `страж ${q}, ${kto === 'roman' ? 'рука Романа' : 'новички'}`, kto, bloki: [1, 1], strazh: q, n: N.strazh, po: 'boj' })))];
const rabota = d => new Promise((ok, net) => { const W = new Worker(new URL('seriya.mjs', import.meta.url), { workerData: { seriya: 1, popytok: 3, ...d } }); W.on('message', ok); W.on('error', net); });
export const progon = async (kor, C, n, sdvig = 0, eshche = {}) => (await Promise.all([0, 1, 2, 3].map(w => rabota({ bloki: C.bloki, strazh: C.strazh, kto: C.kto, papka: kor, sdvig, ...eshche, s: Array.from({ length: n }, (_, i) => i).filter(i => i % 4 === w) })))).flat().sort((a, b) => a.s - b.s);
const svod = (o, C) => { const m = {}; for (const r of o) if (!r.pop) { const k = C.po === 'boj' ? r.kl : 'блок ' + r.kl.split('.')[0]; (m[k] ||= [0, 0])[0] += r.itog === 1; m[k][1]++; } return m; }, slozhit = (a, b) => Object.fromEntries(Object.keys(a).map(k => [k, [0, 1].map(i => a[k][i] + (b[k] ? b[k][i] : 0))]));
// z разницы двух долей; +0,5 — чтобы 100 % против 100 % не делили на ноль.
const raznica = ([a, n], [b, m]) => { const p = (a + 0.5) / (n + 1), q = (b + 0.5) / (m + 1); return { d: 100 * (b / m - a / n), z: (q - p) / Math.sqrt(p * (1 - p) / n + q * (1 - q) / m) }; };
export async function sravnit(A, B, chasti = CHASTI, eB = {}, pech = console.log) { const vyshlo = [];
  for (const C of chasti) { const [k1, k2] = [await progon(A, C, N.korotko), await progon(B, C, N.korotko, 0, eB)]; if (JSON.stringify(k1) === JSON.stringify(k2)) { pech(`  ${C.im}: партии те же, замер не нужен`); continue; }
    let a = svod(await progon(A, C, C.n), C), b = svod(await progon(B, C, C.n, 0, eB), C); const podozr = Object.keys(b).filter(k => a[k] && Math.abs(raznica(a[k], b[k]).z) >= Z1);
    if (podozr.length) { a = slozhit(a, svod(await progon(A, C, C.n, 5e6), C)); b = slozhit(b, svod(await progon(B, C, C.n, 5e6, eB), C)); }
    const str = []; for (const k of Object.keys(b)) { if (!a[k]) { str.push(`${k} новый`); continue; } const { d, z } = raznica(a[k], b[k]), vazhno = podozr.includes(k) && Math.abs(z) >= Z2 && Math.abs(d) >= ZAMETNO; str.push(`${k} ${(100 * a[k][0] / a[k][1]).toFixed(0)}→${(100 * b[k][0] / b[k][1]).toFixed(0)}`); if (vazhno) vyshlo.push({ boj: k, kto: C.im, kuda: d < 0 ? 'труднее' : 'легче', d }); }
    pech(`  ${C.im}, первая попытка, % побед: ${str.join(', ')}`); }
  return vyshlo; }
// Правка нарочно меняет сложность — строка в коммите «Сложность: 1.5 легче — новичку не хватало времени». Без причины не считается.
export const skazano = (tekst, q) => tekst.split('\n').some(l => { const m = /^\s*Сложность:\s*(.+?)\s+(труднее|легче)\s*[—–-]\s*(\S.{9,})$/.exec(l); return m && m[2] === q.kuda && m[1].split(/\s*,\s*/).includes(q.boj); });
// Роман 23.12: «он не подстраивается под меня я просто победить не могу». Бой 8.1 рукой Романа, один и тот же: после трёх поражений побед обязано стать больше.
export async function porazheniya(kor, e = {}) { const C = { kto: 'roman', bloki: [8, 8] }, d = async p => { const o = await progon(kor, C, 160, 0, { odin: 1, proigr: p, ...e }); return [o.filter(r => r.itog === 1).length, o.length]; }, a = await d(0), b = await d(3); return { a, b, ...raznica(a, b) }; }

// Стоит ли в версии галочка «Правила 17 декабря»; p — папка svobodno.
export const pravila17 = p => { const o = JSON.parse(readFileSync(p + '/neon.json', 'utf8')).opyty.find(o => o.k === 'sv_pravila17'); return !!o && !o.vykl; };
const poPryamoj = process.argv[1] === fileURLToPath(import.meta.url), koren = papka.replace(/design\/.*$/, ''), NYNE = koren + PUT;
if (poPryamoj && process.argv[2] === '--samoproverka') { let plokho = 0; const ok = (da, t) => { console.log(`  ${da ? 'ок' : 'ПРОВАЛ'} test_L172: ${t}`); if (!da) plokho++; }, nov = [{ ...CHASTI[0], n: 60 }], tiho = () => {};
  const blok2 = [{ ...CHASTI[0], bloki: [1, 2], n: 60 }], S17 = pravila17(NYNE), CH = { dirizher: { chasy_vkl: 1 } }, lom = await sravnit(NYNE, NYNE, blok2, { dirizher: { chasy_vkl: +S17 } }, tiho), t1 = lom.find(q => q.boj === '2.1'), kuda = S17 ? 'легче' : 'труднее'; // ломаем «Часы» соперника: при правилах 17 декабря они выключены — включаем, без этих правил — выключаем; новичок берёт 2.1 заметно чаще с ними. На полях 17 декабря 2.1 и без «Часов» нетруден, там сдвиг виден на других боях: ждём не меньше трёх, и все в одну сторону
  ok(S17 ? lom.length >= 3 && lom.every(q => q.kuda === kuda) : t1 && t1.kuda === kuda, `соперник ${S17 ? 'с «Часами»' : 'без «Часов», как до 22.12'} — заказано: красное, ${S17 ? 'не меньше трёх боёв, все' : 'бой 2.1'} ${kuda}; вышло: ${lom.map(q => `${q.boj} ${q.kuda} на ${Math.abs(q.d).toFixed(0)}`).join(', ') || 'ничего'}`);
  const obr = raznica([22, 80], [54, 80]), malo = raznica([40, 80], [44, 80]); ok(obr.z >= Z2 && obr.d > 0 && Math.abs(malo.z) < Z1, `счёт: 22 из 80 → 54 из 80 — легче, 40 → 44 — шум; вышло z ${obr.z.toFixed(1)} и ${malo.z.toFixed(1)}`);
  const te = await sravnit(NYNE, NYNE, blok2, {}, tiho); ok(!te.length, `одинаковые версии — заказано: зелёное; вышло: ${te.length} боёв`);
  const q = { boj: '1.5', kuda: 'легче' }; ok(skazano('правка\nСложность: 1.5 легче — новичку не хватало времени', q) && !skazano('Сложность: 1.5 труднее — новичку не хватало времени', q) && !skazano('Сложность: 1.5 легче — да', q) && !skazano('Сложность: 2.5 легче — новичку не хватало времени', q), 'строка «Сложность:» снимает красное только со своего боя, в свою сторону и с причиной');
  // Поражения облегчают бой только с «Часами»: 17 декабря этого не было (74 → 75 из 160). При правилах 17 декабря сторожим сам механизм с включёнными «Часами», а нынешнее число печатаем.
  if (S17) { const n = await porazheniya(NYNE); console.log(`  к сведению: по правилам 17 декабря три поражения подряд бой 8.1 не облегчают: ${n.a.join(' из ')} → ${n.b.join(' из ')}`); }
  const p = await porazheniya(NYNE, S17 ? CH : {}); ok(p.z >= Z2 && p.d >= ZAMETNO, `три поражения подряд, бой 8.1 рукой Романа${S17 ? ', «Часы» включены' : ''} — заказано: побед больше хотя бы на ${ZAMETNO} пунктов; вышло: ${p.a.join(' из ')} → ${p.b.join(' из ')}`); ok(!(raznica(p.a, p.a).z >= Z2), 'самопроверка: поражения не считаются, побед столько же — красное');
  process.exit(plokho ? 1 : 0); }
if (poPryamoj && process.argv[2] !== '--samoproverka') { const s = process.argv[2] || 'origin/main', chto = process.argv[3] || 'vse', tekst = process.argv[4] ? readFileSync(process.argv[4], 'utf8') : '', chasti = CHASTI.filter(C => chto === 'vse' || chto === (C.strazh ? 'strazhi' : C.kto)), vr = mkdtempSync(tmpdir() + '/storozh_'); let kod = 0;
  try { const s17 = pravila17(NYNE); let etalon = `${vr}/${PUT}`, imya = s; execFileSync('tar', ['x', '-C', vr, '--exclude=*.png', '--exclude=*.mp3', '--exclude=*.ogg', '--exclude=*.woff2'], { input: execFileSync('git', ['-C', koren, 'archive', s, PUT], { maxBuffer: 1e9 }) });
    if (!chasti.length) throw new Error('нет такой части: ' + chto); if (s17 && !pravila17(etalon)) { etalon = koren + PUT + '_1712'; imya = 'игрой 17 декабря (svobodno_1712)'; } console.log(`  эталон: ${imya}`);
    const v = await sravnit(etalon, NYNE, chasti), bez = v.filter(q => !skazano(tekst, q)); for (const q of v) console.log(`  ${bez.includes(q) ? 'ПРОВАЛ' : 'сказано'} test_L172: ${q.boj} (${q.kto}) стал ${q.kuda} на ${Math.abs(q.d).toFixed(0)} пунктов`);
    if (bez.length) { kod = 1; console.log(`  Так и задумано? Строка в коммите на каждый бой, с причиной: «Сложность: ${bez[0].boj} ${bez[0].kuda} — почему». Иначе чини.`); } else console.log(`  ок test_L172: сложность ${v.length ? 'изменилась только там, где сказано' : 'боёв заметно не изменилась'}, сравнение с ${imya}`);
  } finally { rmSync(vr, { recursive: true, force: true }); } process.exit(kod); }
