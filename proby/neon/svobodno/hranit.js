// Прогресс не пропадает сам (АРИЗ design/sohranenie_0201/ariz_hranit.md). Три пути пропажи, каждый повторён на живой игре 02.01:
// 1. Играл по другой нашей ссылке. Все они на одном сайте, но память у каждой под своей приставкой (sv_, sv_proba3_, sv_pr12_): открыл основную — поход с нуля.
//    При запуске смотрим записи соседних ссылок. Здесь пусто — берём лучшее молча. Здесь уже свой поход — один раз спрашиваем: поход соседа может быть старым, брошенным до сброса. Чужие записи только читаем.
// 2. Память сайта потеряна или испорчена, а база браузера цела: рядом лежит копия в IndexedDB, своя у каждой приставки.
// 3. Сброс прогресса — воля игрока: у него новый номер поколения (neon_hran.pok), прежняя копия и соседи его не отменят.
import { sobrat, razobrat, svesti, zapisat, pusto, nachatye } from './perenos.js';

const KL = 'neon_hran', BD = 'neon_hran', NE_V_KOPIYU = /^neon_(logi|zhurnal|bitoe_.*|vkladka.*)$/, SOSED = /^(sv_(?:[a-z0-9]+_)?)neon_zv_urovni$/;
const json = t => { try { return JSON.parse(t); } catch (_) { return null; } };
const rovno = (a, b) => { if (a === b) return true; if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return (a ?? null) === (b ?? null); return [...new Set([...Object.keys(a), ...Object.keys(b)])].every(k => rovno(a[k], b[k])); };
const SCHITAEM = ['neon_zv_urovni', 'neon_vremya_urovni', 'neon_oc_urovni', 'neon_bez', 'neon_rezhimy', 'neon_final']; // ради чего берём: только растущее. Серия побед и сила соперника идут и вниз — по ним «лучшее» не судим

