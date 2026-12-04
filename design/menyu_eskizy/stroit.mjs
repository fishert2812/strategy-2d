import { readFileSync, writeFileSync } from 'fs';
const R = '/home/user/strategy-2d/proby/neon/', E = process.argv[2];
const { kartaSvg, mesta, niti } = await import(R + 'karta.js'); const { primenit } = await import(R + 'opyty.js'); const { galki } = await import(R + 'opyty.js');
const D = JSON.parse(readFileSync(R + 'neon.json', 'utf8')); const P = primenit(D, galki(D.opyty, {})); const K = P.karta, SP = D.soperniki.spisok, IM = P.sektora.spisok.map(s => s.imya);
const css = readFileSync(R + 'index.html', 'utf8').split('\n').filter(l => l.startsWith('#karta')).join('\n');
const tr = n => Array.from({ length: n }, (_, i) => i + 1), zv = n => Object.fromEntries(tr(n).map(i => [i, 1 + (i * 7) % 3]));
const karta = (st, nov = 0, vz = 0, z = zv(st - 1)) => kartaSvg(K, SP, tr(st - 1), st, nov, 6, z, vz, IM);
const base = `<meta charset="utf-8"><style>
*{box-sizing:border-box} body{margin:0;width:390px;height:844px;overflow:hidden;background:#07061a;color:#fff;font-family:ui-rounded,-apple-system,system-ui,sans-serif;position:relative}
.fon{position:absolute;inset:0;background-size:cover} .karta{position:absolute;left:0;right:0;top:0} .karta svg{width:390px;height:auto;display:block} ${css}
#karta path{fill:none;stroke-linecap:round} #karta.velk .ya{stroke-width:1.4} #karta.velk .poch .ya{fill:#0b0a24;opacity:.85} #karta.velk .poch .or{opacity:.06} #karta.velk .kno{fill:#07061a;font-weight:800} #karta.velk .poch .kno{fill:#8d88b8} #karta .ksi{font-weight:700;letter-spacing:.06em;text-transform:uppercase;opacity:.55} #karta .ksi.otk{opacity:.9}
#karta .kz{font-size:15px;stroke-width:2;letter-spacing:1px}
.okno{position:absolute;left:0;right:0;top:104px;bottom:246px;overflow:hidden;-webkit-mask-image:linear-gradient(transparent,#000 28px,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(transparent,#000 28px,#000 calc(100% - 28px),transparent)} .okno .karta{position:absolute}
#karta.velk .kn{display:none} .karta svg{position:relative} #karta.velk .kn.o{stroke-width:12;opacity:.35;filter:blur(3px)} #karta.velk .kn.s{stroke-width:3;filter:drop-shadow(0 0 4px #19e3ff)}
#karta.velk .ya{stroke:none;filter:drop-shadow(0 0 5px #fff)} #karta.velk .moj .ya{fill:#e9fdff;stroke:#19e3ff;stroke-width:2;filter:drop-shadow(0 0 8px #19e3ff) drop-shadow(0 0 16px #19e3ff)} #karta.velk .moj .or{opacity:.45;filter:blur(4px)}
#karta.velk .poch .ya{opacity:.55;filter:drop-shadow(0 0 6px currentColor)} #karta.velk .poch .or{display:none} #karta.velk .poch .or{opacity:.08} #karta.velk .poch .kno{fill:#fff;opacity:.8} #karta.velk .kno{font-weight:800;fill:#07061a}
#karta.velk .tut .ya{fill:#ff3d7f;opacity:1;filter:drop-shadow(0 0 10px #ff3d7f) drop-shadow(0 0 22px #ff3d7f)} #karta.velk .tut .kno{fill:#fff} #karta.velk .tut .or{opacity:.55;filter:blur(5px)}
#karta.velk .serd .ya{fill:#ffe9b0;opacity:1;filter:drop-shadow(0 0 14px #ffb347) drop-shadow(0 0 34px #ff7a2f)} #karta.velk .serd .or{display:none}
#karta .kvz.velk circle{fill:none;stroke:#ffd24a;stroke-width:3;filter:drop-shadow(0 0 6px #ffb300);opacity:.9}
#karta .ksi{font-size:13px}
.uzl{width:40px;height:40px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:17px;color:#fff;background:#ff3d7f;box-shadow:0 0 12px #ff3d7f,0 0 26px #ff3d7f}
.cel b{font-size:14px} .ikon{font-size:18px}
.niz{position:absolute;left:0;right:0;bottom:0;height:330px;background:linear-gradient(rgba(7,6,26,0),rgba(7,6,26,.92) 40%)}
.verh{position:absolute;left:0;right:0;top:0;height:110px;background:linear-gradient(rgba(7,6,26,.85),rgba(7,6,26,0))}
.ugol{position:absolute;top:52px;height:44px;border:1px solid #19e3ff;border-radius:22px;background:rgba(25,227,255,.12);box-shadow:0 0 12px rgba(25,227,255,.5);display:flex;align-items:center;justify-content:center;font-size:16px;padding:0 14px}
.lev{left:12px;width:44px;padding:0;font-size:22px} .prav{right:12px}
.schet{position:absolute;top:52px;left:50%;transform:translateX(-50%);height:44px;display:flex;align-items:center;gap:8px;font-size:16px;font-weight:700;padding:0 14px;border-radius:22px;background:rgba(7,6,26,.55);border:1px solid rgba(255,255,255,.15)} .schet .sz{color:#ffd24a;text-shadow:0 0 8px #ffb300} .schet small{font-weight:500;opacity:.75;font-size:14px}
.gl{display:flex;align-items:center;justify-content:center;width:270px;height:64px;margin:0 auto;border-radius:32px;background:linear-gradient(90deg,#19e3ff,#7b6cff);color:#04122a;font-size:24px;font-weight:900;box-shadow:0 0 26px rgba(25,227,255,.8)}
.vt{display:flex;align-items:center;justify-content:center;width:270px;height:50px;margin:0 auto;border-radius:25px;border:1px solid rgba(255,255,255,.4);font-size:18px}
.vt.mal{width:auto;display:inline-flex;padding:0 20px;height:46px;font-size:16px}
.blok{position:absolute;left:0;right:0;bottom:34px;display:flex;flex-direction:column;gap:12px;align-items:center}
.uz{width:342px;display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:18px;border:2px solid #ff3d7f;background:rgba(255,61,127,.14);box-shadow:0 0 16px rgba(255,61,127,.5)}
.uz .e{font-size:34px} .uz b{display:block;font-size:20px} .uz small{display:block;font-size:14px;opacity:.85;margin-top:2px} .uz .cel{margin-left:auto;text-align:right;font-size:13px;opacity:.9} .uz .cel i{display:block;font-style:normal;font-size:22px}
.lor{position:absolute;top:112px;left:0;right:0;text-align:center;font-size:16px;color:#cfe9ff;text-shadow:0 0 10px #000}
.ten{position:absolute;inset:0;background:rgba(5,4,20,.55)} .ten.sil{background:rgba(5,4,20,.7);backdrop-filter:blur(6px)}
.shtorka{position:absolute;left:0;right:0;bottom:0;border-radius:28px 28px 0 0;background:#0d0b2a;border-top:1px solid rgba(25,227,255,.5);box-shadow:0 -10px 40px rgba(25,227,255,.25);padding:14px 22px 40px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}
.ruchka{width:44px;height:5px;border-radius:3px;background:rgba(255,255,255,.3)}
h1{margin:0;font-size:30px;font-weight:900;letter-spacing:.02em} h1.big{font-size:44px;text-shadow:0 0 18px #19e3ff,0 0 40px #19e3ff} h1.krasn{text-shadow:0 0 18px #ff3d7f,0 0 40px #ff3d7f}
.tih{font-size:15px;opacity:.75;margin:0} .zvb{font-size:40px;color:#ffd24a;letter-spacing:.1em;text-shadow:0 0 12px #ffb300} .zvb s{text-decoration:none;color:#4a4670;text-shadow:none}
.ryad{display:flex;gap:10px;justify-content:center} .str{width:100%;display:flex;align-items:center;justify-content:space-between;padding:12px 4px;border-bottom:1px solid rgba(255,255,255,.08);font-size:18px}
.tum{width:52px;height:30px;border-radius:15px;background:#19e3ff;position:relative;box-shadow:0 0 10px rgba(25,227,255,.6)} .tum::after{content:'';position:absolute;right:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff} .tum.off{background:#3a3760;box-shadow:none} .tum.off::after{left:3px;right:auto}
.drug{width:100%;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05);font-size:17px} .drug .t{width:10px;height:10px;border-radius:50%;background:#3ddc84;box-shadow:0 0 8px #3ddc84} .drug .t.net{background:#555;box-shadow:none} .drug .vt{margin:0 0 0 auto;width:auto;height:40px;padding:0 14px;font-size:15px}
.metka{position:absolute;top:8px;left:8px;background:#ffd24a;color:#07061a;font-weight:900;font-size:13px;padding:3px 8px;border-radius:8px}
.pal{position:absolute;width:56px;height:56px;border-radius:50%;background:radial-gradient(rgba(255,255,255,.55),rgba(255,255,255,0) 70%);transform:translate(-50%,-50%)}
.vver{font-size:13px;opacity:.45}
</style>`;
const fonK = `<div class="fon" style="background-image:url(fon_karta.png);opacity:.35"></div>`, fonP = `<div class="fon" style="background-image:url(fon_pole.png)"></div>`;

