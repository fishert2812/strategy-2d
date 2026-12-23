// Отдача жеста на доме (dom_otklik.js): числа честные и спокойные. Каждая проверка краснеет на своей поломке.
import fs from 'node:fs'; import { sozdat } from './dom_otklik.js';
const C0 = JSON.parse(fs.readFileSync(new URL('./dom_otklik.json', import.meta.url))), H = 1 / 60;
const zhest = (C, L, popal = true) => { const o = sozdat(C); o.vzyal(200, 600, 40); o.tyanet(200, 600 - L); const tyn = structuredClone(o.kadr(H)); o.otpustil(popal); const let_ = []; const n = popal ? Math.round(C.polet.s / H) : 60; for (let i = 0; i < n; i++) let_.push(structuredClone(o.kadr(H))); const ud = []; if (popal) { o.doshla(Math.PI / 2); for (let i = 0; i < 90; i++) ud.push(structuredClone(o.kadr(H))); } return { tyn, let_, ud }; };
const PROV = {
  'дальше тянешь — сильнее вытянута клетка': [C => { const a = zhest(C, 40).tyn.moya.vyt, b = zhest(C, 160).tyn.moya.vyt; return a > 0.02 && b > a * 1.5; }, C => { C.tyaga.vyt = 0; }],
  'клетка идёт за пальцем вверх, но не дальше трети радиуса': [C => { const d = zhest(C, 400).tyn.moya.dy; return d < -2 && d > -40 / 3; }, C => { C.tyaga.sdvig = 0.9; }],
  'отпустил — отдача назад видна уже в первом кадре': [C => zhest(C, 160).let_[0].moya.dy > 4, C => { C.otdacha.sila = [0, 0]; }],
  'слабый бросок отдаёт слабее сильного': [C => { const p = L => Math.max(...zhest(C, L).let_.map(v => v.moya.dy)); return p(160) > p(30) * 1.3; }, C => { C.otdacha.sila = [0.42, 0.42]; C.otdacha.vmyat = [0.3, 0.3]; }],
  'искра долетает ровно к концу полёта и разгоняется': [C => { const l = zhest(C, 120).let_, s = l[l.length >> 1].iskra.k; return l.at(-1).iskra.k > 0.98 && s < 0.45; }, C => { C.polet.stepen = 1; }],
  'вспышка красной — в кадре удара, за 0,09 с вдвое слабее': [C => { const u = zhest(C, 120).ud, n = Math.round(C.udar.s / H); return u[0].chuzhaya.vspyshka === 1 && u[n].chuzhaya.vspyshka < 0.5; }, C => { C.udar.vspyshka_s = 1; }],
  'красную отбрасывает по ходу искры': [C => Math.min(...zhest(C, 120).ud.slice(0, 6).map(v => v.chuzhaya.dy)) < -4, C => { C.udar.otbros = 0; C.udar.vmyat = 0; }],
  'мимо — входа нет, всё возвращается в ноль': [C => { const l = zhest(C, 120, false).let_, k = l.at(-1); return l.every(v => v.iskra.k === 0 && v.chuzhaya.vspyshka === 0) && k.nit.k === 0 && k.moya.svet === 0 && k.faza === 'pokoj'; }, C => { C.nit.nazad_s = 3; }],
  'после удара дом успокаивается за полторы секунды': [C => { const k = zhest(C, 160).ud.at(-1); return k.faza === 'pokoj' && !k.moya.dy && !k.chuzhaya.dy; }, C => { C.telo.mesto = [900, 1]; }],
};
let plokho = 0; for (const [im, [f, lom]] of Object.entries(PROV)) { if (!f(structuredClone(C0))) { plokho++; console.log('  ПЛОХО —', im); } const C = structuredClone(C0); lom(C); if (f(C)) { plokho++; console.log('  ПЛОХО — самопроверка не покраснела:', im); } }
const z = zhest(C0, 160); console.log(`ПАСПОРТ: проверок ${Object.keys(PROV).length} и столько же поломок; отдача ${Math.max(...z.let_.map(v => v.moya.dy)).toFixed(1)} точек, красная отлетает на ${(-Math.min(...z.ud.map(v => v.chuzhaya.dy))).toFixed(1)}`);
console.log('svob_dom_otklik:', plokho ? 'ПЛОХО' : 'ок'); process.exit(plokho ? 1 : 0);
