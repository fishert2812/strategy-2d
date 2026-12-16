// Окна покупок «Пропуск уровней» и «Полный поход» (только в приложении App Store; деньги — dengi.js, слова — neon.json → tekst.dengi).
// Игрок видит: что он получает, цену из магазина в своей валюте, одну главную кнопку. Пока магазин думает — кнопка ждёт и не жмётся дважды, «Назад» остаётся живой;
// купил — «Куплено» и одна кнопка «Готово»; отменил или магазин отказал — тихая строка, кнопка снова живая. «Восстановить покупки» (требование Apple) — здесь же.
// Рисуется внутри уже открытой шторки настроек (gde), поэтому вид тот же, что у всех окон; свои кнопки — data-mg, меню игры их не трогает.
// Окно «Полный поход» (o.pohod: { sektorov, urovnej, strazhej } — что впереди): та же рамка и те же кнопки data-mg, деньги — DN.kupitPohod.
function oknoPohoda(o) { const { TX, DN } = o, kupl = DN.estPohod();
  return `<h1>${TX('dengi.pohod_zag')}</h1>` + (kupl ? `<p class="mgda">${TX('dengi.spasibo')}</p><p class="mgchto">${TX('dengi.pohod_otkryt')}</p>` : `<p class="mgchto">${TX('dengi.pohod_chto', o.pohod)}</p><p class="tih mgraz">${TX('dengi.navsegda')} ${TX('dengi.pohod_vdvoem')}</p>`)
    + `<p class="tih mgsoob" aria-live="polite"></p>`
    + (kupl ? `<button class="gl" data-mg="nazad">${TX('dengi.gotovo')}</button>` : `<button class="gl" data-mg="kupit">${TX('dengi.kupit_kn', { c: DN.cenaPohoda() })}</button><button class="vtor mgv" data-mg="vosst">${TX('dengi.vosst')}</button><button class="vtor mgv" data-mg="nazad">${TX('dengi.nazad')}</button>`);
}
export function oknoPokupki(o) { if (o.pohod) return oknoPohoda(o); // o: { TX, DN, posle — после скольких поражений подряд появляется пропуск } → HTML по состоянию: куплено или нет
  const { TX, DN } = o, kupl = DN.estBezReklamy();
  return `<h1>${TX('dengi.zagolovok')}</h1>` + (kupl ? `<p class="mgda">${TX('dengi.spasibo')}</p><p class="mgchto">${TX('dengi.vklyucheno', { n: o.posle })}</p>` : `<p class="mgchto">${TX('dengi.chto', { n: o.posle })}</p><p class="tih mgraz">${TX('dengi.navsegda')}</p>`)
    + `<p class="tih mgsoob" aria-live="polite"></p>`
    + (kupl ? `<button class="gl" data-mg="nazad">${TX('dengi.gotovo')}</button>` : `<button class="gl" data-mg="kupit">${TX('dengi.kupit_kn', { c: DN.cena() })}</button>`)
    + (kupl ? '' : `<button class="vtor mgv" data-mg="vosst">${TX('dengi.vosst')}</button><button class="vtor mgv" data-mg="nazad">${TX('dengi.nazad')}</button>`); // куплено — восстанавливать нечего, одна кнопка «Готово»
}
// Открыть окно в gde; nazad() — вернуть настройки. Возвращает { zhdet() } — идёт ли запрос к магазину (для проверки).
// Короткая плашка вверху экрана: говорит одно и гаснет сама (после пропуска — «Уровень пропущен», чтобы карта не менялась молча).
export function plashka(tekst, ms) {
  let e = document.getElementById('mgplashka'); if (!e) { e = document.createElement('div'); e.id = 'mgplashka'; e.setAttribute('role', 'status'); document.body.appendChild(e); }
  e.textContent = tekst; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), ms);
}
export function otkrytPokupku(gde, o) {
  const { TX, DN, nazad } = o; let zhdet = false; const est = () => o.pohod ? DN.estPohod() : DN.estBezReklamy(); // какая покупка в этом окне
  const ris = soob => { gde.innerHTML = (gde.classList.contains('shtorka') ? '<i class="ruchka"></i>' : '') + oknoPokupki(o); gde.dataset.mgokno = '1'; if (soob) gde.querySelector('.mgsoob').textContent = soob; };
  const zhdat = (b, tekst) => { zhdet = true; for (const q of gde.querySelectorAll('button:not([data-mg="nazad"])')) q.disabled = true; b.textContent = tekst; b.classList.add('mgzhd'); }; // «Назад» живая и в ожидании: зависший магазин игрока не запирает
  const zakryt = () => { gde.onclick = null; delete gde.dataset.mgokno; };
  gde.onclick = async e => { const b = e.target.closest('button[data-mg]'); if (!gde.querySelector('[data-mg]')) { zakryt(); return; } /* окно уже перерисовано меню — снять себя */ if (!b || !gde.dataset.mgokno) return; const k = b.dataset.mg;
    if (k === 'nazad') { zakryt(); nazad(); return; } if (zhdet) return;
    if (k === 'kupit') { zhdat(b, TX('dengi.zhdem')); const da = await (o.pohod ? DN.kupitPohod() : DN.kupitBezReklamy()); zhdet = false; if (gde.dataset.mgokno) ris(da ? '' : TX('dengi.ne_proshla')); }
    else if (k === 'vosst') { zhdat(b, TX('dengi.zhdem')); await DN.vosstanovitPokupki(); const da = est(); zhdet = false; if (gde.dataset.mgokno) ris(da ? '' : TX('dengi.vosst_net')); /* нашлась — окно само станет «Куплено» */ } };
  ris(''); return { zhdet: () => zhdet };
}
