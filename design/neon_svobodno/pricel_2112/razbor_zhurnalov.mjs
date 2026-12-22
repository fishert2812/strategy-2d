// Разбор писем: залпы с нескольких планет и куда полетела каждая планета залпа (log.hody → v: планета, куда придёт луч по прогнозу, −1 — мимо).
// Запуск: node design/neon_svobodno/pricel_2112/razbor_zhurnalov.mjs <папка писем>
import { readFileSync, readdirSync } from 'node:fs';
const papka = process.argv[2]; const vsego = { hodov: 0, neskolko: 0, razosh: 0, malo: 0 }, poZakonu = {}, vidy = {}, poBoyam = {}; let pisem = 0, sYadrom = { pervoe: 0, po_puti: 0 };
for (const f of readdirSync(papka).filter(f => /^\d+\.json$/.test(f))) { let d; try { d = JSON.parse(readFileSync(papka + '/' + f, 'utf8')); } catch { continue; }
  if (d.proba !== 'svobodno' || !d.log) continue; pisem++; const H = (d.log.hody || []).filter(h => h[1] === 1), pole = Object.fromEntries(d.log.pole.map(p => [p[0], p])), z = d.zakon || '—';
  for (const [, tip, s] of d.sob || []) { if (tip !== 'ход') continue; const m = s.match(/^([\d+]+)→(своя )?(-?\d+) .* партия ([\d.]+) с/); if (!m) continue; vsego.hodov++;
    const ist = m[1].split('+').map(Number), t = +m[4]; if (ist.length < 2) continue; vsego.neskolko++;
    const hq = ist.filter(i => pole[i] && pole[i][3] === 'hq'); if (hq.length) { if (hq.includes(ist[0])) sYadrom.pervoe++; else sYadrom.po_puti++; }
    const hs = {}; for (const h of H) if (Math.abs(h[0] - t) < 0.15 && ist.includes(h[2])) hs[h[2]] = h; const ids = ist.filter(i => hs[i]); if (ids.length < 2) { vsego.malo++; continue; }
    const pz = poZakonu[z] = poZakonu[z] || { neskolko: 0, razosh: 0 }; pz.neskolko++; const pb = poBoyam[d.ur] = poBoyam[d.ur] || { neskolko: 0, razosh: 0 }; pb.neskolko++;
    const v = ids.map(i => hs[i][3]); if (new Set(v).size === 1) continue; vsego.razosh++; pz.razosh++; pb.razosh++;
    const v0 = hs[ist[0]] ? hs[ist[0]][3] : null; const vid = v0 != null && ist.includes(v0) ? 'A: залп первой сел в свою планету по пути' : v0 >= 0 && ids.slice(1).some(i => hs[i][3] === -1) ? 'B: первая попала, другая мимо' : v0 === -1 ? 'C: первая мимо, другая попала' : 'D: разные цели'; vidy[vid] = (vidy[vid] || 0) + 1; } }
console.log(`Паспорт: заказано — письма в «${papka}». Получено — писем «svobodno» ${pisem}, залпов игрока ${vsego.hodov}.`);
console.log(`С нескольких планет: ${vsego.neskolko}; без записи двух планет: ${vsego.malo}; планеты разошлись по целям: ${vsego.razosh}`);
console.log('По закону боя:'); for (const [z, r] of Object.entries(poZakonu)) console.log(`  ${z.padEnd(9)} залпов с нескольких ${String(r.neskolko).padStart(4)}, разошлись ${String(r.razosh).padStart(3)} = ${Math.round(100 * r.razosh / r.neskolko)} %`);
console.log('Вид расхождения:', JSON.stringify(vidy)); console.log('Ядро в залпе с нескольких:', JSON.stringify(sYadrom));
console.log('Бои, где разошлись чаще всего:', Object.entries(poBoyam).filter(([, r]) => r.razosh).sort((a, b) => b[1].razosh - a[1].razosh).slice(0, 8).map(([u, r]) => `${u} ${r.razosh}/${r.neskolko}`).join(', '));
if (!pisem) process.exit(1);
