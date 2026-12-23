// Отдача жеста на доме: из своей клетки тянут искру в красную. Здесь только числа для глаза: рисует dom_zhest.js, правила входа в бой — его же.
// Порядок вызовов: vzyal → tyanet… → otpustil(попал?) → doshla(угол) ; kadr(h) раз в кадр отдаёт вид. Упругое тело — то же, что в бою (uprugo.js).
import { novoeTelo, vmyat, tolknut, kadrTela, mezhdu, tesno, plav } from './uprugo.js';

export function sozdat(C) {
  let moya = novoeTelo(), chuzhaya = novoeTelo(), faza = 'pokoj', t = 0, a = 0, sila = 0, x = 0, y = 0, r = 1, L0 = 0, vsp = 0, drozh = 0;
  const vid = { faza, sila: 0, moya: { dx: 0, dy: 0, vyt: 0, ugol: 0, svet: 0, u: moya.u }, nit: { k: 0, prognut: 0, svet: 0 }, iskra: { k: 0, svet: 0 }, chuzhaya: { dx: 0, dy: 0, vspyshka: 0, u: chuzhaya.u } };
  return {
    // палец лёг на клетку: её середина и радиус в точках экрана
    vzyal(kx, ky, kr) { x = kx; y = ky; r = kr; faza = 'tyanet'; t = L0 = sila = vsp = drozh = 0; moya = novoeTelo(); chuzhaya = novoeTelo(); vid.moya.u = moya.u; vid.chuzhaya.u = chuzhaya.u; vmyat(moya, 0, 0, 1); },
    tyanet(px, py) { if (faza !== 'tyanet') return; const X = (px - x) / r, Y = (py - y) / r; L0 = Math.hypot(X, Y); if (L0 > 0.05) a = Math.atan2(Y, X); sila = Math.tanh(L0 / C.tyaga.polno * 1.5); },
    // popal — искра идёт в клетку; мимо — нить возвращается, входа нет
    otpustil(popal) { if (faza !== 'tyanet') return; const O = C.otdacha, k = popal ? 1 : 0.35; t = 0; drozh = sila; tolknut(moya, a + Math.PI, mezhdu(O.sila, sila) * k); vmyat(moya, a, -mezhdu(O.vmyat, sila) * k, O.shir); faza = popal ? 'letit' : 'nazad'; },
    // искра вошла в красную; ugol — откуда пришла (от красной к ней)
    doshla(ugol) { if (faza !== 'letit') return; const U = C.udar; faza = 'udar'; t = 0; vsp = 1; vmyat(chuzhaya, ugol, -U.vmyat, U.shir); tolknut(chuzhaya, ugol + Math.PI, U.otbros); },
    pokoj() { faza = 'pokoj'; sila = vsp = drozh = 0; moya = novoeTelo(); chuzhaya = novoeTelo(); vid.moya.u = moya.u; vid.chuzhaya.u = chuzhaya.u; },
    kadr(h) {
      const T = C.tyaga, N = C.nit, tyn = faza === 'tyanet' ? 1 : 0; t += h; kadrTela(moya, C.telo, h); kadrTela(chuzhaya, C.telo, h);
      const naz = faza === 'nazad' ? 1 - plav(t / N.nazad_s) : 0, ost = faza === 'letit' || faza === 'udar' ? Math.exp(-t / N.gasnet_s) : naz, u = faza === 'letit' ? Math.min(1, t / C.polet.s) : faza === 'udar' ? 1 : 0;
      const m = vid.moya, c = vid.chuzhaya, sd = tyn * T.sdvig * sila; vid.faza = faza; vid.sila = sila;
      m.dx = (tesno(moya.x, C.telo.sdvig) + Math.cos(a) * sd) * r; m.dy = (tesno(moya.y, C.telo.sdvig) + Math.sin(a) * sd) * r; m.ugol = a; m.vyt = tyn * T.vyt * sila; m.svet = T.svet * sila * (tyn || ost);
      vid.nit.k = tyn ? 1 : faza === 'nazad' ? naz : faza === 'letit' ? 1 - u : 0; vid.nit.svet = sila * (tyn || ost); vid.nit.prognut = tyn ? 0 : N.prognut * r * drozh * Math.sin(t * N.chast * 2 * Math.PI) * Math.exp(-t / N.gasnet_s);
      vid.iskra.k = u ** C.polet.stepen; vid.iskra.svet = faza === 'letit' ? 0.7 + 0.3 * u : tyn * (0.35 + 0.65 * sila);
      if (faza === 'udar') { c.vspyshka = vsp; vsp = vsp < 0.02 ? 0 : vsp * Math.exp(-h / C.udar.vspyshka_s); } else c.vspyshka = 0;
      c.dx = tesno(chuzhaya.x, C.telo.sdvig) * r; c.dy = tesno(chuzhaya.y, C.telo.sdvig) * r;
      if (faza === 'nazad' && t >= N.nazad_s) { faza = 'pokoj'; sila = 0; } if (faza === 'udar' && !vsp && !chuzhaya.zhiv && !moya.zhiv) { faza = 'pokoj'; sila = 0; }
      return vid; },
  };
}
