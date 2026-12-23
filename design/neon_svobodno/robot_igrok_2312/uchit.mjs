// Журналы → ruki.json (руки людей без имён и номеров телефонов). node uchit.mjs <partii.json> [кому.json]
// partii.json — партии похода из ветки logi, у каждой kod — папка svobodno той версии, в которую играли (собирает sobrat_partii.mjs).
import { readFileSync, writeFileSync } from 'node:fs';
import * as O from './obuchit.mjs';
const [vhod, vyhod = new URL('ruki.json', import.meta.url)] = process.argv.slice(2), pr = await O.primery(JSON.parse(readFileSync(vhod)), j => j.papka);
const okr = R => ({ vyb: R.vyb.map(x => +x.toFixed(3)), dob: R.dob.map(x => +x.toFixed(3)), temp: Object.fromEntries(Object.entries(R.temp).map(([k, v]) => [k, +v.toFixed(3)])), perv: +R.perv.toFixed(1), sigma: R.sigma, derzhit: R.derzhit });
const nov = pr.filter(p => p.j.kto === 'novichok'), G = O.gruppa(nov), ids = [...new Set(nov.map(p => p.id))], poChel = f => { const t = f, g = [O.chelovek(t, G), O.sigmaPoMimo(...O.mimoLoga(t))]; return { ...okr(O.ruka(...g)), partij: t.length, zhestov: t.reduce((s, p) => s + p.zhestov, 0) }; };
const rom = pr.filter(p => p.j.kto === 'roman'), RG = rom.length && O.gruppa(rom);
writeFileSync(vyhod, JSON.stringify({ _: 'Руки людей из журналов (uchit.mjs). vyb — веса выбора по порядку zhurnal.mjs → PRIZNAKI, dob — добор планет (obuchit.mjs → DOBOR), temp — ln паузы = a + b·ln(своих планет) ± s, sigma — промах пальца в клетках, derzhit — держит, с. novichki — 10 живых новичков, obshaya — средняя их рука.', obshaya: okr(O.ruka(G)), novichki: ids.map(id => poChel(nov.filter(p => p.id === id))), roman: RG ? { ...okr(O.ruka(RG, O.sigmaPoMimo(...O.mimoLoga(rom)))), partij: rom.length } : null }, null, 0).replace(/("obshaya"|"novichki"|"roman"|\{"vyb")/g, '\n$1') + '\n');
{ const z = JSON.parse(readFileSync(vyhod)), bit = r => r && [...r.vyb, ...r.dob, ...Object.values(r.temp), r.perv, r.sigma].some(x => !Number.isFinite(x)); if ([z.obshaya, ...z.novichki, z.roman].some(bit)) throw new Error('в руке не число: робот стал бы играть наугад'); }
console.log(`паспорт: новичков ${ids.length}, их партий ${nov.length}, решений ${nov.reduce((s, p) => s + p.vyb.length, 0)}; Роман: партий ${rom.length}, решений ${rom.reduce((s, p) => s + p.vyb.length, 0)}`);
