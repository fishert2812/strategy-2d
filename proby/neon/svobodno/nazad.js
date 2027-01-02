// nazad.js — кнопка и жест «назад» на Android (проверка 26.12, Ж1; АРИЗ design/vypusk_2612/ariz_chasovoj_krug.md).
// Было: «назад» из боя, окна, игры и итога уводил с сайта. Стало: пока игрок не на главном экране, в истории лежит одна запись игры.
// «Назад» снимает её, а мы нажимаем то, что уже есть на экране: стрелку окна, паузу, «Домой» паузы или итога — и кладём запись снова.
// На главном экране записи нет: «назад» уходит с сайта как в любом приложении. Адрес у записи тот же: ссылки «Вдвоём» и перенос целы.
// Запись кладём после касания и вскоре после него (экран меняется не сразу): Chrome пропускает записи, сделанные без касания.
const MET = 'neon_nazad', POZZHE = [0, 400, 1500, 4000];
export function sozdatNazad(win = window) {
  const dok = win.document, ist = win.history, M = dok.getElementById('menu');
  const viden = e => !!e && e.getClientRects().length > 0 && win.getComputedStyle(e).visibility !== 'hidden';
  // под пальцем: кнопку не закрывает другой слой
  const pod = e => { if (!viden(e)) return false; const r = e.getBoundingClientRect(), h = dok.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === e || e.contains(h)); };
  const najti = s => [...dok.querySelectorAll(s)].reverse().find(pod) || null; // последний в разметке лежит выше
  const nasha = () => { try { return !!(ist.state && ist.state[MET]); } catch (_) { return false; } };
  // Главный экран: меню «дом» без окон поверх и без другой игры. Пока игра грузится, тоже считаем главным: ловить нечего.
  const koren = () => { if (dok.getElementById('zagruzka')) return true; if (!M || win.__rezhim || dok.querySelector('.rz')) return false;
    return M.classList.contains('on') && M.classList.contains('dom') && !dok.querySelector('.mn.zanyat') /* нырок в бой уже начался: «назад» ведёт в паузу, а не с сайта (02.01) */ && ![...dok.querySelectorAll('.dv')].some(viden); };
  let est = nasha(), sam = false, taimery = [];
  const polozhit = () => { if (est || sam || koren()) return; try { ist.pushState({ [MET]: 1 }, ''); est = true; } catch (_) {} };
  // Игрок вернулся на главный кнопкой экрана: свою запись снимаем сами, иначе первый «назад» с главного ничего бы не делал
  const ubrat = () => { if (!est || sam || !koren()) return; if (!nasha()) { est = false; return; } sam = true; try { ist.back(); } catch (_) { sam = false; } setTimeout(() => { sam = false; }, 1000); };
  const sverit = () => { polozhit(); ubrat(); };
  const skoro = () => { taimery.forEach(clearTimeout); taimery = POZZHE.map(ms => setTimeout(sverit, ms)); };
  // Что нажать за игрока. true — нажали.
  const nazhat = () => {
    const strelka = najti('[data-k="nazad"]'); if (strelka) { strelka.click(); return true; }
    if (viden(dok.querySelector('.pzy'))) { const dom = najti('.pzy [data-m="dom"]:not([data-derzhi])'); if (dom) dom.click(); return !!dom; } // «Домой» с удержанием стирает бой: его не жмём, пауза остаётся
    const pz = najti('.rz-pz') || (M && !M.classList.contains('on') ? najti('#pz') : null); if (pz) { pz.click(); return true; }
    const domoj = najti('[data-k="domoj"]'); if (domoj) { domoj.click(); return true; }
    return false; };
  const nazad = e => { if (sam) { sam = false; est = false; return; } // запись сняли сами
    if (e.state && e.state[MET]) { est = true; return; } // «вперёд» вернул нашу запись
    if (!est) return; est = false; if (koren()) return;
    nazhat(); polozhit(); skoro(); };
  win.addEventListener('popstate', nazad);
  for (const s of ['pointerup', 'click', 'keyup']) dok.addEventListener(s, skoro, true);
  return { koren, nazhat, est: () => est, sverit };
}
