// Бой похода «было — стало»: те же руки новичков, те же семена, две и больше папок игры.
// node bylo_stalo.mjs <бои: 6.1,6.2,S3> <папка svobodno>[,<папка>…] [партий на бой, 60]
// Память телефона (мера игрока) робот нажил на блоках 1–3: с новым телефоном соперник слабее настоящего.
// Печатает: победы, медиану секунд, смены лидера, долю побед с перевесом сил меньше 60 % за всё время, и в какой доле боёв сработал закон.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { igra } from '../robot_igrok_2312/igra.mjs';
import { partiya } from '../robot_igrok_2312/robot.mjs';
import { ruki } from '../robot_igrok_2312/seriya.mjs';
const KTO = process.env.KTO || 'novichki'; const PAMYAT = `/tmp/bylo_stalo_${KTO}.json`, ZAKON = ['kleshchi', 'obmen', 'strazh_obmen', 'ryad', 'skachok', 'dar'], RUK = 40;
async function telefon(n) { const G = await igra(), R = ruki(KTO); let tel = G.telefon(), b = { blok: 1, uroven: 0, proigr: 0, vBloke: 0, boss: 0, faza: 0 }, k = 0; tel.pristrel = n % 2;
  while (!b.boss && b.blok <= 3) { const q = G.sobrat(b, tel), r = partiya(G, q, R[n % R.length], n * 1009 + b.blok * 131 + b.uroven * 17 + k * 7919); tel = G.posle(tel, q); k++; const dal = r.itog === 1 || k >= 3; b = G.BL.posle(b, dal).sost; if (dal) k = 0; } return tel; }
async function boj(papka, kl, n, tel) { const G = await igra(papka), R = ruki(KTO), strazh = kl[0] === 'S' ? +kl[1] : 0, [bl, u] = strazh ? [3 * strazh + 1, 1] : kl.split('.').map(Number), b = { blok: bl, uroven: u - 1, proigr: 0, vBloke: 0, boss: strazh, faza: +(kl[2] === 'b') };
  const q = G.sobrat(b, structuredClone(tel)), z = {}; let lid = 0, smen = 0, maxd = 0; const G2 = { ...G, shag(q, dt) { G.shag(q, dt); for (const e of q.S.sob) if (ZAKON.includes(e.tip)) z[e.tip] = (z[e.tip] || 0) + 1; const s = [0, 0, 0]; for (const d of q.S.doma) s[d.vlad] += Math.max(0, d.n); for (const w of q.S.voiny) s[w.vlad]++; const dol = s[1] / (s[1] + s[2] || 1), l = dol > 0.53 ? 1 : dol < 0.47 ? 2 : lid; if (lid && l !== lid) smen++; lid = l; maxd = Math.max(maxd, 1 - dol); } };
  const r = partiya(G2, q, R[n % R.length], n * 1009 + bl * 131 + u * 17); return { papka, kl, itog: r.itog, t: r.t, smen, maxd, z }; }
if (!isMainThread) { const { rab, tely } = workerData, o = []; for (const r of rab) o.push(r.tel ? [r.n, await telefon(r.n)] : await boj(r.papka, r.kl, r.n, tely[r.n % RUK])); parentPort.postMessage(o); }
else { const [, , boi, papki, N = 60] = process.argv, P = papki.split(','), rasklad = async (rab, tely) => (await Promise.all([0, 1, 2, 3].map(w => new Promise((ok, net) => { const W = new Worker(new URL(import.meta.url), { workerData: { rab: rab.filter((_, i) => i % 4 === w), tely } }); W.on('message', ok); W.on('error', net); })))).flat();
  if (!existsSync(PAMYAT)) writeFileSync(PAMYAT, JSON.stringify(Object.fromEntries(await rasklad(Array.from({ length: RUK }, (_, n) => ({ tel: 1, n })), {}))));
  const tely = JSON.parse(readFileSync(PAMYAT)), rab = []; for (const kl of boi.split(',')) for (const papka of P) for (let n = 0; n < +N; n++) rab.push({ kl, papka, n });
  const o = await rasklad(rab, tely), med = a => a.sort((x, y) => x - y)[a.length >> 1];
  console.log('бой   папка            победы   секунд  смен лидера  из отставания  закон сработал (доля боёв)');
  for (const kl of boi.split(',')) for (const papka of P) { const q = o.filter(r => r.kl === kl && r.papka === papka), w = q.filter(r => r.itog === 1); console.log(kl.padEnd(5), papka.split('/').filter(x => x && x !== 'svobodno').pop().padEnd(16), `${Math.round(100 * w.length / q.length)} %`.padEnd(8), med(q.map(r => r.t)).toFixed(0).padEnd(7), (q.reduce((s, r) => s + r.smen, 0) / q.length).toFixed(1).padEnd(12), `${Math.round(100 * w.filter(r => r.maxd > 0.6).length / Math.max(1, w.length))} %`.padEnd(14), ZAKON.map(k => [k, q.filter(r => r.z[k]).length / q.length]).filter(x => x[1]).map(x => `${x[0]} ${Math.round(100 * x[1])} %`).join(', ')); }
}
