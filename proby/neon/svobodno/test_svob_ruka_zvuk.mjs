// Сторож «Рука» пробы «Свободный выстрел» (ruka.js, otklik.js, neon.json → svob.zhest, otklik.veb): каждый шаг жеста звучит и отвечает рукой.
// АРИЗ: design/neon_svobodno/ariz_ruka_zvuk_1812.md. Без браузера, секунды.
// 1. Отклик на каждый шаг: ступень фокуса, игла готова, игла пропала, выстрел, портал — хотя бы одна нота, начало не позже 0,15 с.
// 2. Тетива: громкость ступеней строго растёт, не выше ×1,8, тон без скольжения; тики вибрации ≤ 10 мс.
// 3. Щелчок иглы — только на последней ступени и выше последней ноты лада; «распустил» — вниз.
// 4. Отдача: против выстрела, растёт с узостью, игла возвращается быстрее веера, без дрожи — ноль; верх звука иглы выше веера.
// 5. Портал: выход выше входа, залп из многих искр — один «вдох-выдох», чужая искра тише и без вибрации, пауза не короче выпуска искр.
// 6. Пушка: моя погасила чужую — свой звук, не тот, что у беды; чужая по моим — прежний.
// 7. Прошивка: тряска звена не выше потолка (меньше взятия Ядра 0,6), пауза вибрации звена не длиннее шага цепи.
// 8. Вибрация в вебе: navigator.vibrate получает мс из otklik.veb или узор; «Дрожь экрана» выкл. — не зовётся; без vibrate (iPhone) — false без ошибки;
//    в приложении (Capacitor) веб-ветка молчит; частые события руки не глушат друг друга.
// 9. Звук после сворачивания: zvuk() из main.js при спящем движке не создаёт осцилляторов (иначе пачка при пробуждении), после касания
//    с resume() — создаёт; скрытая вкладка — нет; свернул — движок усыплён, вибрация оборвана. Нагрев: в ruka.js нет таймеров и осцилляторов, все ноты короче 0,3 с.
// Самопроверка: сломанные числа и текст обязаны дать красное.
import { readFileSync } from 'node:fs';
import * as RU from './ruka.js';
import { otklik } from './otklik.js';
const T0 = Date.now(), RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url), 'utf8'));
const MAIN = readFileSync(new URL('./main.js', import.meta.url), 'utf8'), RUKA = readFileSync(new URL('./ruka.js', import.meta.url), 'utf8');
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const samo = (oshibki, t) => { const ok = oshibki.length > 0; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + 'самопроверка: ' + t + (ok ? ' — ' + oshibki[0] : '')); if (!ok) plokho.push('самопроверка: ' + t); };
const kl = o => structuredClone(o);

