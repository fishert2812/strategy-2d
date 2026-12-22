// Участки main.js. Каждый начинается с оператора верхнего уровня, объявляющего имя-якорь, и идёт до следующего якоря.
// Якоря — имена, не номера строк: после чужих правок main.js разметку можно пересчитать тем же списком.
export const UCHASTKI = [
  ['zagruzka', null],         // импорты модулей, D, язык, флаги, хранилище, сохранение
  ['scena', 'renderer'],      // Three.js: сцена, текстуры, razmer
  ['zvuk', 'AC'],             // синтез звука, melodiya
  ['partiya', 'voinI'],       // S, novaya, перезапуск, трофеи, свита
  ['repliki', 'pokazatSop'],  // pokazatSop, skazat, replika, uronCifra: слова соперника над полем
  ['vystrel', 'svIgl'],       // вид выстрела: svUs..svBronyaHq, kolco, iskra, vzryv, puzyr
  ['vystrel2', 'zakonVid'],   // zakonVid, prognoz, svSozdat, svSteny, svKadr, прицел svPricel..svRuka, nit
  ['hod', 'OTZ'],             // sobytiya(): итог хода
  ['itog', 'uchZ'],           // pokazatKonec, лаборатория pokazatOpyty, otpravitGolosa
  ['palec', 'propustit'],     // propustit, ввод пальцем, cv-слушатели
  ['menu', 'menuVid'],        // menu(), doroga, пауза, итог на карте, настройки, клики меню
  ['galaktika', 'GK'],        // gkStart, sozvStart
  ['menu2', 'pobejIz'],       // продолжение меню (pobejIz..kartochka, слушатели меню, sbrosit)
  ['kadr', 'predstMax'],      // сон поля, puls, kadr, kadrIgry
  ['novichok', 'nvRano'],     // nvDom, nvVylet
  ['zapusk', '@posle:nvPervyj'], // восстановление сохранения, первый menu(), version.txt, requestAnimationFrame
];
// Участки, которые для отчёта считаются одним («меню и окна» = menu+galaktika+menu2 или отдельно).
export const GRUPPY = { menu_a: ['menu', 'galaktika'], vystrel_vse: ['vystrel', 'vystrel2'], vid_s_replikami: ['repliki', 'vystrel', 'vystrel2'], menu_vse: ['menu', 'galaktika', 'menu2'], menu_bez_gal: ['menu', 'menu2'] };
