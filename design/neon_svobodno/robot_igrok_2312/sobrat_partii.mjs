// Ветка logi → partii.json для uchit.mjs и proverka.mjs. Для каждой партии похода кладёт рядом ту версию игры, в которую играли (последний коммит main за 15 минут до партии).
// node sobrat_partii.mjs <рабочая папка> [kto.json]. STRAZHI=1 — вместе с боями стражей. Кто есть кто (номера телефонов) лежит в файлах проекта, не здесь. Нужна история main с 14.12: git fetch --filter=blob:none --shallow-since=2026-12-14 origin main; git fetch origin logi.
// Журналы и номера телефонов остаются в рабочей папке, в репозиторий идут только руки без имён (ruki.json).
import { execSync } from 'node:child_process';
import { readFileSync, mkdirSync, existsSync, writeFileSync, copyFileSync } from 'node:fs';
import { chitat } from './zhurnal.mjs';
const R = process.argv[2]; if (!R) { console.error('node sobrat_partii.mjs <рабочая папка>'); process.exit(1); }
const sh = c => execSync(c, { encoding: 'utf8', maxBuffer: 1e9 }), koren = sh('git rev-parse --show-toplevel').trim(), CH = JSON.parse(readFileSync(process.argv[3] || '/mnt/project-files/neon/robot_igrok/kto.json')), NE_BRAT = CH.ne_novichki; // опытные руки и старая игра: не новички
mkdirSync(R + '/logi', { recursive: true }); sh(`git -C ${koren} archive origin/logi | tar x -C ${R}/logi`);
const K = sh(`git -C ${koren} log origin/main --first-parent --format='%ct %h' -- proby/neon/svobodno`).trim().split('\n').map(l => l.split(' ')).map(([t, h]) => ({ t: +t * 1000, h }));
const P = chitat(R + '/logi').filter(j => { const M = j.log.meta; return !M.vdvoem && M.ist === 'pohod' && (!M.ub.boss || process.env.STRAZHI) && !NE_BRAT.includes(j.id) && ((j.proba || M.proba) === 'svobodno' || j.v === 195 && j.t > Date.parse('2026-12-15T12:00Z')); }), ist = {}, bez = [];
for (const j of P) { const k = K.find(k => k.t < j.t - 9e5); if (!k) { bez.push(j.id); continue; } const d = `${R}/kod/${k.h}`; if (!existsSync(d)) { mkdirSync(d + '/design/neon_svobodno/zamer', { recursive: true }); sh(`git -C ${koren} archive ${k.h} proby/neon/svobodno | tar x -C ${d} --exclude='*.png' --exclude='*.mp3' --exclude='*.ogg' --exclude='*.woff2'`); copyFileSync(new URL('../zamer/rob.mjs', import.meta.url), d + '/design/neon_svobodno/zamer/rob.mjs'); }
  const h = ist[j.id] ||= { n: 0, p: null }, w = j.log.itog && j.log.itog.pocherk; Object.assign(j, { papka: d + '/proby/neon/svobodno', kto: CH.roman.includes(j.id) ? 'roman' : 'novichok', ist: { n: h.n, p: h.p } }); h.n++; // память телефона до партии: какая по счёту и какой почерк накоплен
  if (w) { const v = h.p ? Math.max(0.2, 1 / (h.p.n + 1)) : 1; h.p = { n: (h.p ? h.p.n : 0) + 1, ...Object.fromEntries(['temp', 'ruki', 'zashchita', 'pereliv', 'udar', 'raschet', 'zevki'].map(k => [k, h.p ? h.p[k] + v * (w[k] - h.p[k]) : w[k]])) }; } }
writeFileSync(R + '/partii.json', JSON.stringify(P.filter(j => j.papka))); console.log(`паспорт: партий ${P.length - bez.length}, людей ${new Set(P.map(j => j.id)).size}, версий игры ${new Set(P.map(j => j.papka)).size}, без версии ${bez.length}`);