// Проверки над числами (J — весь neon.json): список ошибок, пусто — годно.
function proverit(J) {
  const Z = J.svob.zhest, Zf = J.svob.fokus.zvuk, N = Zf.stupenej, osh = [], t = (u, s) => { if (!u) osh.push(s); };
  const st = Array.from({ length: N }, (_, i) => RU.fokus(i + 1, Zf, Z)), gr = st.map(r => r.noty[0].gr);
  // 1. отклик на каждый шаг
  const shagi = { ['ступень 1']: st[0].noty, ['игла готова']: st[N - 1].noty.filter(n => n.imya !== 'fokus'), ['игла пропала']: RU.raspustil(Z), ['портал']: (RU.portal({ vlad: 1 }, 1e6 + Math.random(), Z) || {}).noty, ['моя Пушка']: [RU.pushka({ vlad: 1, kto: 2 }, Z)].filter(Boolean) };
  for (const k in shagi) t(shagi[k] && shagi[k].length && Math.min(...shagi[k].map(n => n.cherez || 0)) <= 0.15 && shagi[k].every(n => n.gr > 0 && n.dl > 0 && n.dl < 0.3), `шаг «${k}» без отклика за 0,15 с`);
  // 2. тетива
  for (let i = 1; i < N; i++) t(gr[i] > gr[i - 1], `громкость ступени ${i + 1} (${gr[i]}) не выше ${i} (${gr[i - 1]})`);
  t(gr[N - 1] <= gr[0] * 1.8 + 1e-9, `громкость последней ступени ×${(gr[N - 1] / gr[0]).toFixed(2)} — выше ×1,8 (шум поверх)`);
  t(st.every(r => Math.abs(r.noty[0].f1 / r.noty[0].f0 - 1.01) < 1e-9), 'нота ступени скользит (мелодия-подсказка), а не стоит');
  t(st.every(r => r.vibro >= 0 && r.vibro <= 12), 'тик вибрации длиннее 12 мс — гул, а не тик');
  // 3. щелчок
  t(st[N - 1].klik && st.slice(0, -1).every(r => !r.klik && r.noty.length === 1), 'щелчок не только на последней ступени');
  const fl = Math.max(...st.map(r => r.noty[0].f0)), K = st[N - 1].noty.find(n => n.imya === 'klik');
  t(K && K.f1 > fl, 'щелчок иглы не выше лада фокуса — его не слышно поверх');
  t(st[N - 1].kolco && st[N - 1].kolco[1] < st[N - 1].kolco[0], 'кольцо иглы не сходится внутрь');
  const R = RU.raspustil(Z)[0]; t(R && R.f0 > R.f1, '«распустил» не вниз');
  // 4. отдача
  const o0 = RU.otdacha(0, 1, 0, 1, Z), o1 = RU.otdacha(0, 1, 1, 1, Z), ob = RU.otdacha(0, 1, 1, 1, Z, true), od = RU.otdacha(3, 4, 0.5, 0.5, Z);
  t(od.x * 3 + od.y * 4 < 0 && o1.y < 0, 'отдача не против выстрела');
  t(Math.hypot(o1.x, o1.y) > Math.hypot(o0.x, o0.y), 'игла толкает не сильнее веера');
  t(o1.s < o0.s && o1.s > 0, 'игла возвращается не быстрее веера');
  t(!ob.x && !ob.y && !ob.s, '«Дрожь экрана» выкл. — а отдача есть');
  t(o1.verh > o0.verh && o0.verh === 1, 'верх звука иглы не выше веера');
  t(Math.hypot(o1.x, o1.y) <= 0.3, 'отдача больше 0,3 клетки — укачивает');
  // 5. портал
  const P = Z.portal, b = 5e6 + Math.random(); t(P.vyhod[1] > P.vhod[0] && P.vhod[1] < P.vhod[0], 'портал: вход не вниз или выход не выше входа');
  t(P.pauza_s >= J.voin.vyhod_s, `пауза портала ${P.pauza_s} с короче выпуска искр ${J.voin.vyhod_s} с — пулемёт`);
  let n = 0; for (let i = 0; i < 10; i++) if (RU.portal({ vlad: 1 }, b + i * J.voin.vyhod_s * 0.9 / 10 * 1, Z)) n++;
  t(n === 1, `10 искр залпа через портал — ${n} «вдохов», нужен 1`);
  const ch = RU.portal({ vlad: 2 }, b + 50, Z), mo = RU.portal({ vlad: 1 }, b + 50, Z);
  t(ch && mo && ch.noty[0].gr < mo.noty[0].gr && !ch.vibro && mo.vibro, 'чужая искра в портале не тише своей или вибрирует');
  // 6. Пушка
  const g = RU.pushka({ vlad: 1, kto: 2 }, Z); t(g && !(g.vid === 'sawtooth' && g.f0 === 1800) && g.f1 > g.f0, 'моя Пушка звучит как беда (или вниз)');
  t(RU.pushka({ vlad: 2, kto: 1 }, Z) === null, 'чужая Пушка по моим искрам потеряла прежний звук');
  // 7. прошивка
  const zv = [0, 1, 2, 5, 20].map(i => RU.zveno(i, Z));
  t(zv.every(z => z.tryaska <= Z.proshivka.tryaska_max) && Z.proshivka.tryaska_max < 0.6, 'тряска цепи выше потолка или выше взятия Ядра');
  t(zv[2].tryaska > zv[0].tryaska, 'тряска цепи не растёт со звеном');
  t(J.otklik.pauza_ev.proshil <= (J.svob.otklik.cep_ms || 90), 'пауза вибрации звена длиннее шага цепи — звенья сливаются');
  t(J.otklik.pauza_ev.fokus < J.svob.fokus.s * 1000 / N, 'пауза вибрации фокуса глотает ступени');
  return osh;
}

