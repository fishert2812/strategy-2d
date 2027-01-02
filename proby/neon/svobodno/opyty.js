// Опыты «Неона»: каждая новинка — выключатель. Игра сама включает их в случайных партиях и записывает,
// как быстро игрок жмёт «Ещё партия», темп касаний и бросил ли партию. Сводка показывает, что работает.
export function galki(spisok, ruchnye) { // галочки в настройках: ruchnye[k] 'vkl' | 'vykl'; без выбора новинка включена (кроме помеченных vykl в числах)
  const vkl = {}; for (const o of spisok) vkl[o.k] = ruchnye[o.k] ? ruchnye[o.k] === 'vkl' : !o.vykl; return vkl;
}
export function vybrat(spisok, ruchnye, zakon = null) { // что включено в партии: галочки, а из законов стола только вынутый из шляпы
  const vkl = galki(spisok, ruchnye); for (const o of spisok) if (o.zakon) vkl[o.k] = o.k === zakon; return vkl;
}
const slit = (kuda, chto, verh = true) => { for (const k in chto) { const v = chto[k]; if (verh && kuda[k] == null) continue; if (v && typeof v === 'object' && !Array.isArray(v) && kuda[k] && typeof kuda[k] === 'object') slit(kuda[k], v, false); else kuda[k] = v; } }; // раздела нет в партии (новинка снята) — правке нечего менять
// Набор чисел: какой сейчас стоит ('original', 'legkij' или 'svoi', если галочки группы расставлены вручную иначе) и как поставить набор разом.
export function nabor(D, ruchnye) { const g = galki(D.opyty, ruchnye), ch = D.opyty.filter(o => o.gruppa === 'chisla' && !o.vne); const n = D.nabory.spisok.find(n => ch.every(o => g[o.k] === n.vkl.includes(o.k))); return n ? n.k : 'svoi'; }
export function postavitNabor(D, ruchnye, k) { const n = D.nabory.spisok.find(n => n.k === k); for (const o of D.opyty) if (o.gruppa === 'chisla' && !o.vne) ruchnye[o.k] = n.vkl.includes(o.k) ? 'vkl' : 'vykl'; return ruchnye; }
export function primenit(D, vkl) { // числа партии: выключенный опыт убирает свой раздел
  if (vkl.put && !vkl.lestnica) vkl = { ...vkl, lestnica: true }; // поход без ступеней — пустой экран вместо карты (Роман 05.12): путь держит лестницу включённой
  const P = JSON.parse(JSON.stringify(D));
  if (!vkl.cep) delete P.cep; if (!vkl.kombo) delete P.kombo; if (!vkl.takt) delete P.takt; if (!vkl.rezh && P.rezh) P.rezh.vkl = false;
  if (vkl.delom && P.delom) for (const t in P.delom.doma) Object.assign(P.doma[t], P.delom.doma[t]); else delete P.delom;
  if (!vkl.slava) delete P.slava; if (!vkl.put) delete P.put; if (!vkl.shag) delete P.shag; if (!vkl.svita) delete P.svita; if (!vkl.stol) delete P.stol; if (!vkl.karta || !vkl.put) delete P.karta; if (!vkl.zhar) delete P.zhar; if (!vkl.chervo) delete P.chervo; if (!vkl.zvezdy || !vkl.put) delete P.zvezdy; if (!vkl.uspej || !vkl.put) delete P.uspej; if (!vkl.derzhis || !vkl.put) delete P.derzhis; if (!vkl.posev) delete P.posev; if (!vkl.pochka) delete P.pochka; if (!vkl.sektora || !vkl.put || !vkl.lestnica) delete P.sektora; else { P.put.liga = P.sektora.po; P.lestnica.zvanie_kazhdye = P.sektora.po; } if (!vkl.set) delete P.set; else if (!vkl.usiki) delete P.set.usiki; if (!vkl.rozhd) delete P.rozhd; if (!vkl.vyzov) delete P.vyzov; if (!vkl.lestnica) delete P.lestnica; if (!vkl.sshibka) delete P.sshibka; if (!vkl.golos) delete P.golos;
  if (!vkl.pocherk) delete P.pocherk; // почерк игрока: без галочки игра его не пишет
  if (!vkl.svob) delete P.svob; // свободный выстрел (проба /neon/svobodno/)
  else if (P.svob.bronya_hq) P.doma.hq.bronya = P.svob.bronya_hq;
  if (!vkl.um) delete P.um; // ум соперника: без галочки бот ходит по-старому
  if (!vkl.itog1) delete P.itog1; // итог в одну кнопку
  if (!vkl.itogk || !vkl.itog1) delete P.itogk; // итог победы на карте
  if (!vkl.vzk || !vkl.vyzov || !vkl.karta) delete P.vzk; // вызов дня вспышкой на карте
  if (!vkl.zvuk8) delete P.zvuk8; // звуковой язык
  if (!vkl.kopiya) delete P.kopiya; // прогресс не пропадает
  if (!vkl.novichku) delete P.novichku; // понятно новичку: узел словом, подписи полосы, круг Пушки при выстреле
  if (!vkl.neyron) delete P.neyron; // планета — живой узел
  if (!vkl.pautina) delete P.pautina; // фон — космическая паутина
  if (!vkl.domUgol || !vkl.lab) delete P.domUgol; // дом в один экран: ⚙ в углу
  if (!vkl.otlozh || !vkl.sohr) delete P.otlozh; // партия похода ждёт вызова дня и переигровки
  if (!vkl.zhurnal) delete P.zhurnal; // журнал партий для живой проверки
  if (!vkl.logi) delete P.logi; // подробный лог партии для разбора
  if (!vkl.uroki || !vkl.put) delete P.uroki; // узлы-уроки 1–3
  if (!vkl.uchitsya || !vkl.put || !vkl.sektora) delete P.uchitsya; // после узла 30 сеть учится на игроке
  if ((!vkl.fin || !vkl.karta) && P.karta) delete P.karta.fin; // финал волной по карте
  if (P.sozv && !vkl.vstrecha) delete P.sozv.vstrecha;
  if (!vkl.etalon) delete P.etalon; // проба блока «поле растёт» (книга доводки, блок 1)
  if (!vkl.novichok) delete P.novichok; // первые пять минут (книга доводки, блок 2)
  if (P.novichok && P.novichok.urok1_fermy && P.uroki && P.uroki.uzly[1]) { for (const d of P.uroki.uzly[1].doma) d[2] = 'korzina'; if (P.uroki.uzly[1].slovo) P.uroki.uzly[1].zhest = 1; } if (P.novichok && P.novichok.urok3 && P.uroki && P.uroki.uzly[3]) Object.assign(P.uroki.uzly[3], P.novichok.urok3); /* урок 2.1: одна пара Турбо вместо слов и Пушки */ // дорога первого урока — одни Фермы: новые виды планет приходят по одному, позже; слово урока 1 — подсказка жеста
  if (P.sozv && (!vkl.kometa || !vkl.vyzov)) delete P.sozv.kometa; if (P.sozv && !vkl.pobej) delete P.sozv.pobej; if (P.sozv && !vkl.sekcel) delete P.sozv.sektor_vid; if (P.sozv && !vkl.rekdrug) delete P.sozv.rek; if (P.sozv && (!vkl.nebo || !vkl.kometa || !vkl.vyzov)) delete P.sozv.nebo; if (P.sozv && P.sozv.nebo && !vkl.nebocel) delete P.sozv.nebo.cel; if (P.sozv && !vkl.final) delete P.sozv.final; if (P.sozv && !vkl.osnova) delete P.sozv.osnova; if (P.sozv && (!vkl.svet || !vkl.osnova)) delete P.sozv.svet; if (P.sozv && (!vkl.kamera || !vkl.osnova)) delete P.sozv.kamera; if (P.sozv && (!vkl.vostorg || !vkl.kamera || !vkl.osnova)) delete P.sozv.vostorg; if (P.sozv && !vkl.strazsvet) delete P.sozv.straz_pobezhden;
  if (!vkl.sozv || !vkl.blok5 || !vkl.velk || !vkl.karta || !vkl.put) delete P.sozv; // карта из звёзд стоит на блоках и большой карте
  if (!vkl.zakonvid) delete P.zakon_vid; // закон виден делом: без галочки прежний значок у Ядра соперника
  if (!vkl.zona) delete P.zona_pushki; // зона огня Пушки: без галочки прежнее тонкое кольцо
  if (!vkl.rezhisser || !vkl.konstr || !vkl.blok5) delete P.rezhisser; // Режиссёр выбирает из вариантов конструктора: без конструктора выбирать не из чего
  if (!vkl.konstr || !vkl.blok5) delete P.konstruktor; // конструктор уровней: без галочки игра берёт заготовки urovni.json (main.js читает галочку при загрузке)
  if (!vkl.krivaya || !vkl.blok5) delete P.krivaya; if (!vkl.ramka && P.sozv) delete P.sozv.ramka; // кривая силы: старт Ядра соперника по месту уровня
  if (!vkl.dengi) delete P.dengi; // реклама за награду и покупка «Без рекламы» (только в приложении)
  if (!vkl.lab) delete P.lab; // лаборатория отдельно от окна игрока
  if (!vkl.sohr) delete P.sohr; // сохранение партии
  if (!vkl.pere || !vkl.put) delete P.pere; // переигровка узла и честный реванш
  for (const o of D.opyty) if (o.pravka && vkl[o.k]) slit(P, o.pravka); if (P.svob && P.svob.vertushka && !vkl.sv_vertushka) delete P.svob.vertushka; /* «дуло в миг выстрела» правит пушку и не заводит её сама */
  if (vkl.svob && P.svob && P.svob.veter_k && P.veter) P.veter = { ...P.veter, sila: P.veter.sila * P.svob.veter_k }; // свободный выстрел: ветер слабее обычного — сносит, но поправка по силам пальцу. После правок галочек: «Прежний быстрый полёт» меняет и ветер
  for (const o of D.opyty) if (o.vyklyuchatel) { const p = o.vyklyuchatel.split('.'); let q = P; for (const k of p) q = q && q[k]; if (q && typeof q === 'object') q.vkl = !!vkl[o.k]; } // галочка-выключатель: раздел чисел (путь «svob.promah») включён ровно тогда, когда стоит галочка; в числах он лежит выключенным // правка чисел: меняет только те разделы, что остались в партии
  if (P.svob && P.svob.stavka && P.svob.stavka.vkl && P.svob.bot && P.svob.bot.ruka) P.svob.bot.ruka.vkl = true; // «Ставка» (sv_stavka): прицел компьютера виден — без руки ставку не прочесть
  for (const o of D.opyty) if (o.zakon && !vkl[o.k]) delete P[o.k]; // закон стола: в партии только тот, что вынут из шляпы
  if (P.popkorn) { Object.assign(P.pole, P.popkorn.pole); P.nichyi.garnizon = P.popkorn.garnizon; delete P.cep; for (const t in P.doma) if (t !== 'hq') { P.doma[t].potolok = P.popkorn.potolok; P.doma[t].rost *= P.popkorn.rost_k; } Object.assign(P.doma.hq, P.popkorn.hq); P.doma.katushka.radius = P.popkorn.radius_pushki; } // цепная реакция на крошечных башнях кончает партию сама за 10 с
  return P;
}
// «Дуэль законов» (svob.duel_zakonov): у каждой стороны свой закон поля в одной партии. Пару и кто что получил решает семя партии — у обоих игроков одно.
// Вернёт [закон стороны 1, закон стороны 2] и впишет их в числа партии P (tolko — сторона закона) или null, если закон выключен.
// nomer — номер партии телефона (игра с компьютером): пара держится две партии, во второй стороны меняются законами. Законы стола в такой партии сняты. sila — числа закона в дуэли (сила пар выровнена замером).
export function duelZakonov(D, P, semya, nomer = null) { const Z = P.svob && P.svob.duel_zakonov; if (!Z || !Z.vkl) return null; const s = semya >>> 0, p = Z.pary[(nomer == null ? s : nomer >> 1) % Z.pary.length], q = (nomer == null ? (s >>> 5) & 1 : nomer & 1) ? [p[1], p[0]] : [p[0], p[1]]; for (const o of D.opyty) if (o.zakon) delete P[o.k];
  for (const kto of [1, 2]) { const k = q[kto - 1]; const sl = Z.sila && Z.sila[k] || {}; if (k === 'promah') P.svob.promah = { ...P.svob.promah, ...sl, vkl: true, tolko: P.svob.promah.vkl && !P.svob.promah.tolko ? 0 : kto }; else P[k] = { ...D[k], ...sl, tolko: kto }; } return q; }
