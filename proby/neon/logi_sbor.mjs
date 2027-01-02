// Сборщик логов партий (Роман 12.12: «логи игры!! Чтобы каждую Партию - чтобы массив данных можно было проанализировать»).
// Телефоны сами кладут письма партий в бесплатный ящик MQTT (posylka.js). Ящик держит их недолго, поэтому сборщик
// переносит их в папку (в GitHub Actions — ветка logi, раз в 30 минут) и отвечает телефону «получил»: телефон чистит свой запас.
//   node proby/neon/logi_sbor.mjs sobrat <папка> [секунд слушать, 20] [test]   — письма из ящика в папку
//   node proby/neon/logi_sbor.mjs podtverdit <папка> [test]                    — ответ «получил» по каждому игроку папки
// Папка: <игрок>/<время мс>.json — письмо как есть (с логом log), рядом .jpg — снимок поля, _otchet.txt — «Сообщить об ошибке», _zapusk.json, _hod1.json и _vyhod.json (игру свернули или закрыли: экран и последняя партия) — счёт новичков (открыл игру, первый ход).
// Разбор: node proby/neon/logi_razbor.mjs <папка>.
import fs from 'node:fs'; import path from 'node:path';
import { svyaz } from './svyaz.js';
import { TRUBKA } from './posylka.js';
const D = JSON.parse(fs.readFileSync(new URL('./neon.json', import.meta.url))), K = D.posylka, B = D.onlajn.brokery[K.broker || 0];
const [delo, papka = 'out/logi', ...ost] = process.argv.slice(2), test = ost.includes('test'), sek = +(ost.find(x => /^\d+$/.test(x)) || 20);
const TR = TRUBKA + (test ? '_test' : ''), TR_OK = TRUBKA + '_ok' + (test ? '_test' : '');
const ID = /^[a-z0-9]{8}$/, MAX = 300000, zhdat = ms => new Promise(ok => setTimeout(ok, ms));
// Письмо годно: игрок и время как у игры, размер в пределе. Чужое и битое в ящике общего пользования не берём.
export const godno = (id, t, m, dlina) => ID.test(id) && /^\d{13}$/.test(t) && !!m && typeof m === 'object' && dlina <= MAX;
// Времена писем игрока в папке (последние n) — это и есть ответ «получил».
export const estVPapke = (dir, n = 200) => fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /^\d{13}(_vyhod|_otzyv|_boj|_zapusk|_bag)?\.json$/.test(f)) /* и письма «выход», «запуск», отзыв и «сыграл»: они тоже лежат в запасе телефона и ждут ответа «получил» */.map(f => +f.slice(0, 13)).sort((a, b) => a - b).slice(-n) : [];

async function sobrat() {
  const pis = new Map(); let svyazBylo = false;
  const s = svyaz(B, TR + '/#', TR + '/nikto', (m, t) => pis.set(t.slice(TR.length + 1), m), st => { if (st === 'svyaz') svyazBylo = true; });
  await zhdat(sek * 1000); s.zakryt();
  let novyh = 0, sLogom = 0, snimkov = 0, otchetov = 0, brak = 0, zapuskov = 0; const igroki = new Set();
  for (const [k, m] of pis) {
    const [id, t, vid] = k.split('/'), dlina = JSON.stringify(m).length;
    if (!godno(id, t, m, dlina)) { if (t !== 'x' && t !== 'nikto') brak++; continue; }
    const dir = path.join(papka, id), f = path.join(dir, t); fs.mkdirSync(dir, { recursive: true });
    if (vid === 'kadr') { if (m.kadr && !fs.existsSync(f + '.jpg')) { fs.writeFileSync(f + '.jpg', Buffer.from(String(m.kadr).split(',')[1] || '', 'base64')); snimkov++; } }
    else if (vid === 'otchet') { if (m.otchet && !fs.existsSync(f + '_otchet.txt')) { fs.writeFileSync(f + '_otchet.txt', String(m.otchet) + '\n'); otchetov++; } }
    else if (vid === 'zapusk' || vid === 'hod1' || vid === 'vyhod' || vid === 'boj' || vid === 'otzyv' || vid === 'bag') { if (m.vid === vid && !fs.existsSync(`${f}_${vid}.json`)) { fs.writeFileSync(`${f}_${vid}.json`, JSON.stringify(m) + '\n'); zapuskov++; } } // счёт новичков: открыл игру, первый ход
    else if (!vid) { igroki.add(id); if (!fs.existsSync(f + '.json')) { fs.writeFileSync(f + '.json', JSON.stringify(m) + '\n'); novyh++; if (m.log) sLogom++; } }
  }
  console.log(`ПАСПОРТ сбора: заказано — письма трубки ${TR} за ${sek} с; вышло — связь ${svyazBylo ? 'есть' : 'НЕТ'}, писем в ящике ${pis.size}, игроков ${igroki.size}, новых партий ${novyh} (с подробным логом ${sLogom}), снимков ${snimkov}, отчётов ${otchetov}, писем «запуск» и «первый ход» ${zapuskov}, брак ${brak}; папка ${papka}`);
  return svyazBylo ? 0 : 1; // нет связи — красное: пустой ящик и молчащий ящик не одно и то же
}
async function podtverdit() {
  const ids = fs.existsSync(papka) ? fs.readdirSync(papka).filter(id => ID.test(id)) : [], svezhie = Date.now() - 3 * 864e5; let n = 0, gotov = false;
  const s = svyaz(B, TR_OK + '/nikto', TR_OK + '/nikto', () => {}, st => { gotov = st === 'svyaz'; });
  for (let i = 0; i < 100 && !gotov; i++) await zhdat(100);
  if (gotov) for (const id of ids) { const est = estVPapke(path.join(papka, id)); if (!est.length || est[est.length - 1] < svezhie) continue; s.poslat({ est }, TR_OK + '/' + id, true); n++; }
  await zhdat(1500); s.zakryt();
  console.log(`ПАСПОРТ ответа: заказано — «получил» игрокам с партиями за 3 дня; вышло — связь ${gotov ? 'есть' : 'НЕТ'}, игроков в папке ${ids.length}, ответов ${n}`);
  return gotov ? 0 : 1;
}
if (import.meta.url === 'file://' + process.argv[1]) {
  if (delo !== 'sobrat' && delo !== 'podtverdit') { console.log('Как звать: node proby/neon/logi_sbor.mjs sobrat|podtverdit <папка> [секунд] [test]'); process.exit(2); }
  process.exit(await (delo === 'sobrat' ? sobrat() : podtverdit()));
}
