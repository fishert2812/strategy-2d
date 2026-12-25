// Звуки режимов: короткие удары и всплески, без музыки. Контекст рождается при входе, звучит от первого касания.
let A = null, g = null; const tih = {};
// Звук один на всю игру: выключен в настройках или в паузе — молчат и режимы
export const tiho = () => { try { return !!JSON.parse(localStorage.getItem('neon_tiho')); } catch { return false; } };
export const sozdatZvuk = () => { if (tiho()) return; try { if (!A) { A = new (window.AudioContext || window.webkitAudioContext)(); g = A.createGain(); g.gain.value = 0.32; const k = A.createDynamicsCompressor(); g.connect(k); k.connect(A.destination); } } catch { A = null; } }; // при входе в режим, а не на первом касании: рождение звука держит кадр
export const zavesti = () => { if (tiho()) return; sozdatZvuk(); try { if (A && A.state !== 'running') A.resume(); } catch {} };
export const usypit = () => { try { A && A.suspend(); } catch {} };
const ton = (f, f2, dl, gr, vid = 'sine', cherez = 0) => { if (!A || A.state !== 'running') return; const t = A.currentTime + cherez, o = A.createOscillator(), v = A.createGain(); o.type = vid; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dl); v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(gr, t + 0.008); v.gain.exponentialRampToValueAtTime(0.0001, t + dl); o.connect(v); v.connect(g); o.start(t); o.stop(t + dl + 0.02); };
const redko = (k, s) => { const t = performance.now() / 1000; if (t - (tih[k] || 0) < s) return false; tih[k] = t; return true; };
export const vyhod = () => A && A.state === 'running' ? [A, g] : null; // для своих звуков соседнего модуля (sochno_igr.js)
const LAD = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24], nota = i => 196 * Math.pow(2, LAD[Math.min(i, LAD.length - 1)] / 12);
export const Z = {
  zalp: (s = 0.4, moj = true) => redko('zalp', 0.05) && ton(moj ? 300 + 260 * s : 210, moj ? 620 + 500 * s : 330, 0.14, 0.22, 'triangle'),
  udar: moj => redko('udar', 0.045) && ton(moj ? 880 : 420, moj ? 520 : 180, 0.06, 0.12, 'square'),
  vzyal: n => ton(570 + n * 90, 790 + n * 90, 0.05, 0.1),
  pusto: () => ton(300, 220, 0.07, 0.06), otmena: () => ton(660, 440, 0.08, 0.06), svoj: () => redko('svoj', 0.06) && ton(520, 700, 0.06, 0.07),
  zahvat: moj => { ton(moj ? 330 : 240, moj ? 660 : 90, 0.28, 0.4, 'triangle'); ton(90, 40, 0.3, 0.5); if (moj) ton(990, 1320, 0.22, 0.16, 'sine', 0.07); },
  zveno: i => { ton(nota(i), nota(i) * 1.01, 0.4, 0.34, 'triangle'); ton(nota(i) * 2, nota(i) * 2, 0.22, 0.12); ton(80, 42, 0.18, 0.35); },
  povorot: () => redko('pov', 0.05) && ton(700, 760, 0.04, 0.06), kus: () => redko('kus', 0.07) && ton(260, 120, 0.07, 0.13, 'sawtooth'),
  trevoga: () => { ton(150, 110, 0.35, 0.3, 'triangle'); ton(150, 110, 0.35, 0.3, 'triangle', 0.24); },
  priros: moj => { ton(moj ? 260 : 170, moj ? 520 : 120, 0.12, 0.3, 'triangle'); ton(110, 55, 0.14, 0.4); }, obval: (moj, k) => { for (let i = 0; i < Math.min(6, k); i++) ton(moj ? nota(i + 2) : 300 - i * 30, moj ? nota(i + 3) : 90, 0.25, 0.26, 'triangle', i * 0.07); ton(140, 30, 0.7, 0.6); },
  shchit: () => redko('shchit', 0.06) && ton(1500, 1100, 0.09, 0.1, 'triangle'), stena: () => redko('stena', 0.05) && ton(640, 980, 0.07, 0.12),
  vzryv: () => { ton(120, 28, 0.9, 0.7); ton(700, 60, 0.6, 0.3, 'sawtooth'); },
  pobeda: () => { [0, 3, 5, 8].forEach((n, i) => ton(nota(n), nota(n), 0.5, 0.26, 'triangle', i * 0.08)); ton(100, 30, 0.9, 0.6); }, porazh: () => { ton(300, 70, 0.8, 0.35, 'triangle'); ton(90, 30, 0.9, 0.5); } };
const Z0 = { ...Z }; export const zamenit = o => Object.assign(Z, Z0, o); // sochno_igr.js ставит свои удары вместо прежних; {} — вернуть прежние
;(globalThis.__sb || (globalThis.__sb = {}))['5e80320'] = 1;
