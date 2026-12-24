// glavnyj_igry.js — хозяин нового главного экрана (вид и касания — ekran_glavnyj.js; описание игры, раздел 04_glavnyj). Что показать, решает по фактам игры, касания превращает в действия.
// Прежнее меню живёт под ним без вида: его кнопки уже умеют начать бой, открыть настройки и «Вдвоём», поэтому второй раз правила входа здесь не пишем.
// o: { K — ekran_glavnyj.json, yaz, hran, menu — #menu, vid() — какое окно открыто, karta() — открыты ли пройденные бои, idet(), otl() — отложенный бой, S(), znak(тип), vzyato(), konec() — поход пройден,
//   sluchajnyj() → Promise<да|нет> — поставить новое случайное поле, slabyj() — запасной бой без сети, projdennye(), KI — ekran_igry.json, nachat(игра, вернуть) → Promise<да|нет>, zvon(нота, сила) }
import { sozdat } from './ekran_glavnyj.js?b=1402091';
import { holst } from './holst_ekranov.js?b=1402091';
import { sozdat as sozdatIgry } from './ekran_igry.js?b=1402091';
// Сколько боёв похода взято по порядку: 15 блоков по 5 боёв, после каждого третьего — страж. b — запись места в походе (blok.js)
export const dalnih = hran => Object.keys((hran('neon_dalshe') || {}).L || {}).length; // взятые дальние поля после похода: номер боя растёт 81, 82, … и переживает перезапуск
export const ogonkiIgr = (poryadok, pobed, zerno) => poryadok.map((_, m) => pobed(poryadok[((m - (zerno | 0) % poryadok.length) % poryadok.length + poryadok.length) % poryadok.length])); // победы игр по местам огоньков: номер игрока сдвигает игры по кругу, при остатке 1 первая игра уходит на второе место
export const vzyatoBoev = (b, konec) => konec ? 80 : (b.blok - 1) * 5 + (b.boss ? b.boss - 1 : b.uroven + Math.floor((b.blok - 1) / 3));
const chit = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } };
export function sozdatGlavnyj(o) {
  let E = null, byl = '', zanyat = false; const telo = document.body.classList;
  const klik = m => { const b = o.menu.querySelector(`:scope > [data-m="${m}"]`) || o.menu.querySelector(`[data-m="${m}"]`); if (b) b.click(); return !!b; };
  // Строка «Вдвоём»: друг в сети; счёт сегодняшнего вечера с последним; есть ли друзья
  function vdvoem() { if (!navigator.onLine) return { net: 1 }; const w = window.__onlajn, d = w ? w.DR.spisok() : [], z = chit('neon_schet') || {}, posl = d.find(q => q.id === z.posl) || d[0]; if (!posl) return {}; const vs = w.DR.vSeti(posl.id) ? posl : d.find(q => w.DR.vSeti(q.id)); if (vs) return { imya: vs.imya };
    const p = (z.p || {})[posl.id]; return p && Array.isArray(p.s) && p.s[0] + p.s[1] && new Date(p.t).toDateString() === new Date().toDateString() ? { schet: p.s } : { druzya: 1 }; }
  function strokaIgr(n) { if (n < 1) return null; const z = Object.keys(chit('neon_rezhimy_boj') || {}).filter(k => !k.includes('#')).pop(); return z ? { zhdet: o.imyaIgry(z) } : { eshche: 3 }; }
  const sluchajnyh = () => Object.keys((chit('neon_dalshe') || {}).L || {}).length;
  let tiho = false;
  // Домой из паузы боя: клетки главного вырастают из двух Ядер уменьшенного поля, а не встают склейкой (общий холст помнит места 0,3 с)
  function izPauzy() { try { const r = window.__pauzaMesto && window.__pauzaMesto(), S = o.S(), /* pauza.js игра грузит со своим ?v: второй раз его не тянем */ X = !E.otkryt() && o.vPx && r && S && holst(); if (!X) return; const { kx, ky } = r;
    const gde = v => { const d = S.doma.find(d => d.tip === 'hq' && d.vlad === v); if (!d) return null; const [x, y] = o.vPx(d.x, d.y), [x1] = o.vPx(d.x + .9, d.y); /* Ядро на поле радиусом около 0,9 клетки */ return { x: r.l + x * kx, y: r.t + y * ky, r: Math.max(8, (x1 - x) * kx) }; }, ya = gde(1), drug = gde(2); if (ya && drug) X.zapomnit(ya, drug, performance.now() / 1000); } catch (e) {} }
  function sostoyanie() { const n = o.vzyato(), m = o.hran('neon_glavnyj') || { n, s: sluchajnyh() }, s = sluchajnyh(); return { vzyato: n, dalnih: dalnih(o.hran), nov: tiho ? 0 : Math.max(0, n - m.n), /* пришёл домой с поражения (bezNagrady): свет прежних побед не приходит как награда, номер боя сразу верный */ volna: s > m.s, zhdet: o.idet() || !!o.otl() || o.slZhdet(), nomer: !o.slZhdet() && o.zhdetNomer ? o.zhdetNomer() : 0, zerno: o.zerno(), vdvoem: vdvoem(), igry: strokaIgr(n), ogonki: !(o.ogonki && o.ogonki()) ? null : ogonkiIgr(o.KI.poryadok, k => ((chit('neon_rezhimy') || {})[k] || {}).pobed | 0, o.zerno()) }; }
  const pole = () => ({ doma: o.S().doma.filter(d => d.tip !== 'hq').map(d => ({ x: d.x, y: d.y, r: d.r, vlad: d.vlad, znak: o.znak(d.tip), chislo: Math.floor(d.n) })) });
  // «Играть»: поле собирается вокруг двух клеток, потом тот же бой открывает прежняя кнопка
  async function igrat() { if (zanyat) return; zanyat = true; try { if (o.finalZhdet && o.finalZhdet()) { let da = false; try { da = await o.final(); } catch (_) {} if (da) { E.zakryt(); zanyat = false; return; } } /* конец похода закрыли посреди сцены: она доигрывается, потом сама ставит бой 81 */ const zhdet = o.idet() || o.otl(); if (!o.slZhdet() && (zhdet || !o.konec())) { /* ждёт случайный бой — «Играть» возвращает в него, поход на своём месте */ E.vhod(pole(), () => { zanyat = false; klik(o.otl() && !o.idet() ? 'otlozh' : 'dalshe'); }); return; }
    const da = await o.sluchajnyj(); if (o.vid() !== 'dom') { zanyat = false; return; } if (!da) { zanyat = false; o.slabyj(); return; } E.vhod(pole(), () => { zanyat = false; o.vBoj(); }); } catch (e) { zanyat = false; throw e; } }
  const DELA = { glav: igrat, projdennye: () => { const r = o.projdennye(); if (r && r.then) r.then(da => { if (da) E.zakryt(); }); }, nastrojki: () => { if (!o.nastrojki) return klik('nastr'); o.nastrojki().then(() => E.zakryt()); }, vdvoem: () => { klik('drug'); if (chuzhoj()) E.zakryt(); }, igry };
  // «Другие игры» (раздел 09): четыре живых окна; окно вырастает в бой, из боя возвращаемся в то же окно
  let I = null; const rekord = k => ((chit('neon_rezhimy') || {})[k] || {}).luchshee;
  const sostIgr = (vernulsya, bylo) => { const zh = chit('neon_rezhimy_boj') || {}; return { vernulsya, igry: Object.fromEntries(o.KI.poryadok.map(k => { const v = rekord(k); return [k, { ...(v == null ? {} : k === 'zagovor' ? { hodov: Math.ceil(v / 2) } : { s: Math.round(v) }), nov: k === vernulsya && v != null && v !== bylo, zhdet: !!zh[k], ...(o.ogonki && o.ogonki() ? { pobed: ((chit('neon_rezhimy') || {})[k] || {}).pobed | 0 } : {}) }]; })) }; };
  function igry() { if (!I) I = sozdatIgry({ K: o.KI, yaz: o.yaz, kasanie: (chto, k) => { o.zvukVkl(); if (chto === 'nazad') { pokazat(true); I.zakryt(); return; } const bylo = rekord(k), vernut = () => { I.vid(sostIgr(k, bylo)); }; I.vhod(k, () => o.nachat(k, vernut).then(da => { if (da) I.zakryt(); else vernut(); })); } }); I.vid(sostIgr()); E.zakryt(); }
  // Прежние окна (настройки, перенос, «Как играть») открываются на весь экран: «‹» слева вверху вместо касания мимо
  function nazad() { const p = o.menu.classList.contains('list') && o.menu.querySelector('.shtorka'); if (!p || p.querySelector('.glvn')) return; const b = document.createElement('button'); b.className = 'glvn'; b.dataset.m = 'dom'; b.textContent = '‹'; b.setAttribute('aria-label', o.yaz === 'en' ? 'Back' : 'Назад'); p.prepend(b); }
  const chuzhoj = () => !!document.querySelector('.dv:not(.gv):not([hidden])'); // открыт экран «Вдвоём» или «С кем играть»: общий холст у него
  function pokazat(zanovo) { if (!zanovo && E && chuzhoj()) { E.zakryt(); return; } const v = o.vid(), nado = v === 'dom' && !o.karta() && !o.menu.classList.contains('drug'); telo.toggle('glv', !!v && !o.karta() && v !== 'itog' && v !== 'pauza'); nazad(); if (!E) return; if (!nado) { if (E.otkryt() && v !== 'igrok' && v !== 'kak' && v !== 'kopiya') E.zakryt(); byl = ''; return; }
    if (window.__rezhim) return; const n = sostoyanie(), k = JSON.stringify({ ...n, nov: 0, volna: 0 }); if (!zanovo && k === byl && E.otkryt()) return; byl = k; zanyat = false; izPauzy(); E.vid(n); tiho = false; o.hran('neon_glavnyj', { n: n.vzyato, s: sluchajnyh() }); }
  E = sozdat({ K: o.K, yaz: o.yaz, kasanie: k => { o.zvukVkl(); const f = DELA[k]; if (f) f(); }, ton: n => o.zvon(n) });
  setInterval(() => { if (E.otkryt() && !zanyat && o.vid() === 'dom') pokazat(); }, 1500); // друг вошёл в сеть, связь пропала
  for (const q of ['online', 'offline']) addEventListener(q, () => { if (!zanyat) pokazat(); }); /* сеть вернулась в миг «Играть»: вход в бой не перерисовываем, кнопка не пропадает */
  return { menu: () => pokazat(true), igryVon: () => { if (I && I.otkryt()) I.zakryt(); }, bezNagrady: () => { tiho = true; }, igrat, igry, sost: () => ({ otkryt: E.otkryt(), zanyat, ...sostoyanie() }) };
}
;(globalThis.__sb || (globalThis.__sb = {}))['1402091'] = 1;
