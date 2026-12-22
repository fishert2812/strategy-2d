// Запуск замера: node progon.mjs <pohod|blok> --out файл.jsonl [ключи]. Одна строка файла — одна партия. Ключи и примеры — README.md.
import { existsSync, writeFileSync, appendFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { pohod, NASTR, ROBOTY, VERSIYA, GALKI, NE_UMEET } from './zhivoj.mjs';

if (!isMainThread) { const { nastr, bloki, sdvig } = workerData; parentPort.on('message', s => { if (s == null) return parentPort.close(); parentPort.postMessage({ s, partii: pohod(s, nastr, bloki, { sdvig }).partii }); }); }
else {
  const stop = t => { console.error('  ' + t); process.exit(1); };
  const { values: k, positionals: [vid] } = parseArgs({ allowPositionals: true, options: Object.fromEntries(['out', 'semena', 'bloki', 'robot', 'drozh', 'mera', 'popytok', 'sopernik', 'polya', 'pristrel', 'faza2', 'zerkalo', 'galki', 'pravka', 'sdvig', 'potokov', 'dt', 'predel'].map(i => [i, { type: 'string' }])) });
  if (!['pohod', 'blok'].includes(vid) || !k.out) stop('node progon.mjs <pohod|blok> --out файл.jsonl [--semena 0-8] [--bloki 1-15] [--mera rastet|nol] … — все ключи в README.md');
  if (existsSync(k.out)) stop(`${k.out} уже есть: дай другое имя, старый замер не затираю`);
  const para = (t, net) => { if (t == null) return net; const m = t.match(/^(\d+)(?:-(\d+))?$/); if (!m) stop(`«${t}»: нужно «от-до», например 0-8`); return [+m[1], +(m[2] ?? m[1])]; };
  const iz = (im, spisok) => { if (k[im] != null && !spisok.includes(k[im])) stop(`--${im} ${k[im]}: есть ${spisok.join(', ')}`); return k[im]; };
  const chislo = (im, min) => { if (k[im] == null) return undefined; const x = +k[im]; if (!(x >= min)) stop(`--${im} ${k[im]}: нужно число от ${min}`); return x; };
  const js = im => { try { return k[im] ? JSON.parse(k[im]) : undefined; } catch (e) { stop(`--${im}: ${e.message}`); } };
  const da = im => iz(im, ['0', '1']);
  const svoi = { robot: iz('robot', ROBOTY), drozh: k.drozh === 'net' ? null : chislo('drozh', 0), mera: iz('mera', ['rastet', 'nol']), popytok: chislo('popytok', 1) ?? (k.mera === 'nol' ? 1 : undefined), sopernik: iz('sopernik', ['zhivoj', 'novichok']), polya: iz('polya', ['igra', 'raznye']),
    pristrel: iz('pristrel', ['zhrebij', '0', '1']), faza2: da('faza2') == null ? undefined : k.faza2 === '1', dt: k.dt ? 1 / chislo('dt', 10) : undefined, predel_s: chislo('predel', 30), pravka: js('pravka'), galki: { ...js('galki'), ...(da('zerkalo') === '0' ? { zerkalo: 'vykl' } : {}) } };
  const nastr = { ...NASTR, ...Object.fromEntries(Object.entries(svoi).filter(([, v]) => v !== undefined)) }, bloki = para(k.bloki, vid === 'blok' ? [1, 1] : [1, 15]), [ot, po] = para(k.semena, vid === 'blok' ? [0, 79] : [0, 7]), sdvig = chislo('sdvig', 0) ?? 0;
  for (const g in nastr.galki) { if (!GALKI.includes(g)) stop(`галочки «${g}» в neon.json нет`); if (NE_UMEET.includes(g)) stop(`галочку «${g}» замер не умеет: её ведёт код main.js`); if (!['vkl', 'vykl'].includes(nastr.galki[g])) stop(`галочка «${g}»: нужно "vkl" или "vykl"`); }
  if (bloki[0] < 1 || bloki[1] > 15 || bloki[1] < bloki[0]) stop(`--bloki ${k.bloki}: блоки 1–15`); if (po < ot) stop(`--semena ${k.semena}: пусто`);
  writeFileSync(k.out, ''); const T0 = Date.now(), ochered = Array.from({ length: po - ot + 1 }, (_, i) => ot + i), gotovo = new Map(); let pishu = ot, vsego = 0, pobed = 0;
  console.log(`Неон ${VERSIYA}, ${vid}, блоки ${bloki.join('–')}, семена ${ot}–${po}, сдвиг ${sdvig}: ${JSON.stringify(nastr)}`);
  const potokov = Math.min(chislo('potokov', 1) ?? 4, ochered.length);
  for (let i = 0; i < potokov; i++) { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { nastr, bloki, sdvig } }), dalshe = () => w.postMessage(ochered.length ? ochered.shift() : null);
    w.on('error', e => stop('поток упал: ' + e.stack)); w.on('message', ({ s, partii }) => { gotovo.set(s, partii); // строки ложатся по порядку серий: одинаковый запуск даёт одинаковый файл
      while (gotovo.has(pishu)) { const z = gotovo.get(pishu); gotovo.delete(pishu++); appendFileSync(k.out, z.map(r => JSON.stringify(r) + '\n').join('')); vsego += z.length; pobed += z.filter(r => r.itog === 1).length; }
      dalshe(); }); dalshe(); }
  process.on('exit', c => { if (!c) console.log(`готово: ${vsego} партий, побед ${(100 * pobed / vsego).toFixed(1)} %, ${Math.round((Date.now() - T0) / 1000)} с → ${k.out}`); });
}
