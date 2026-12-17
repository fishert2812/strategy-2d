// Сила «Полей того вечера»: на каждом поле, где Давид победил 16.12, робот играет против руки Давида как в игре (шарж; FORA — искр в секунду в Ядро соперника, в игре 0,9 × fora_k 0,5 = 0,45).
// node sila_polej.mjs [повторов на поле=20]. Сторона 1: рука Романа (zhivoj.js) и робот «как Роман» (ROB.R). Итог — design/neon_svobodno/revansh_1712/sila_polej.txt.
process.env.IGRA = '1'; process.env.TUNE = JSON.stringify({ fora: { v_sek: +(process.env.FORA || 0) } });
const { partiya } = await import('../zhivoj_1712/vecher.mjs'); const { J } = await import('../zhivoj_1712/lib.mjs');
const V = J('zhivye.json').vecher.david, povt = +(process.argv[2] || 20), stroki = ['поле | расклад | рука Романа берёт | робот «как Роман» берёт | медиана партии, с'], vsego = { a: 0, b: 0, n: 0 };
for (let i = 0; i < V.length; i++) { let a = 0, b = 0; const dl = [];
  for (let k = 0; k < povt; k++) { const r = partiya(V[i], k, 'zhivye'); if (r.itog === 1) a++; dl.push(r.dlit); process.env.ROBOT = 'R'; const q = partiya(V[i], k, 'z12'); if (q.itog === 1) b++; }
  dl.sort((x, y) => x - y); vsego.a += a; vsego.b += b; vsego.n += povt; stroki.push(`${i + 1} | ${V[i]} | ${a} из ${povt} | ${b} из ${povt} | ${dl[povt >> 1].toFixed(0)}`); }
stroki.push(`все | — | ${vsego.a} из ${vsego.n} (${Math.round(100 * vsego.a / vsego.n)} %) | ${vsego.b} из ${vsego.n} (${Math.round(100 * vsego.b / vsego.n)} %) | —`);
console.log(stroki.join('\n')); (await import('node:fs')).writeFileSync(new URL('sila_polej.txt', import.meta.url), stroki.join('\n') + '\n');
