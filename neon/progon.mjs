// Текстовый прогон «Башен»: node proby/neon/progon.mjs [партий]. Игроки разной скорости против бота каждого уровня.
// Меряем «радости»: захваты игрока в минуту, самую долгую паузу без захвата, сколько раз теряли постройку.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, botHod } from './sim.js';
import { vybrat, primenit } from './opyty.js';
const D0 = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), D = primenit(D0, vybrat(D0.opyty, {})); // как у игрока со всеми галочками
const N = +(process.argv[2] || 200); if (process.argv[3] === 'bez') { D.rezh.vkl = false; delete D.kombo; console.log('БЕЗ режиссёра и серий'); }
const igroki = [['быстрый (ход раз в 1,5 с)', 1.5], ['средний (раз в 3 с)', 3], ['медленный (раз в 5 с)', 5]];
const sr = a => a.reduce((s, x) => s + x, 0) / (a.length || 1);
console.log(`Партий на строку: ${N}. Столбцы: побед %, длина партии с, захватов игрока в минуту, самая долгая пауза без захвата с, потерь построек за партию`);
for (const [imya, period] of igroki) {
  console.log('\nИгрок ' + imya);
  for (let ur = 0; ur < D.bot.dumaet_s.length; ur++) {
    let pob = 0, naGrani = 0, komb = 0, cepi = 0; const dl = [], zvm = [], pauzy = [], poteri = [];
    for (let s = 1; s <= N; s++) {
      const S = novayaPartiya(D, s * 7919 + ur, ur); let t = 2, zah = 0, pot = 0, posl = 0, pauza = 0;
      while (!S.itog && S.t < 600) {
        shag(S, D, 1 / 30);
        for (const e of S.sob) if (e.tip === 'zahvat') { if (e.vlad === 1) { zah++; if (e.glub) cepi++; pauza = Math.max(pauza, S.t - posl); posl = S.t; } else if (e.byl === 1) pot++; } else if (e.tip === 'kombo') komb++;
        S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = period; botHod(S, D, 1, 0.15); }
      }
      pauza = Math.max(pauza, S.t - posl);
      if (S.itog === 1) pob++; if (pot >= 2 && S.itog === 1) naGrani++; dl.push(S.t); zvm.push(zah / (S.t / 60)); pauzy.push(pauza); poteri.push(pot);
    }
    console.log(`  соперник ${ur}: побед ${(pob / N * 100).toFixed(0).padStart(3)} %, партия ${sr(dl).toFixed(0).padStart(3)} с, захватов/мин ${sr(zvm).toFixed(1).padStart(4)}, пауза ${sr(pauzy).toFixed(0).padStart(3)} с, потерь ${sr(poteri).toFixed(1)}, серий ${(komb / N).toFixed(1)}, цепных захватов ${(cepi / N).toFixed(1)}, побед с потерями ${(naGrani / N * 100).toFixed(0)} %`);
  }
}
