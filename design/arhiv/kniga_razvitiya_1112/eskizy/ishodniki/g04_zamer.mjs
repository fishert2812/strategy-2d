// Эскиз инструмента главы 04 (задание Г04.0): замер законов роботами, бот против бота одной силы. Запуск: node g04_zamer.mjs [партий] [период хода, с]. Игру не меняет.
// Замер законов главы 04: бот против бота одной силы, поле случайное зеркальное. Не трогает игру.
import { readFileSync } from 'node:fs';
const N0 = '/home/user/strategy-2d/proby/neon/';
const { novayaPartiya, shag, botHod, sila } = await import(N0 + 'sim.js');
const { vybrat, primenit } = await import(N0 + 'opyty.js');
const { razgon } = await import(N0 + 'zakony.js');
const D0 = JSON.parse(readFileSync(N0 + 'neon.json'));
const N = +(process.argv[2] || 200), PER = +(process.argv[3] || 2.5);
const zakony = ['', 'popkorn', 'kom', 'razgon', 'veter', 'kipyatok', 'syurpriz', 'obmen', 'kom2', 'kipyatok2'];
console.log(`Партий на закон: ${N}; обе стороны — botHod раз в ${PER} с, ошибка 0,15. Столбцы: длина с (медиана), победы низа %, переворот % (вёл по силе на 20-й с и проиграл), смен лидера за партию, партий дольше 120 с %`);
for (const z0 of zakony) {
  const z = z0.replace('2', ''); const P = primenit(D0, vybrat(D0.opyty, {}, z || null)); if (P.rezh) P.rezh.vkl = false; delete P.lestnica; delete P.sop;
  if (z0.endsWith('2')) { if (z === 'kom') Object.assign(P.kom, P.stol ? P.stol.chisla.kom : {}, { tolko: 2 }); else P[z].tolko = 2; }
  const dl = []; let kip = 0, dar = 0, zah = 0, nich = 0, pob = 0, perev = 0, vel = 0, smen = 0, dolgo = 0, obm = 0;
  for (let s = 1; s <= N; s++) {
    const S = novayaPartiya(P, s * 7919 + 13, 2); let t1 = 1.0, t2 = 1.3, lid = 0, lid20 = 0, dt = 1 / 30, tR = 0;
    S.botT = 1e9;
    while (!S.itog && S.t < 240) {
      const u = P.razgon ? razgon(P.razgon, tR) : 1; tR += dt; shag(S, P, dt * u);
      for (const e of S.sob) { if (e.tip === "obmen") obm++; if (e.tip === "kipit") kip++; if (e.tip === "dar") dar++; if (e.tip === "zahvat") zah++; } S.sob.length = 0;
      t1 -= dt * u; t2 -= dt * u;
      if (t1 <= 0) { t1 = PER * (0.8 + S.r() * 0.4); botHod(S, P, 1, 0.15); }
      if (t2 <= 0) { t2 = PER * (0.8 + S.r() * 0.4); botHod(S, P, 2, 0.15); }
      const a = sila(S, 1), b = sila(S, 2), l = a > b * 1.15 ? 1 : b > a * 1.15 ? 2 : lid; if (l && lid && l !== lid) smen++; lid = l;
      if (!lid20 && S.t >= 20) lid20 = lid || -1;
    }
    dl.push(S.t); if (S.itog === 1) pob++; if (S.t > 120) dolgo++; if (!S.itog) nich++;
    if (lid20 > 0 && S.itog && S.itog !== lid20) perev++; if (lid20 > 0 && S.itog) vel++;
  }
  dl.sort((a, b) => a - b);
  console.log(`${(z0 || 'без закона').padEnd(10)} длина ${dl[N >> 1].toFixed(0).padStart(3)} с · низ ${(pob / N * 100).toFixed(0).padStart(3)} % · переворот ${(perev / (vel || 1) * 100).toFixed(0).padStart(3)} % · смен ${(smen / N).toFixed(1)} · >120 с ${(dolgo / N * 100).toFixed(0)} % · без конца ${(nich/N*100).toFixed(0)} % · захв/мин ${(zah/dl.reduce((a,b)=>a+b,0)*60).toFixed(1)} · кипит ${(kip/N).toFixed(1)} · дар ${(dar/N).toFixed(2)} · обмен ${(obm/N).toFixed(2)}`);
}
