// Замер пробы «поле растёт»: доля побед и длина партии по уровням блока (по умолчанию 3) и у стража сектора, как в игре (Дирижёр, Режиссёр).
// ET=1 DIR=1 POHOD_DIR=1 REZH=1 node proby/neon/progon_et.mjs [походов] [блок]   — без ET те же места на прежних полях.
const { pohod, ROBOTY } = await import('./progon_urovni.mjs');
const N = +(process.argv[2] || 12), B = +(process.argv[3] || 3), sred = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] || 0;
const kl = [1, 2, 3, 4, 5].map(u => B + '.' + u).concat(B % 3 === 0 ? ['B' + B / 3, 'B' + B / 3 + 'b'] : []);
console.log(`ПАСПОРТ: заказано блок ${B}, походов ${N}, поля ${process.env.ET ? 'пробы (urovni_et.json)' : 'прежние'}`);
for (const [im, rb] of Object.entries(ROBOTY)) { const z = []; for (let k = 0; k < N; k++) z.push(...pohod(rb, 1000 * k + 11, true, 60 * B + 80).zap.filter(q => kl.includes(q.kl)));
  console.log(im.padEnd(10), kl.map(k => { const a = z.filter(q => q.kl === k), w = a.filter(q => q.win); return `${k} ${Math.round(100 * sred(a.map(q => +q.win)))}% ${Math.round(med(w.map(q => q.t)))}с n${a.length}`; }).join(' | ')); }