// Место в походе по победам: бой перед ним взят. Проба умеет открыть весь поход без боёв — такое место в основную игру не едет.
const pered = b => b.boss ? `${b.blok - 1}.5` : b.uroven ? `${b.blok}.${b.uroven}` : b.blok === 1 ? '' : (b.blok - 1) % 3 ? `${b.blok - 1}.5` : 'с' + (b.blok - 1) / 3;
export function mestoPoPobedam(b, zv) {
  if (b && (!pered(b) || zv[pered(b)])) return b;
  let m = null; for (let n = 1; n <= 15; n++) for (let u = 1; u <= 5; u++) if (zv[`${n}.${u}`]) m = { blok: n, uroven: u };
  if (!m) return null; if (m.uroven < 5) return { ...m, proigr: 0, vBloke: 0, boss: 0 };
  const strazh = m.blok % 3 === 0 && !zv['с' + m.blok / 3] ? m.blok / 3 : 0; return { blok: m.blok + 1, uroven: 0, proigr: 0, vBloke: 0, boss: strazh };
}
function chistit(ls, s) { // чужая строка → что из неё годится этому телефону
  const o = s && razobrat(s); if (!o) return null;
  const b = mestoPoPobedam(o.neon_blok, o.neon_zv_urovni || {}); if (!rovno(b, o.neon_blok)) delete o.neon_lestnica; if (b) o.neon_blok = b; else delete o.neon_blok;
  if (!pusto(ls)) { delete o.neon_seriya; delete o.neon_merka; if (o.neon_bez) { delete o.neon_bez.seriya; delete o.neon_bez.vkl; } } return o;
}
// Взять лучшее из чужой строки прогресса s. true — что-то записано. Ничего нового — не пишем ни знака.
export function vzyat(ls, s, svoya) {
  const o = chistit(ls, s); if (!o) return false;
  const n = svesti(ls, o); if (!SCHITAEM.some(k => n[k] && !rovno(n[k], json(ls.getItem(k)))) && !(n.neon_blok && !ls.getItem('neon_blok'))) return false;
  const nach = nachatye(ls, n.neon_blok); if (svoya) for (const k in n) ls.setItem(k, JSON.stringify(n[k])); /* своя копия при полной памяти живёт до закрытия вкладки (proba.js), а в базе остаётся */ else if (!zapisat(ls, o)) return false; for (const k of nach) ls.removeItem(k); return true; // начатый бой с прежнего места продолжать нечем
}
export const sosedi = (L, svoya) => Object.keys(L).map(k => (SOSED.exec(k) || [])[1]).filter(p => p && p !== svoya);
const vidSoseda = (L, p) => ({ getItem: k => Object.prototype.hasOwnProperty.call(L, p + k) ? L[p + k] : null });
// Что у соседа s есть сверх здешнего: { boev — его побед, novye — есть бои, которых здесь нет, rezhimy — больше сыграно в других режимах, nach — место уйдёт из-под начатого здесь боя, skolko — сколько у него всего сыграно }
export function chtoUSoseda(ls, s) {
  const o = chistit(ls, s); if (!o) return null; const g = k => json(ls.getItem(k)) || {}, zv = o.neon_zv_urovni || {}, tut = g('neon_zv_urovni'), R = o.neon_rezhimy || {}, tR = g('neon_rezhimy'), p = z => (z || {}).partij || 0;
  return { boev: boev(zv), novye: Object.keys(zv).some(k => !tut[k]), rezhimy: p(o.neon_bez) > p(g('neon_bez')) || Object.keys(R).some(k => p(R[k]) > p(tR[k])), nach: nachatye(ls, svesti(ls, o).neon_blok).length > 0, skolko: boev(zv) + p(o.neon_bez) + Object.values(R).reduce((a, z) => a + p(z), 0) };
}
const boev = o => Object.keys(o || {}).length, pokolenie = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// Значок на экране «Домой». iPhone даёт ему свою память: поставил игру — поход с нуля (замер в симуляторе 02.01). Поэтому адрес, который iPhone запоминает
// вместе со значком, несёт прогресс этой минуты. Со значка берём его молча и один раз: метка neon_ikonka помнит, что уже взято, и сброс он не отменяет.
// Часть адреса после «#» в сеть не уходит. Ссылку, которой делятся, это не меняет: прогресс лежит в описании ярлыка, не в адресе страницы.
const IK = 'neon_ikonka', summa = s => s.slice(s.lastIndexOf('.') + 1);
export const adresZnachka = (ls, koren) => koren + '?ikonka=1#perenos=' + sobrat(ls);
const naEkrane = () => navigator.standalone === true || !!window.matchMedia && matchMedia('(display-mode: standalone)').matches;
export function soZnachka(ls, mesto = location, ist = history, ekran = naEkrane()) { // ссылку ?ikonka=1, открытую не со значка, спросит обычный перенос (PN.prinyat)
  const q = new URLSearchParams(mesto.search); if (!q.has('ikonka')) return false;
  const s = ekran && mesto.hash.startsWith('#perenos=') ? mesto.hash.slice(9) : ''; q.delete('ikonka'); const ost = q.toString(); ist.replaceState(null, '', mesto.pathname + (ost ? '?' + ost : '') + (s ? '' : mesto.hash));
  if (!s || ls.getItem(IK) === summa(s)) return false; const r = vzyat(ls, s, true); ls.setItem(IK, summa(s)); return r;
}
export const vSafari = () => navigator.standalone === false && !window.Capacitor; // iPhone и iPad, игра ещё не на экране «Домой»: через 7 дней без захода Safari стирает данные сайта
export function znachok(ls, dok = document) {
  if (!vSafari()) return { svezhij() {} }; const koren = new URL('./', location.href).href; let M = null, bylo = '';
  fetch('manifest.webmanifest').then(r => r.json()).then(m => { M = { ...m, id: koren, scope: koren, icons: m.icons.map(i => ({ ...i, src: new URL(i.src, koren).href })) }; api.svezhij(); }).catch(() => {});
  const api = { svezhij() { if (!M || pusto(ls)) return; const a = adresZnachka(ls, koren); if (a === bylo) return; bylo = a; const l = dok.querySelector('link[rel=manifest]'), n = dok.createElement('link'); n.rel = 'manifest'; n.href = 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify({ ...M, start_url: a })); if (l) l.replaceWith(n); else dok.head.appendChild(n); } }; return api;
}

// База браузера. Не открылась или молчит (в Safari бывает) — игра не ждёт и идёт без копии.
const baza = () => new Promise(ok => { try { const q = indexedDB.open(BD, 1); q.onupgradeneeded = () => q.result.createObjectStore('k'); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); } catch (_) { ok(null); } });
const delo = (b, vid, f) => new Promise(ok => { try { const t = b.transaction('k', vid), q = f(t.objectStore('k')); t.oncomplete = () => ok({ r: q.result }); t.onerror = t.onabort = () => ok(null); } catch (_) { ok(null); } }); // null — не вышло, { r } — вышло