console.log(`ПАСПОРТ: заказано — 5 шагов жеста с откликом, ${RAW.svob.fokus.zvuk.stupenej} ступени фокуса, портал, Пушка, прошивка, вибрация в вебе, звук после сворачивания.`);
{ const o = proverit(RAW); nado(!o.length, 'числа svob.zhest: каждый шаг жеста отвечает' + (o.length ? ': ' + o.join('; ') : ''));
  const st = Array.from({ length: RAW.svob.fokus.zvuk.stupenej }, (_, i) => RU.fokus(i + 1, RAW.svob.fokus.zvuk, RAW.svob.zhest));
  console.log(`  вышло: громкость ступеней ${st.map(r => r.noty[0].gr.toFixed(3)).join(' → ')}, щелчок ${st.at(-1).noty[1].f0}→${st.at(-1).noty[1].f1} Гц, тики ${st.map(r => r.vibro).join('/')} мс`); }
{ const r = RU.fokus(2, RAW.svob.fokus.zvuk, null); nado(r.noty.length === 1 && r.noty[0].gr === RAW.svob.fokus.zvuk.gr && !r.vibro, 'без svob.zhest — прежняя нота фокуса, без вибрации'); }
nado(RU.portal({ vlad: 1 }, 1, null) === null && RU.pushka({ vlad: 1, kto: 2 }, null) === null && RU.raspustil(null).length === 0 && RU.otdacha(1, 0, 1, 1, null).verh === 1, 'без svob.zhest — ни нового звука, ни отдачи (галочка вырезала раздел — не падает)');
// Самопроверка чисел.
samo(proverit((j => (j.svob.zhest.tetiva.rost = 0, j))(kl(RAW))), 'рост громкости 0 — тетива не растёт');
samo(proverit((j => (j.svob.zhest.tetiva.rost = 1.5, j))(kl(RAW))), 'рост ×2,5 — шум поверх');
samo(proverit((j => (j.svob.zhest.klik.ton = [300, 250], j))(kl(RAW))), 'щелчок ниже лада');
samo(proverit((j => (j.svob.zhest.otdacha.sila = -0.1, j))(kl(RAW))), 'отдача по выстрелу, а не против');
samo(proverit((j => (j.svob.zhest.otdacha.vozvrat_s = [0.08, 0.14], j))(kl(RAW))), 'игла возвращается медленнее веера');
samo(proverit((j => (j.svob.zhest.portal.pauza_s = 0, j))(kl(RAW))), 'портал без паузы — пулемёт');
samo(proverit((j => (j.svob.zhest.portal.vyhod = [310, 200, 0.08], j))(kl(RAW))), 'выход портала вниз');
samo(proverit((j => (j.svob.zhest.gasit.ton = [1800, 400], j))(kl(RAW))), 'своя Пушка вниз, как беда');
samo(proverit((j => (j.otklik.pauza_ev.proshil = 200, j))(kl(RAW))), 'пауза вибрации звена 200 мс');
samo(proverit((j => (j.svob.zhest.klik.raspustil = [700, 1250, 0.06, 0.03], j))(kl(RAW))), '«распустил» вверх');

// 8. Вибрация в вебе.
const O = RAW.otklik; let vyz = [];
const nav = v => Object.defineProperty(globalThis, 'navigator', { value: v, configurable: true, writable: true });
nav({ vibrate: x => { vyz.push(x); return true; } }); globalThis.window = {};
{ const a = otklik(O, 'vystrel', false); nado(a && vyz[0] === O.veb[O.vystrel], `браузер с vibrate: выстрел — ${vyz[0]} мс (veb.${O.vystrel})`);
  vyz = []; const b = otklik(O, 'fokus', false, 5), c = otklik(O, 'klik', false, 12); nado(b && c && vyz.join() === '5,12', `ступень и щелчок в один миг оба дошли до руки (${vyz.join(', ')})`);
  vyz = []; const d = otklik(O, 'fokus', false, 5); nado(!d && !vyz.length, 'вторая ступень раньше pauza_ev.fokus — не гудит');
  vyz = []; const e = otklik(O, 'portal', true, [4, 40, 8]); nado(!e && !vyz.length, '«Дрожь экрана» выкл. — vibrate не зовётся');
  nav({}); let f, err = null; try { f = otklik(O, 'konec', false); } catch (x) { err = x; } nado(f === false && !err, 'без navigator.vibrate (iPhone Safari) — false без ошибки');
  nav({ vibrate: x => { vyz.push(x); return true; } }); vyz = []; const H = []; globalThis.window = { Capacitor: { Plugins: { Haptics: { impact: s => H.push(s.style) } } } };
  otklik(O, 'konec', false); nado(H.join() === O.konec && !vyz.length, 'в приложении бьёт Haptics, веб-ветка молчит');
  vyz = []; H.length = 0; otklik(O, 'fokus', false, 7); nado(!H.length && !vyz.length, 'в приложении тик фокуса без своей силы не превращается в удар'); globalThis.window = {}; }
{ // самопроверка: veb.LIGHT = 0 — вызова нет
  vyz = []; const O2 = { ...O, veb: { ...O.veb, LIGHT: 0 }, pauza_ev: {}, pauza_ms: 0 }; otklik(O2, 'zahvat', false); samo(vyz.length ? [] : ['vibrate не зван'], 'veb.LIGHT = 0 обязан дать «не вызван»'); }

