// Разбор С1/С2 после починки: раскол и знак до отрыва (__sv.zhest().zn), вид раскола, П5 (первая в X).
// node razbor_posle.mjs <OUT>/s1_0.json [<OUT>/s1_0.3.json]
import fs from 'node:fs';
for (const f of process.argv.slice(2)) { const V = JSON.parse(fs.readFileSync(f, 'utf8')).filter(z => !z.nezachet), W = V.filter(z => z.zk === 'veter'), B = V.filter(z => z.zk !== 'veter');
  const opis = q => { const r = { n: q.length, odna: 0, pervX: 0, rasZn: 0, rasBezZn: 0, lozhn: 0, vid: {} };
    for (const z of q) { const zn = z.zh && z.zh.zh && z.zh.zh.zn, A = z.nab[0], k0 = z.kuda[A], pervKod = zn ? zn.cel : null, znak = !!zn && (zn.rsk.length > 0 || zn.cel < 0);
      r.odna += z.odna; r.pervX += k0 === z.X;
      if (!z.odna) { znak ? r.rasZn++ : r.rasBezZn++;
        // вид раскола: (а) веер первой разделился — большинство её искр не там, куда пришёл её путь (zn.cel); (б) другая планета не в zn.cel; (в) первая мимо
        const drugie = z.ist.filter(i => i !== A), vid = k0 === -1 ? 'первая мимо всех' : pervKod != null && k0 !== pervKod && drugie.every(i => z.kuda[i] === pervKod) ? 'веер первой: большинство её искр не в планете её пути, другие — в планете её пути' : drugie.some(i => z.kuda[i] !== pervKod) ? 'другая планета не в планете пути первой' : 'прочее';
        r.vid[vid] = (r.vid[vid] || 0) + 1; z._vid = vid; z._znak = znak; }
      else if (znak && zn.rsk.length) r.lozhn++; }
    return r; };
  console.log('\n==', f); for (const [im, q] of [['без ветра', B], ['ветер', W]]) { const r = opis(q); console.log(im, JSON.stringify(r)); }
  console.log('по клеткам (ветер): поле | планет | в одну | раскол со знаком | раскол без знака | первая в X');
  for (const kl of ['4.2', '7.1', '7.3']) for (const k of [2, 3]) { const q = W.filter(z => z.kl === kl && z.k === k), r = opis(q); console.log(`${kl} | ${k} | ${r.odna}/${r.n} | ${r.rasZn} | ${r.rasBezZn} | ${r.pervX}`); }
  console.log('расколы без знака (ветер и без), примеры:'); for (const z of V.filter(z => !z.odna && !z._znak).slice(0, 12)) console.log(' ', z.kl, z.zk, z.nab.join('+'), '→', z.X, 'палец', z.palec.join(','), '| zn', JSON.stringify(z.zh && z.zh.zh && z.zh.zh.zn), '| куда', JSON.stringify(z.kuda), '| искры', JSON.stringify(z.sv), '|', z._vid);
}
// Доля искр: искры других планет жеста, пришедшие туда же, куда большинство искр первой (мера без «большинства» у ведомых). Годится и для данных «до».
for (const f of process.argv.slice(2)) for (const zk of ['bez', 'veter']) { let v = 0, n = 0, vc = 0, nc = 0; for (const z of JSON.parse(fs.readFileSync(f, 'utf8')).filter(z => !z.nezachet && z.zk === zk)) { const A = z.nab[0], k0 = z.kuda[A], zn = z.zh && z.zh.zh && z.zh.zh.zn;
    for (const i of z.ist) if (i !== A) for (const [kuda, k] of Object.entries(z.sv[i])) { n += k; if (+kuda === k0) v += k; if (zn) { nc += k; if (+kuda === zn.cel) vc += k; } } }
  console.log(f, zk, `искры ведомых в главной цели первой: ${v} из ${n} (${(100 * v / n).toFixed(1)} %)` + (nc ? `; в планете пути первой (zn.cel): ${vc} из ${nc} (${(100 * vc / nc).toFixed(1)} %)` : '')); }
// Мера с прошивкой: залп Ядра сильнее цели — хвост летит дальше (sim.js → prodolzh, «прошивка»), и по большинству искр робот
// засчитывал раскол. Здесь жест «в одну», если каждая планета жеста дала хотя бы 1 искру в планету пути первой (zn.cel), а при zn.cel = −1 — все мимо.
for (const f of process.argv.slice(2)) { const V = JSON.parse(fs.readFileSync(f, 'utf8')).filter(z => !z.nezachet), r = {};
  for (const z of V) { const zn = z.zh && z.zh.zh && z.zh.zh.zn; if (!zn) continue; const ok = zn.cel >= 0 ? z.ist.every(i => (z.sv[i] || {})[zn.cel] > 0) : z.ist.every(i => Object.keys(z.sv[i]).every(k => +k === -1));
    const k = z.zk, q = r[k] = r[k] || { n: 0, ok: 0, net: [], znak: 0 }; q.n++; if (ok) q.ok++; else { q.net.push(`${z.kl} ${z.nab.join('+')}→${z.X} zn ${JSON.stringify(zn)} искры ${JSON.stringify(z.sv)}`); if (zn.rsk.length || zn.cel < 0) q.znak++; } }
  for (const [k, q] of Object.entries(r)) { console.log(f, k, `каждая планета в цели залпа: ${q.ok} из ${q.n}; не так: ${q.n - q.ok}, из них со знаком ${q.znak}`); for (const s of q.net.slice(0, 6)) console.log('   ', s); } }