// c: { ls — память с приставкой, L — та же память как есть, P — приставка, zhdu_ms — сколько ждать копию при запуске, sprosit({ boev, rezhimy, nach }) → true — игрок согласен взять поход соседа; нет её — сейчас не спрашиваем }
export function sozdat({ ls, L, P, zhdu_ms = 1500, sprosit = null }) {
  let b = null, bylo = '', pishem = false, otkr = false;
  const svoi = () => Object.keys(L).filter(k => k.startsWith(P + 'neon_') && !NE_V_KOPIYU.test(k.slice(P.length))), metka = () => json(ls.getItem(KL)) || null, sbrosKogda = () => (json(ls.getItem('neon_sbros_kopiya')) || {}).t || 0;
  const otpechatok = () => ['neon_zv_urovni', 'neon_vremya_urovni', 'neon_oc_urovni', 'neon_blok', 'neon_bez', 'neon_rezhimy', 'neon_sohr', 'neon_bez_boj', 'neon_yazyk', 'neon_tiho', 'neon_bez_drozhi', KL].map(k => ls.getItem(k)).join('|');
  const est = () => !pusto(ls) || !!(json(ls.getItem('neon_bez')) || {}).partij || Object.keys(json(ls.getItem('neon_rezhimy')) || {}).length > 0;
  const otkryt = async () => { const q = await baza(); if (q) q.onclose = q.onversionchange = () => { q.close(); if (b === q) b = null; }; return q; }; // браузер оборвал связь с базой: следующая запись откроет её заново
  async function pisat() { // не чаще, чем меняется прогресс; пустой памятью копию не затираем
    if (!otkr || pishem || !metka() || window.__bezPamyati === 1) return; const o = otpechatok(); if (o === bylo || !est() && !metka().sbros) return;
    const vse = {}; for (const k of svoi()) vse[k.slice(P.length)] = ls.getItem(k.slice(P.length)); const z = { pok: metka().pok, kogda: Date.now(), s: sobrat(ls), vse }; pishem = true;
    try { b = b || await otkryt(); if (b && await delo(b, 'readwrite', s => s.put(z, P))) bylo = o; else b = null; } finally { pishem = false; } // не легло — через 3 с ещё раз
  }
  // Ответы игрока о соседях лежат в метке: neon_hran.sos = { приставка: true — согласен, число — отказался, когда у соседа было столько сыграно }. Сброс их стирает.
  async function uSosedej() {
    if ((metka() || {}).sbros || /^sv_pr\d+_$/.test(P)) return ''; // проба PR начинается с чистого листа: на ней смотрят и первый запуск
    const pust = pusto(ls), vopr = []; let r = ''; const otvet = (p, v) => { const m = metka(); if (m) ls.setItem(KL, JSON.stringify({ ...m, sos: { ...m.sos, [p]: v } })); };
    for (const p of sosedi(L, P)) { const s = sobrat(vidSoseda(L, p)), x = chtoUSoseda(ls, s), bylo = ((metka() || {}).sos || {})[p]; if (!x) continue;
      if ((pust || bylo === true) && !x.nach) { if (vzyat(ls, s)) r = 'sosed'; if (bylo !== true) otvet(p, true); }
      else if ((x.novye || x.rezhimy) && !(x.skolko <= bylo)) vopr.push({ p, s, ...x }); } // отказ держится, пока сосед стоит на месте
    if (!vopr.length || !sprosit || !metka()) return r; // ответ записать некуда — не спрашиваем, иначе спросим каждый запуск
    const da = await sprosit({ boev: Math.max(...vopr.map(x => x.boev)), rezhimy: !vopr.some(x => x.novye), nach: vopr.some(x => x.nach) });
    for (const x of vopr) { if (da && vzyat(ls, x.s)) r = 'sosed'; otvet(x.p, da ? true : x.skolko); } return r;
  }
  const novoe = () => ls.setItem(KL, JSON.stringify({ pok: pokolenie(), sbros: 1, t: sbrosKogda() }));
  return { pisat,
    // До первого чтения прогресса. Порядок доверия: сброс, копия в базе, значок, соседи. Не прочёл копию — не решай: ни метки, ни записи поверх.
    async zapusk() { // 'kopiya' — память была пуста и вернулась целиком: открыть игру заново
      let r = ''; try {
        if (sbrosKogda() && (metka() || {}).t !== sbrosKogda()) novoe(); // сбросила прежняя версия игры: она метки не знает
        const o = await Promise.race([otkryt().then(async q => { const z = q && await delo(q, 'readonly', s => s.get(P)); return z && { q, k: z.r }; }), new Promise(ok => setTimeout(ok, zhdu_ms))]), k = o && o.k, m = metka();
        b = o && o.q; otkr = !!b;
        if (k && k.vse && !m) { const pust = !est(); if (!pust) vzyat(ls, k.s, true); // память стёрта целиком или без метки: чего на телефоне нет — из копии
          for (const q in k.vse) if (pust || ls.getItem(q) == null) ls.setItem(q, k.vse[q]);
          r = pust && window.__bezPamyati !== 1 && !(window.__neLeglo && window.__neLeglo(KL)) ? 'kopiya' : 'chast'; if (r === 'kopiya') return r; }
        else if (k && k.pok === m.pok && vzyat(ls, k.s, true)) r = 'chast';
        if (otkr && !metka()) ls.setItem(KL, JSON.stringify({ pok: k && k.pok || pokolenie() }));
        const z = k && metka() && k.pok === metka().pok && razobrat(k.s); if (z && boev(z.neon_zv_urovni) > boev(json(ls.getItem('neon_zv_urovni')))) otkr = false; // вернуть не вышло: копия богаче, её бережём
        soZnachka(ls);
        r = await uSosedej() || r;
      } catch (_) {} // сбой хранения не должен закрыть вход в игру
      const zn = znachok(ls), t = () => { pisat().catch(() => {}); try { zn.svezhij(); } catch (_) {} }; t(); setInterval(t, 3000); addEventListener('pagehide', t); document.addEventListener('visibilitychange', () => { if (document.hidden) t(); });
      return r;
    },
    sbros() { novoe(); bylo = ''; return pisat(); }, // прежняя копия больше не наша, соседей не спрашиваем
  };
}