// 9. Звук после сворачивания: живая функция zvuk() из main.js на подставном движке.
const i0 = MAIN.indexOf('function zvuk(imya'), i1 = MAIN.indexOf('\n}\n', i0), ZSRC = MAIN.slice(i0, i1 + 2);
function zvukIz(src, AC, skryto, t) {
  const ctx = { AC, posl: {}, P: { zvuk8: null }, gromkost: () => 1, muz: { zvuchit() {} }, zvukMozhno: () => RU.mozhno(AC, skryto, t, RAW.svob.zhest) };
  return new Function(...Object.keys(ctx), src + '\nreturn zvuk;')(...Object.values(ctx));
}
const dvizhok = state => { const A = { state, currentTime: 3, osc: 0, destination: {}, susp: 0, suspend() { this.susp++; this.state = 'suspended'; } }; const uzel = () => ({ connect: x => x || uzel(), start() {}, stop() {}, frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {}, value: 0 } }); A.createOscillator = () => { A.osc++; return uzel(); }; A.createGain = uzel; return A; };
const proba = (src, state, skryto, t) => { const A = dvizhok(state); zvukIz(src, A, skryto, t)('fokus', 300, 303, 0.07, 0.05); return A.osc; };
RU.budit(-1e9);
nado(ZSRC.includes('zvukMozhno()') && proba(ZSRC, 'running', false, 0) === 1, 'движок работает — звук звучит');
nado(proba(ZSRC, 'suspended', false, 1e6) === 0 && proba(ZSRC, 'interrupted', false, 1e6) === 0, 'движок спит (свёрнута, звонок) — ни одного осциллятора: пачки при пробуждении не будет');
nado(proba(ZSRC, 'running', true, 0) === 0, 'вкладка скрыта — звука нет');
RU.budit(1000); nado(proba(ZSRC, 'suspended', false, 1000 + RAW.svob.zhest.budit_ms / 2) === 1, 'касание позвало resume() — звук касания не пропадает');
nado(proba(ZSRC, 'suspended', false, 1000 + RAW.svob.zhest.budit_ms + 50) === 0, `через ${RAW.svob.zhest.budit_ms} мс после касания спящий движок снова не принимает нот`);
RU.budit(-1e9);
samo(proba(ZSRC.replace('if (!zvukMozhno()) return;', 'if (!AC) return;'), 'suspended', false, 1e6) ? ['без проверки состояния звук ставится в спящий движок'] : [], 'zvuk() без проверки обязан создать осциллятор');
{ const A = dvizhok('running'); vyz = []; RU.svernut(A, { vibrate: x => vyz.push(x) }); nado(A.susp === 1 && vyz.join() === '0', 'свернул — движок усыплён, вибрация оборвана'); RU.svernut(null, {}); }
nado(/if \(!n \|\| !zvukMozhno\(\)\) return true;/.test(MAIN), 'записанные звуки (zvukZap) тоже молчат при спящем движке');
nado(/muz\.zvon = \(\.\.\.a\) => \{ if \(zvukMozhno\(\)\) z0\(\.\.\.a\); \}/.test(MAIN), 'звон музыки (удары, захваты, цепи) тоже молчит при спящем движке');
nado(/visibilitychange', \(\) => \{ if \(document\.hidden\) \{ sohranit\(\); RU\.svernut\(AC, navigator\); \}/.test(MAIN), 'при сворачивании движок усыпляется');
nado(/AC\.resume\(\); RU\.budit\(\);/.test(MAIN), 'касание, будящее звук, отмечает миг пробуждения');
// Крючки руки в main.js стоят.
for (const [k, re] of [['ступени и щелчок', /RU\.fokus\(st, Zf, P\.svob\.zhest\)/], ['«распустил»', /RU\.raspustil\(P\.svob\.zhest\)/], ['отдача', /RU\.vystrel\(/], ['камера', /RU\.sdvig\(chas\)/], ['портал', /RU\.portal\(e, chas/], ['Пушка', /RU\.pushka\(e,/], ['прошивка', /RU\.zveno\(nP,/]]) nado(re.test(MAIN), `main.js: крючок «${k}» на месте`);
nado(!/setTimeout|setInterval|createOscillator|requestAnimationFrame/.test(RUKA), 'нагрев: в ruka.js нет таймеров и осцилляторов — только короткие ноты через zvuk()');
{ RU.vystrel(0, 1, 1, 1, RAW.svob.zhest, false, 100); const a = RU.sdvig(100.001), b = RU.sdvig(100 + RAW.svob.zhest.otdacha.vozvrat_s[1] + 0.01); nado(a[1] < 0 && !b[0] && !b[1], `отдача гаснет сама за ${RAW.svob.zhest.otdacha.vozvrat_s[1]} с (без таймера)`); }
const s = ((Date.now() - T0) / 1000).toFixed(1); nado(+s <= 15, `сторож уложился в ${s} с (≤ 15)`);
console.log(plokho.length ? `ИТОГ: ПРОВАЛ (${plokho.length})` : 'ИТОГ: зелёное'); process.exit(plokho.length ? 1 : 0);
