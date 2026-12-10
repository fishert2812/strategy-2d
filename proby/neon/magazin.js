// Окно покупки «Без рекламы» (только в приложении App Store; деньги — dengi.js, слова — neon.json → tekst.dengi).
// Игрок видит: что он получает, цену из магазина в своей валюте, одну главную кнопку. Пока магазин думает — кнопка ждёт и не жмётся дважды;
// купил — «Куплено» и одна кнопка «Готово»; отменил или магазин отказал — тихая строка, кнопка снова живая. «Восстановить покупки» (требование Apple) — здесь же.
// Рисуется внутри уже открытой шторки настроек (gde), поэтому вид тот же, что у всех окон; свои кнопки — data-mg, меню игры их не трогает.
export function oknoPokupki(o) { // o: { TX, DN, posle — после скольких поражений подряд появляется пропуск } → HTML по состоянию: куплено или нет
  const { TX, DN } = o, kupl = DN.estBezReklamy();
  return `<h1>${TX('dengi.zagolovok')}</h1>` + (kupl ? `<p class="mgda">${TX('dengi.spasibo')}</p><p class="mgchto">${TX('dengi.vklyucheno')}</p>` : `<p class="mgchto">${TX('dengi.chto', { n: o.posle })}</p><p class="tih mgraz">${TX('dengi.navsegda')}</p>`)
    + `<p class="tih mgsoob" aria-live="polite"></p>`
    + (kupl ? `<button class="gl" data-mg="nazad">${TX('dengi.gotovo')}</button>` : `<button class="gl" data-mg="kupit">${TX('dengi.kupit_kn', { c: DN.cena() })}</button>`)
    + (kupl ? '' : `<button class="vtor mgv" data-mg="vosst">${TX('dengi.vosst')}</button><button class="vtor mgv" data-mg="nazad">${TX('dengi.nazad')}</button>`); // куплено — восстанавливать нечего, одна кнопка «Готово»
}
// Открыть окно в gde; nazad() — вернуть настройки. Возвращает { zhdet() } — идёт ли запрос к магазину (для проверки).
export function otkrytPokupku(gde, o) {
  const { TX, DN, nazad } = o; let zhdet = false;
  const ris = soob => { gde.innerHTML = (gde.classList.contains('shtorka') ? '<i class="ruchka"></i>' : '') + oknoPokupki(o); gde.dataset.mgokno = '1'; if (soob) gde.querySelector('.mgsoob').textContent = soob; };
  const zhdat = (b, tekst) => { zhdet = true; for (const q of gde.querySelectorAll('button')) q.disabled = true; b.textContent = tekst; b.classList.add('mgzhd'); };
  gde.onclick = async e => { const b = e.target.closest('button[data-mg]'); if (!b || zhdet || !gde.dataset.mgokno) return; const k = b.dataset.mg;
    if (k === 'nazad') { gde.onclick = null; delete gde.dataset.mgokno; nazad(); return; }
    if (k === 'kupit') { zhdat(b, TX('dengi.zhdem')); const da = await DN.kupitBezReklamy(); zhdet = false; if (gde.dataset.mgokno) ris(da ? '' : TX('dengi.ne_proshla')); }
    else if (k === 'vosst') { zhdat(b, TX('dengi.zhdem')); const da = await DN.vosstanovitPokupki(); zhdet = false; if (gde.dataset.mgokno) ris(da ? '' : TX('dengi.vosst_net')); /* нашлась — окно само станет «Куплено» */ } };
  ris(''); return { zhdet: () => zhdet };
}