const MM = mesta(K, 30), EE = niti(K, MM);
const pautScript = (st, nov) => `<script>(() => { const M = ${JSON.stringify(MM.map(p => [Math.round(p.x), Math.round(p.y)]))}, E = ${JSON.stringify(EE)}, st = ${st}, SC = ${JSON.stringify(K.sektora)};
  const cv = document.querySelector('.karta canvas'), k = 2, w = 390, h = 1950; cv.width = w * k; cv.height = h * k; const g = cv.getContext('2d'); g.scale(k, k); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, hex = (c, a) => { const n = parseInt(c.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; };
  const sek = i => SC[Math.min(4, Math.floor(i / 6))], moj = i => i + 1 < st;
  const pyatno = (x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, hex(c, a)); q.addColorStop(1, hex(c, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  for (let i = 0; i < 30; i++) pyatno(M[i][0], M[i][1], 70, moj(i) ? '#19e3ff' : sek(i), moj(i) ? 0.10 : 0.07); // облака секторов вокруг узлов
  pyatno(M[29][0], M[29][1], 40 + M[29][1] * 0.9, '#ff9a3c', 0.3); pyatno(M[29][0], M[29][1], 60, '#ffe0a0', 0.35); // Сердце: тёплое ядро
  const puchok = (a, b, n, c, al, sh) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, izg = (R() - 0.5) * L * 0.35;
    for (let f = 0; f < n; f++) { const o = (R() - 0.5) * sh * (0.4 + R()), mx = (a[0] + b[0]) / 2 + nx * (izg + o), my = (a[1] + b[1]) / 2 + ny * (izg + o); g.strokeStyle = hex(c, al * (0.4 + R() * 0.6)); g.lineWidth = 0.4 + R() * 0.7; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(mx, my, b[0], b[1]); g.stroke(); } };
  const mel = []; for (let i = 0; i < 70; i++) { const j = Math.floor(R() * 30), r = 40 + R() * 110, f = R() * 6.283; mel.push([M[j][0] + Math.cos(f) * r, M[j][1] + Math.sin(f) * r, j]); } // мелкие узлы вокруг уровней
  for (const p of mel) { puchok(p, M[p[2]], 18, sek(p[2]), 0.07, 30); const q = mel[Math.floor(R() * mel.length)]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 160) puchok(p, q, 14, sek(p[2]), 0.05, 26); g.fillStyle = hex('#ffffff', 0.5); g.beginPath(); g.arc(p[0], p[1], 0.8 + R(), 0, 6.3); g.fill(); pyatno(p[0], p[1], 6, sek(p[2]), 0.4); }
  for (const [i, j] of E) { const lit = moj(i) && moj(j), gl = j === i + 1; puchok(M[i], M[j], lit ? 46 : gl ? 30 : 14, lit ? '#19e3ff' : sek(j), lit ? 0.55 : gl ? 0.32 : 0.14, lit ? 22 : gl ? 26 : 20); } // путь: пучки волокон между уровнями
})();<\/script>`;
const kartaV = (st, _s, nov = 0, vz = 0, na = 250, uz = 0) => { const M = mesta(K, 30), sdvig = M[(uz || nov || st) - 1].y - na; return `<div class="okno"${nov ? ' style="bottom:330px"' : ''}><div class="karta" style="top:${-sdvig}px"><canvas style="position:absolute;left:0;top:0;width:390px;height:1950px"></canvas>${karta(st, nov, vz)}</div></div>` + pautScript(st, nov); };
const verh = (zv, zvan) => `<div class="ugol lev">⚙</div><div class="schet"><span class="sz">★ ${zv}</span><small>/90</small></div><div class="ugol prav">Вдвоём</div>`;
const ekrany = {
'1_glavnyj_novichok': fonK + kartaV(1, 0, 0, 0, 360) + `<div class="niz"></div>` + verh(0, 'Проблеск') + `<div class="blok"><p class="tih" style="opacity:.9;font-size:16px">Зажигай узлы. Дойди до Сердца.</p><div class="uz"><span class="uzl">1</span><span><b>Узел 1</b><small>Окраина</small></span></div><div class="gl">Играть</div></div>`,
'2_glavnyj_uzel10': fonK + kartaV(10, 1080, 0, 12) + `<div class="niz"></div>` + verh(18, 'Огонёк') + `<div class="blok"><div class="uz"><span class="uzl">10</span><span><b>Узел 10</b><small>Пояс · Попкорн</small></span><span class="cel"><b>Успей</b><br>15 планет за 50 с</span></div><div class="gl">Играть</div></div>`,
'3_kartochka_zazhzhennogo': fonK + kartaV(10, 1080, 0, 12) + verh(18, 'Огонёк') + `<div class="ten"></div><div class="shtorka"><div class="ruchka"></div><h1>Узел 7</h1><p class="tih">Пояс · Попкорн</p><div class="zvb">★★<s>★</s></div><p class="tih">Третья ★: не отдай ни одной планеты</p><div class="gl">Переиграть</div></div>`,
'4_kartochka_zakrytogo': fonK + kartaV(10, 0, 0, 12, 200, 14) + verh(18, 'Огонёк') + `<div class="ten"></div><div class="shtorka"><div class="ruchka"></div><h1>Узел 14</h1><p class="tih">Течения · Ветер</p><p style="font-size:17px;margin:6px 0 2px">Откроется после узла 13</p><div class="gl">К узлу 10</div></div>`,
'11_vsya_karta_do_serdca': fonK + kartaV(10, 0, 0, 0, 52, 30) + verh(18, 'Огонёк') + `<div class="blok"><div class="uz" style="border-color:#ffb347;background:rgba(255,179,71,.12);box-shadow:0 0 16px rgba(255,150,50,.5)"><span class="uzl" style="background:#ffb347;box-shadow:0 0 14px #ff7a2f">30</span><span><b>Сердце галактики</b><small>Зажги все 29 узлов</small></span></div><div class="gl">К узлу 10 ↓</div></div>`,
'5_pauza': fonP + `<div class="ten sil"></div><div class="shtorka"><h1>Пауза</h1><p class="tih">Узел 10 · 0:47</p><div class="gl">Продолжить</div><div class="vt">Заново</div><div class="vt">Карта</div></div>`,
'6_pobeda_na_karte': fonK + kartaV(11, 0, 10, 0, 250) + verh(20, '') + `<div class="niz"></div><div class="blok"><h1 class="big" style="font-size:36px">Узел 10 зажжён</h1><div class="zvb">★★<s>★</s></div><p class="tih">Время 51 с</p><div class="gl">Дальше ›</div><div class="vt mal">↻ Ещё раз за ★</div></div>`,
'7_porazhenie': fonP + `<div class="ten sil"></div><div class="blok" style="bottom:60px"><h1 class="big krasn">Ядро погасло</h1><p class="tih">Узел 10 · 1:12</p><div style="height:20px"></div><div class="gl">Реванш</div><div class="vt">Карта</div></div>`,
'8_vdvoem': fonK + kartaV(10, 1080, 0, 12) + verh(18, 'Огонёк') + `<div class="ten"></div><div class="shtorka"><div class="ruchka"></div><h1>Вдвоём</h1><p class="tih">Друг откроет ссылку — начнётся партия</p><div class="gl">Позвать друга</div><div class="vt">Ввести код</div><div style="width:100%;display:flex;flex-direction:column;gap:8px;margin-top:6px"><div class="drug"><span class="t"></span>Давид<span class="vt">Позвать</span></div><div class="drug"><span class="t net"></span>Димон<span class="vt">Позвать</span></div></div></div>`,
'9_nastrojki': fonK + kartaV(10, 1080, 0, 12) + verh(18, 'Огонёк') + `<div class="ten"></div><div class="shtorka" style="gap:4px"><div class="ruchka"></div><h1 style="margin-bottom:6px">Настройки</h1><div class="str">Звук<span class="tum"></span></div><div class="str">Дрожь экрана<span class="tum"></span></div><div class="str">Как играть<span>›</span></div><div class="str">Перенос прогресса<span>›</span></div><div class="str">Сообщить об ошибке<span>›</span></div><div class="str" style="color:#ff6b8a;border:0">Сбросить прогресс<span></span></div><p class="vver" style="font-size:14px;opacity:.6">Неон 63</p></div>`,
'10_vyzov_dnya': fonK + kartaV(10, 1080, 0, 12) + verh(18, 'Огонёк') + `<div class="ten"></div><div class="shtorka"><div class="ruchka"></div><h1 style="color:#ffd24a;text-shadow:0 0 14px #ffb300">Вызов дня</h1><p class="tih">Одно поле на весь день. Бей своё время.</p><p style="font-size:18px;margin:4px 0;color:#ffd24a">Твоё лучшее: 48 с</p><div class="gl">Принять вызов</div></div>`,
};
for (const [k, v] of Object.entries(ekrany)) writeFileSync(`${E}/${k}.html`, base + v);
console.log(Object.keys(ekrany).join(' '));
