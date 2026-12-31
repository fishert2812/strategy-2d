// Разметка меню «вся сеть»: слова сюда ставит menyu.js из menyu.json.
// Две кнопки без слов подписаны для чтения вслух (VoiceOver) на языке игры: язык выбирает yazyk.js, как в main.js.
const VSLUH = { ru: ['Настройки', 'К моему бою'], en: ['Settings', 'To my battle'] };
let yaz = 'ru'; try { yaz = (await import(new URL('../yazyk.js' + new URL(import.meta.url).search, import.meta.url).href)).yazyk(localStorage, navigator.language); } catch (_) {} // память закрыта или файла нет — подписи русские, меню живо
const [NASTROJKI, K_BOYU] = VSLUH[yaz] || VSLUH.ru;
export const RAZMETKA = `
<canvas class="set"></canvas>
<div class="ten v"></div><div class="ten n"></div>
<div class="vspyshka"></div>

<div class="verh">
  <div>
    <div class="schet"><b class="n"></b><span class="iz"></span></div><div class="nachalo"></div>
    <div class="zag zag_v"></div><div class="zag zag_i"></div>
  </div>
  <button class="shest" aria-label="${NASTROJKI}"><svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 8h10M19 8h3M4 18h3M12 18h10"/><circle cx="16.5" cy="8" r="2.5"/><circle cx="9.5" cy="18" r="2.5"/></svg></button>
</div>

<button class="nazad" aria-label="${K_BOYU}"><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="#ffd9a0" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="3"/><path d="M11 2v4M11 16v4M2 11h4M16 11h4"/></svg></button>

<div class="niz">
  <div class="pan p_pohod"><div class="dvarez" role="group"><button data-r="0"></button><button data-r="1"></button></div><button class="gl igrat"><b></b><i></i></button></div>
  <div class="pan p_vdvoem">
    <div class="ryad druzya"></div>
    <div class="ryad polya"></div>
    <button class="gl drg vyzvat"><b></b><i></i></button>
  </div>
  <div class="pan p_igry"><div class="setka igry"></div></div>
  <nav class="taby">
    <button data-t="pohod"><svg viewBox="0 0 26 26"><path d="M13 13 5 6M13 13l8-6M13 13v9M5 6l-2 5M21 7l2 6"/><circle class="dot" cx="13" cy="13" r="3"/><circle class="dot" cx="5" cy="6" r="1.7"/><circle class="dot" cx="21" cy="7" r="1.7"/><circle class="dot" cx="13" cy="22" r="1.7"/></svg><span></span></button>
    <button data-t="vdvoem"><span class="zel"><svg viewBox="0 0 26 26"><path d="M8 17 18 9"/><circle class="dot" cx="7" cy="18" r="3.6"/><circle cx="19" cy="8" r="3.6"/></svg></span><span></span></button>
    <button data-t="igry"><svg viewBox="0 0 26 26"><circle cx="7.5" cy="7.5" r="3.2"/><circle cx="18.5" cy="7.5" r="3.2"/><circle cx="7.5" cy="18.5" r="3.2"/><circle class="dot" cx="18.5" cy="18.5" r="3.4"/></svg><span></span></button>
  </nav>
</div>

<div class="list"><div><h2></h2></div></div>
`;
