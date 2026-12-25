// Музыка «Неона» кодом (WebAudio): поле — песня. Башни игрока по очереди играют свои ноты, слои включаются по числу башен.
// Числа — neon.json, раздел muz. Без звука (AC нет) часы такта идут по performance.now(): пульс и «в такт» работают и молча.
const LA = 220, PENTA = [0, 3, 5, 7, 10]; // ля минор, пентатоника
export const nota = k => LA * Math.pow(2, (PENTA[((k % 5) + 5) % 5] + 12 * Math.floor(k / 5)) / 12);
const KORNI = [-12, -16, -9, -14]; // ля, фа, до, соль — по такту на аккорд
const AKKORDY = [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 7]];
const LID = [10, 12, 14, 12, 10, 9, 10, 7, 9, 10, 12, 14, 15, 14, 12, 10]; // ступени пентатоники, по восьмой

export function sozdatMuzyku(M) {
  const dolyaS = 60 / M.bpm, shagS = dolyaS / 4; // шаг — шестнадцатая
  let AC = null, vyhod = null, filtr = null, eho = null, shum = null, t0 = performance.now() / 1000, shag = 0, sledT = 0, taimer = null, konec = 0, son = false, sonP = 0;
  const sost = { bashni: [], dolya: 0.5, itog: 0 }, ochered = []; // ochered: {t, dom} — когда какая башня звучит (для вспышки)
  const seichas = () => !AC ? performance.now() / 1000 : son ? performance.now() / 1000 - sonP : AC.currentTime; // движок спит — такт идёт по часам страницы
  const zvuchit = t => { if (t > konec) konec = t; }; // до какого мига движка что-то звучит: после него muz.son_s тишины — и движок засыпает
  const setka = () => { sledT = t0 + Math.ceil((AC.currentTime + 0.05 - t0) / dolyaS) * dolyaS; shag = Math.round((sledT - t0) / shagS) % 64; };

  function golos(tip, f, t, dl, gr, kuda, f1) {
    const o = AC.createOscillator(), g = AC.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dl);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gr, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dl);
    o.connect(g).connect(kuda || filtr); o.start(t); o.stop(t + dl + 0.03); zvuchit(t + dl);
  }
  function shoroh(t, dl, gr, chastota, q = 1, vid = 'highpass') {
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = shum; f.type = vid; f.frequency.value = chastota; f.Q.value = q;
    g.gain.setValueAtTime(gr, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dl); s.connect(f).connect(g).connect(filtr); s.start(t, Math.random() * 0.5, dl + 0.02); zvuchit(t + dl);
  }
  function bas(f, t, dl, gr) {
    const o = AC.createOscillator(), lp = AC.createBiquadFilter(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.setValueAtTime(700, t); lp.frequency.exponentialRampToValueAtTime(180, t + dl);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gr, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dl); o.connect(lp).connect(g).connect(filtr); o.start(t); o.stop(t + dl + 0.03); zvuchit(t + dl);
  }
  function podklad(ak, t, dl, gr) {
    for (const p of ak) for (const r of [-6, 6]) { const o = AC.createOscillator(), lp = AC.createBiquadFilter(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = LA * Math.pow(2, p / 12); o.detune.value = r; lp.type = 'lowpass'; lp.frequency.value = 1100;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gr, t + 0.25); g.gain.linearRampToValueAtTime(0.0001, t + dl); o.connect(lp).connect(g).connect(filtr); o.start(t); o.stop(t + dl + 0.05); } zvuchit(t + dl);
  }

  // один шаг песни; слои — по числу башен игрока (главная не в счёт)
  function sygrat(n, t) {
    if (sost.tiho) return; // опыт «Песня» выключен: часы такта идут, музыка молчит
    const B = sost.bashni, sloj = sost.itog === 1 ? 9 : sost.itog === 2 ? 0 : Math.max(0, B.length - 1), takt = Math.floor(n / 16) % 4, s = n % 16, G = M.gromkost;
    if (s % 4 === 0 && sost.itog !== 2) golos('sine', 150, t, 0.2, G.bochka, null, 42); // бочка — сердце, есть всегда
    if (sloj >= 1 && (s === 0 || s === 6 || s === 10)) bas(LA * Math.pow(2, KORNI[takt] / 12), t, shagS * 3, G.bas);
    if (sloj >= 2) { if (s % 4 === 2) shoroh(t, 0.04, G.hat, 7500); if (s === 4 || s === 12) shoroh(t, 0.13, G.hlopok, 1700, 0.8, 'bandpass'); }
    if (sloj >= 3 && s % 2 === 1) shoroh(t, 0.025, G.hat * 0.5, 9000);
    if (sloj >= 4 && s === 0) podklad(AKKORDY[takt], t, shagS * 16, G.podklad);
    if (sloj >= 5 && s % 2 === 0) { const k = LID[(Math.floor(n / 2)) % LID.length]; golos('square', nota(k), t, shagS * 1.8, G.lid, eho); }
    // башни игрока по очереди играют свои ноты: песня собрана из того, что ты взял
    if (s % 2 === 0 && B.length && sost.itog !== 2) { const b = B[Math.floor(n / 2) % B.length]; golos('triangle', nota(b.nota), t, shagS * 2.2, G.bashnya, eho); ochered.push({ t, dom: b.id }); }
  }
  function planirovat() {
    if (!AC) return; const do_ = AC.currentTime + 0.14;
    while (sledT < do_) { sygrat(shag, sledT); shag++; sledT += shagS; }
    const cel = sost.itog === 1 ? 14000 : sost.itog === 2 ? 350 : 500 + 11000 * Math.min(1, Math.max(0, (sost.dolya - 0.2) / 0.45)); // проигрываешь — песня глохнет
    filtr.frequency.setTargetAtTime(cel, AC.currentTime, 0.3);
  }

  let tik = null;
  return {
    sost, ochered, dolyaS, zvuchit, get son() { return son; },
    budi() { // касание, начало партии или нужный звук: часы песни идут снова с той же доли такта; resume() зовёт main.js
      if (!AC || !son) return; t0 -= performance.now() / 1000 - sonP - AC.currentTime; son = false; setka(); konec = AC.currentTime; if (!taimer) taimer = setTimeout(tik, 25);
    },
    zapusk(ac) { // на первом касании
      if (AC) return; AC = ac;
      vyhod = AC.createDynamicsCompressor(); const obshch = AC.createGain(); obshch.gain.value = M.gromkost.obshchaya; vyhod.connect(obshch).connect(AC.destination);
      filtr = AC.createBiquadFilter(); filtr.type = 'lowpass'; filtr.frequency.value = 6000; filtr.connect(vyhod);
      eho = AC.createGain(); const zad = AC.createDelay(1), obr = AC.createGain(); zad.delayTime.value = shagS * 3; obr.gain.value = 0.32; eho.connect(filtr); eho.connect(zad); zad.connect(obr).connect(zad); obr.connect(filtr);
      shum = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = shum.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const faza = ((performance.now() / 1000 - t0) / dolyaS) % 1; t0 = AC.currentTime - faza * dolyaS; // часы такта не прыгают при включении звука
      setka(); konec = AC.currentTime;
      tik = () => { taimer = null; if (M.son_s && AC.state === 'running' && AC.currentTime - konec > M.son_s) { sonP = performance.now() / 1000 - AC.currentTime; son = true; try { AC.suspend(); } catch (_) {} return; } /* тишина дольше muz.son_s: движок спит, часы песни не тикают — телефон не крутит звук впустую (нагрев 21.12) */ planirovat(); taimer = setTimeout(tik, sost.tiho ? M.tiho_ms || 500 : M.takt_ms || 25); }; taimer = setTimeout(tik, 25); /* песня выключена — часы такта сверяем редко (muz.tiho_ms), телефон не будим 40 раз в секунду */
    },
    oflajn(ac, shagov) { // проверка звука без колонок: вся песня сразу в OfflineAudioContext (tools: замер уровня)
      this.zapusk(ac); clearTimeout(taimer); shag = 0; sledT = 0.05; for (let i = 0; i < shagov; i++) { sygrat(shag, sledT); shag++; sledT += shagS; }
    },
    get AC() { return AC; }, get vhod() { return eho; }, get suho() { return filtr; },
    faza() { return (((seichas() - t0) / dolyaS) % 1 + 1) % 1; }, // 0 — ровно в долю
    vTakt() { const f = this.faza(), okno = M.okno_s / dolyaS; return f < okno || f > 1 - okno; },
    zvon(k, dl = 0.3, gr = 0.2, vid = 'triangle', cherez = 0) { if (AC) golos(vid, nota(k), AC.currentTime + cherez, dl, gr, eho); }, // нота пентатоники вне сетки: удары, захваты, цепи
    seichas
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['fd2d474'] = 1;
