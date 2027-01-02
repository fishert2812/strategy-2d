// nastrojki_igry.js — хозяин экрана «Настройки» (вид и касания — ekran_nastrojki.js; описание игры, раздел 11_nastrojki, первый выпуск: таблица 3а).
// Что показать, решает по фактам игры; касания превращает в действия игры. Сам правил игры не знает: всё делает через o.
// o: { K — ekran_nastrojki.json, yaz, versiya, avtory — строка об авторах значков (лицензия CC BY требует её показать), tiho(), drozhNet(), zvuk(), drozh(), yazyk(), obnovit(), vzyato(), zerno(), uroki() → [строка],
//   urok(n) — бой-урок номер n, otchet(текст) → Promise<true | 'pozzhe' | false>, tekstOtcheta(), sbrosit(копия) — стирает и кладёт прежние значения в копию, slit(копия.k) → true — свести прежние значения с нынешними по лучшему, zanovo() — открыть игру заново,
//   perenos — { vkl(), slova: {…}, ssylka(), vzyat(текст) → Promise<'ok' | 'net' | 'ploho' | 'polna'> } — перенос прогресса ссылкой (perenos.js); нет или выключен — строки нет,
//   domoj() — показать главный, chas() — миллисекунды по часам телефона }
import { sozdat } from './ekran_nastrojki.js';
const SUTKI = 864e5, DNEJ = 7, KOP = 'neon_sbros_kopiya', SNOVA = 'neon_v_nastr2';
const chit = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } };
// Сколько суток ещё можно вернуть сброшенное: начатые сутки считаем целыми; 0 — возвращать нечего или срок вышел
// Часы телефона ушли назад (поправили время, сменили пояс): сброс «в будущем» считаем сделанным только что — срок полный. Раньше срок был 0, и копия стиралась при первом взгляде на настройки (проверка 26.12, З1)
export const dnejVernut = (kop, seychas) => !kop || !kop.t ? 0 : seychas < kop.t ? DNEJ : seychas - kop.t < DNEJ * SUTKI ? Math.ceil((DNEJ * SUTKI - (seychas - kop.t)) / SUTKI) : 0;
export const srokKopii = (kop, seychas) => Math.min(kop.t, seychas); // сброс «в будущем» переписываем на сейчас: семь дней идут отсюда, вечной копия не станет
export function sozdatNastrojki(o) {
  let E = null, okno = '', pismo = '', vers = '', tekst = '', zhdem = 0, per = '', perPole = '';
  const chas = o.chas || (() => Date.now()), PN = o.perenos && o.perenos.vkl() ? o.perenos : null;
  // Перенос: ссылку отдаём окном «Поделиться»; его нет или не вышло — в буфер; и буфер закрыт — ссылка встаёт в поле, её можно выделить. Забрал — игра открывается заново уже с прогрессом
  const perSkop = u => navigator.clipboard.writeText(u).then(() => { per = 'skopirovana'; }, () => { per = ''; perPole = u; }).then(vid);
  const perSsylka = () => { let u = ''; try { u = PN.ssylka(); } catch (_) { return; } if (navigator.share) navigator.share({ url: u }).catch(e => { if (!e || e.name !== 'AbortError') perSkop(u); }); else perSkop(u); };
  const perVzyat = async t => { if (per === 'beru') return; per = 'beru'; perPole = ''; let r = 'ploho'; try { r = await PN.vzyat(t); } catch (_) {} if (r === 'ok') { o.zanovo(); return; } per = r === 'net' ? '' : r; vid(); };
  const kopiya = () => { const k = chit(KOP); if (k && !dnejVernut(k, chas())) { localStorage.removeItem(KOP); return null; } const t = k && srokKopii(k, chas()); if (k && t !== k.t) { k.t = t; try { localStorage.setItem(KOP, JSON.stringify(k)); } catch (_) {} } return k; }; // срок вышел — старое стёрто
  const sost = () => { const k = kopiya(); return { zvuk: !o.tiho(), drozh: !o.drozhNet(), yazyk: o.yaz === 'ru' ? 'Русский' : 'English', versiya: o.versiya, avtory: o.avtory || '', sha: o.sha ? o.sha() : '', vers: vers || 'obnovit', sbros: k ? 'vernut' : o.vzyato() > 0 ? 'mozhno' : 'pusto', dnej: k ? dnejVernut(k, chas()) : 0, vzyato: o.vzyato(), zerno: o.zerno(), predupr: typeof window !== 'undefined' && window.__bezPamyati ? 'pamyat' : o.vSafari && o.vSafari() && o.vzyato() > 0 ? 'safari' : null /* память сайта запрещена или полна (proba.js): строка «Прогресс не сохраняется» стоит над пультом, пока это так */, okno, pismo, tekst, perenos: PN ? { t: PN.slova, sost: per, pole: perPole } : null, uroki: o.uroki().slice(0, 5).map((t, i) => ({ k: i + 1, t })) }; };
  const vid = () => { if (E && E.otkryt()) E.vid(sost()); };
  const obn = () => Promise.resolve(o.obnovit()).then(d => { if (d === false) { vers = 'net_inet'; vid(); } }); // сеть пропала посреди обновления: строка говорит об этом, а не стоит на «обновляем»
  const zakryt = () => { okno = pismo = ''; clearTimeout(zhdem); if (E) E.zakryt(); o.domoj(); };
  const pravila = async () => { try { const d = new DOMParser().parseFromString(await (await fetch('privacy.html')).text(), 'text/html'), q = d.getElementById(o.yaz) || d.body; for (const e of q.querySelectorAll('nav, h1, script, style')) e.remove(); /* шапка и заголовок у экрана свои */ tekst = q.innerHTML; } catch (_) { tekst = ''; } if (okno === 'konf') vid(); };
  const otpravit = async t => { if (pismo === 'otpravlyaem') return; pismo = 'otpravlyaem'; vid(); let r = false; try { r = await o.otchet(t); } catch (_) {} pismo = r === true ? 'otpravleno' : r === 'pozzhe' ? 'pozzhe' : 'ne_ushlo'; vid(); if (r) zhdem = setTimeout(() => { okno = pismo = ''; vid(); }, 1500); };
  const skopirovat = async () => { try { await navigator.clipboard.writeText(o.tekstOtcheta() || ''); } catch (_) {} };
  function sbros() { if (kopiya() || !(o.vzyato() > 0)) return; const k = {}, bylo = o.vzyato(); o.sbrosit(k); try { localStorage.setItem(KOP, JSON.stringify({ t: chas(), bylo, k })); } catch (_) {} vid(); } // пока есть что вернуть, второго сброса нет
  // Вернуть: прежние значения встают на место, если новый поход короче прежнего; иначе остаётся новый. Память игры в этот миг старая, поэтому игра открывается заново
  // После сброса набрано больше прежнего (вторая вкладка доиграла бой со старого места): прежнее не выбрасываем, а сводим — по каждому бою остаётся лучшее (o.slit, как перенос прогресса). Копия уходит, только когда сведение записано (проверка 26.12, З2)
  function vernut() { const k = kopiya(); if (!k) return; window.__vernuli = true; const novoe = o.vzyato(); if (novoe > (k.bylo || 0)) { if (o.slit && !o.slit(k.k)) { window.__vernuli = false; return; } localStorage.removeItem(KOP); } else { localStorage.removeItem(KOP); for (const q in k.k) { if (k.k[q] == null) localStorage.removeItem(q); else localStorage.setItem(q, k.k[q]); } } try { sessionStorage.setItem(SNOVA, '1'); } catch (_) {} o.zanovo(); }
  function kasanie(chto, n) {
    if (chto === 'nazad') { if (okno) { okno = pismo = per = perPole = ''; clearTimeout(zhdem); vid(); } else zakryt(); return; }
    if (chto === 'zvuk') { o.zvuk(); vid(); } else if (chto === 'drozh') { o.drozh(); vid(); }
    else if (chto === 'yazyk') { try { sessionStorage.setItem(SNOVA, '1'); } catch (_) {} o.yazyk(); }
    else if (chto === 'kak' || chto === 'napisat') { okno = chto; pismo = ''; vid(); } else if (chto === 'konf') { okno = 'konf'; vid(); if (!tekst) pravila(); }
    else if (chto === 'urok') { okno = ''; if (E) E.zakryt(); o.urok(+n); }
    else if (chto === 'otpravit') otpravit(n || ''); else if (chto === 'skopirovat') skopirovat();
    else if (chto === 'versiya') { if (vers === 'obnovlyaem' || vers === 'proveryaem') return; if (navigator.onLine === false) { vers = 'net_inet'; vid(); return; } if (!o.novee) { vers = 'obnovlyaem'; vid(); obn(); return; } vers = 'proveryaem'; vid(); /* сначала спрашиваем сервер: игра перезагружается, только если новая версия есть — раньше одно касание перезагружало её всегда и без вопроса */ o.novee().then(da => { if (vers !== 'proveryaem') return; if (da) { vers = 'obnovlyaem'; vid(); obn(); } else { vers = 'svezhaya'; vid(); } }, () => { if (vers === 'proveryaem') { vers = 'net_inet'; vid(); } }); }
    else if (chto === 'sbros') sbros(); else if (chto === 'vernut') vernut();
    else if (PN && chto === 'perenos') { okno = 'perenos'; per = perPole = ''; vid(); } else if (PN && chto === 'per_ssylka') perSsylka(); else if (PN && chto === 'per_vzyat') perVzyat(n || '');
  }
  return { otkryt(srazu) { if (!E) E = sozdat({ K: o.K, yaz: o.yaz, kasanie }); okno = pismo = per = perPole = ''; if (srazu === 'kak') okno = 'kak'; /* с итога урока: сразу список уроков */ vers = ''; E.vid(sost()); }, idet: () => !!E && E.otkryt(), zakryt, snova() { let s = null; try { s = sessionStorage.getItem(SNOVA); sessionStorage.removeItem(SNOVA); } catch (_) {} return !!s; }, sost };
}