// Секунда славы: один раз в жизни на вид башни. videl — что уже показано (хранится в телефоне); вернёт true и запомнит.
export function slava(videl, tip) { if (videl[tip]) return false; videl[tip] = 1; return true; }
// Голоса и цифры одной строкой: Роман жмёт «Отправить голоса», текст ложится в буфер, он вставляет его в чат.
export function pismo(sv, spisok, vkl, golosa, ver) {
  const f = x => x == null ? '—' : Math.round(x * 10) / 10, st = q => `${q.n} п., до «Ещё» ${f(q.esche)} с, ушёл ${q.ushel == null ? '—' : Math.round(q.ushel * 100) + '%'}`;
  return `Голоса «Неон» ${ver || ''}, партий ${sv.vsego.n}\n` + sv.opyty.map(o => `${golosa[o.k] > 0 ? '👍' : golosa[o.k] < 0 ? '👎' : '·'} ${o.imya}: ${vkl[o.k] ? 'вкл' : 'выкл'} (с ней ${st(o.s)}; без ${st(o.bez)})`).join('\n');
}
const mediana = a => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y); return b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2; };
// Партия «ушёл»: «Ещё партия» не нажата, а после неё уже была другая запись или прошло больше predel_s.
export function svodka(zhurnal, spisok, seichas, predel_s = 600) {
  const ushel = (z, i) => z.esche == null && (i < zhurnal.length - 1 || seichas - z.kogda > predel_s);
  const schet = zs => { const dopisany = zs.filter(q => q.z.esche != null || ushel(q.z, q.i)); return { n: zs.length, esche: mediana(zs.filter(q => q.z.esche != null).map(q => q.z.esche)), ushel: dopisany.length ? dopisany.filter(q => ushel(q.z, q.i) || q.z.brosil).length / dopisany.length : null, temp: mediana(zs.filter(q => q.z.temp).map(q => q.z.temp)) }; };
  const vse = zhurnal.map((z, i) => ({ z, i }));
  return { vsego: schet(vse), opyty: spisok.map(o => ({ k: o.k, imya: o.imya, s: schet(vse.filter(q => q.z.vkl && q.z.vkl[o.k])), bez: schet(vse.filter(q => q.z.vkl && q.z.vkl[o.k] === false)) })) };
}
