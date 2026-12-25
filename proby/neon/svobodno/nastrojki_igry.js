// nastrojki_igry.js — хозяин экрана «Настройки» (вид и касания — ekran_nastrojki.js; описание игры, раздел 11_nastrojki, первый выпуск: таблица 3а).
// Что показать, решает по фактам игры; касания превращает в действия игры. Сам правил игры не знает: всё делает через o.
// o: { K — ekran_nastrojki.json, yaz, versiya, tiho(), drozhNet(), zvuk(), drozh(), yazyk(), obnovit(), vzyato(), zerno(), uroki() → [строка],
//   urok(n) — бой-урок номер n, otchet(текст) → Promise<true | 'pozzhe' | false>, tekstOtcheta(), sbrosit(копия) — стирает и кладёт прежние значения в копию, zanovo() — открыть игру заново,
//   domoj() — показать главный, chas() — миллисекунды по часам телефона }
import { sozdat } from './ekran_nastrojki.js';
const SUTKI = 864e5, DNEJ = 7, KOP = 'neon_sbros_kopiya', SNOVA = 'neon_v_nastr2';
const chit = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } };
// Сколько суток ещё можно вернуть сброшенное: начатые сутки считаем целыми; 0 — возвращать нечего или срок вышел
export const dnejVernut = (kop, seychas) => kop && kop.t && seychas - kop.t < DNEJ * SUTKI && seychas >= kop.t ? Math.ceil((DNEJ * SUTKI - (seychas - kop.t)) / SUTKI) : 0;
export function sozdatNastrojki(o) {
  let E = null, okno = '', pismo = '', vers = '', tekst = '', zhdem = 0;
  const chas = o.chas || (() => Date.now());
  const kopiya = () => { const k = chit(KOP); if (k && !dnejVernut(k, chas())) { localStorage.removeItem(KOP); return null; } return k; }; // срок вышел — старое стёрто
  const sost = () => { const k = kopiya(); return { zvuk: !o.tiho(), drozh: !o.drozhNet(), yazyk: o.yaz === 'ru' ? 'Русский' : 'English', versiya: o.versiya, sha: o.sha ? o.sha() : '', vers: vers || 'obnovit', sbros: k ? 'vernut' : o.vzyato() > 0 ? 'mozhno' : 'pusto', dnej: k ? dnejVernut(k, chas()) : 0, vzyato: o.vzyato(), zerno: o.zerno(), predupr: typeof window !== 'undefined' && window.__bezPamyati ? 'pamyat' : null /* память сайта запрещена или полна (proba.js): строка «Прогресс не сохраняется» стоит над пультом, пока это так */, okno, pismo, tekst, uroki: o.uroki().slice(0, 5).map((t, i) => ({ k: i + 1, t })) }; };
  const vid = () => { if (E && E.otkryt()) E.vid(sost()); };
  const zakryt = () => { okno = pismo = ''; clearTimeout(zhdem); if (E) E.zakryt(); o.domoj(); };
  const pravila = async () => { try { const d = new DOMParser().parseFromString(await (await fetch('privacy.html')).text(), 'text/html'), q = d.getElementById(o.yaz) || d.body; for (const e of q.querySelectorAll('nav, h1, script, style')) e.remove(); /* шапка и заголовок у экрана свои */ tekst = q.innerHTML; } catch (_) { tekst = ''; } if (okno === 'konf') vid(); };
  const otpravit = async t => { if (pismo === 'otpravlyaem') return; pismo = 'otpravlyaem'; vid(); let r = false; try { r = await o.otchet(t); } catch (_) {} pismo = r === true ? 'otpravleno' : r === 'pozzhe' ? 'pozzhe' : 'ne_ushlo'; vid(); if (r) zhdem = setTimeout(() => { okno = pismo = ''; vid(); }, 1500); };
  const skopirovat = async () => { try { await navigator.clipboard.writeText(o.tekstOtcheta() || ''); } catch (_) {} };
  function sbros() { if (kopiya() || !(o.vzyato() > 0)) return; const k = {}, bylo = o.vzyato(); o.sbrosit(k); try { localStorage.setItem(KOP, JSON.stringify({ t: chas(), bylo, k })); } catch (_) {} vid(); } // пока есть что вернуть, второго сброса нет
  // Вернуть: прежние значения встают на место, если новый поход короче прежнего; иначе остаётся новый. Память игры в этот миг старая, поэтому игра открывается заново
  function vernut() { const k = kopiya(); if (!k) return; const novoe = o.vzyato(); localStorage.removeItem(KOP); if (!(novoe > (k.bylo || 0))) for (const q in k.k) { if (k.k[q] == null) localStorage.removeItem(q); else localStorage.setItem(q, k.k[q]); } try { sessionStorage.setItem(SNOVA, '1'); } catch (_) {} o.zanovo(); }
  function kasanie(chto, n) {
    if (chto === 'nazad') { if (okno) { okno = pismo = ''; clearTimeout(zhdem); vid(); } else zakryt(); return; }
    if (chto === 'zvuk') { o.zvuk(); vid(); } else if (chto === 'drozh') { o.drozh(); vid(); }
    else if (chto === 'yazyk') { try { sessionStorage.setItem(SNOVA, '1'); } catch (_) {} o.yazyk(); }
    else if (chto === 'kak' || chto === 'napisat') { okno = chto; pismo = ''; vid(); } else if (chto === 'konf') { okno = 'konf'; vid(); if (!tekst) pravila(); }
    else if (chto === 'urok') { okno = ''; if (E) E.zakryt(); o.urok(+n); }
    else if (chto === 'otpravit') otpravit(n || ''); else if (chto === 'skopirovat') skopirovat();
    else if (chto === 'versiya') { if (vers === 'obnovlyaem' || vers === 'proveryaem') return; if (navigator.onLine === false) { vers = 'net_inet'; vid(); return; } if (!o.novee) { vers = 'obnovlyaem'; vid(); o.obnovit(); return; } vers = 'proveryaem'; vid(); /* сначала спрашиваем сервер: игра перезагружается, только если новая версия есть — раньше одно касание перезагружало её всегда и без вопроса */ o.novee().then(da => { if (vers !== 'proveryaem') return; if (da) { vers = 'obnovlyaem'; vid(); o.obnovit(); } else { vers = 'svezhaya'; vid(); } }, () => { if (vers === 'proveryaem') { vers = 'net_inet'; vid(); } }); }
    else if (chto === 'sbros') sbros(); else if (chto === 'vernut') vernut();
  }
  return { otkryt(srazu) { if (!E) E = sozdat({ K: o.K, yaz: o.yaz, kasanie }); okno = pismo = ''; if (srazu === 'kak') okno = 'kak'; /* с итога урока: сразу список уроков */ vers = ''; E.vid(sost()); }, idet: () => !!E && E.otkryt(), zakryt, snova() { let s = null; try { s = sessionStorage.getItem(SNOVA); sessionStorage.removeItem(SNOVA); } catch (_) {} return !!s; }, sost };
}
