// vdvoem_ekran.js — ясный экран «Вдвоём» (АРИЗ design/neon_svobodno/vdvoem_vhod_2212/ariz_yasnyj_vdvoem_2312.md): друг, поле, «Играть». Остальное — на втором экране за словом «Сменить».
// Имя друга приходит готовой разметкой из druzya.js → glavnyj: там оно очищено и экранировано.
export const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);

// glav — { id, vnutri, v: в сети } или null (играть ещё не с кем), pole — { imya } или null (моста нет, поле выберет игра)
export const glavnyj = (T, { glav, pole, kod }) => `<button class="gotovo" data-m="d_otmena">${T('most.domoj')}</button><h1>${T('zagolovok')}</h1><div class="ydvoe">`
  + `<button class="yst" data-m="d_kto"><span class="${glav ? 'glavd' : 'yndrug'}">${glav ? '' : `<i class="ava">+</i><span class="gdim"><b>${T('novyj_drug')}</b></span>`}</span><u class="ysm">${T('smenit')}</u></button>`
  + (pole ? `<button class="yst ypole" data-m="d_pole"><canvas class="ykarta"></canvas><span class="gdim"><small>${T('pole')}</small><b class="ypim">${esc(pole.imya)}</b></span><u class="ysm">${T('smenit')}</u></button>` : '')
  + `<button class="gl yigrat" data-m="${glav ? 'dr_zov' : 'd_pozvat'}">${T('igrat')}</button><p class="tih ypods">${T(glav && glav.v ? 'chto_zov' : 'chto_ssylka')}</p></div><button class="ykod" data-m="d_vvod">${T('prislal_kod')}</button><div class="kodblok">${kod}</div><p class="tih" id="dsoob"></p>`;

export const kto = (T, spisok, pech = '') => `<button class="gotovo" data-m="d_nazad">${T('nazad')}</button><h1>${T('s_kem')}</h1><button class="gl" data-m="d_pozvat">${T('pozvat_novogo')}</button>${pech}${spisok}`;

const CVET = ['#8b93b8', '#2fd6ff', '#ff4f86'];
export function narisovat(cv, pole, D = Math.min(3, globalThis.devicePixelRatio || 1)) { // поле в миниатюре: своё Ядро внизу, те же цвета, что на мосту и в бою
  const w = cv.clientWidth || 96, h = cv.clientHeight || 132; cv.width = w * D; cv.height = h * D; const X = cv.getContext('2d'); X.scale(D, D); if (!pole || !pole.doma.length) return;
  const mx = Math.max(...pole.doma.map(d => Math.abs(d.x) + 1)), my = Math.max(...pole.doma.map(d => Math.abs(d.y) + 1)), m = Math.min(w / 2 / mx, h / 2 / my), P = (x, y) => [w / 2 + x * m, h / 2 - y * m];
  for (const k of pole.kamni || []) { const [x, y] = P(k.x, k.y); X.fillStyle = '#4a4a6a'; X.beginPath(); X.arc(x, y, Math.max(1.6, k.r * m), 0, 7); X.fill(); }
  for (const d of pole.doma) { const [x, y] = P(d.x, d.y), r = Math.max(3.4, d.r * m * 1.3), c = CVET[d.vlad || 0], sv = (R, a, b, dx = 0) => { const g = X.createRadialGradient(x - dx, y - dx, 0, x, y, R); g.addColorStop(0, a); g.addColorStop(1, b); X.fillStyle = g; X.beginPath(); X.arc(x, y, R, 0, 7); X.fill(); };
    if (d.vlad) sv(r * 2.4, c + '88', c + '00'); sv(r, '#ffffff', c, r * 0.4); } }
;(globalThis.__sb || (globalThis.__sb = {}))['9c5b822'] = 1;
