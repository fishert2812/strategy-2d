// Звуки пробы: треск искр, глухой удар, вспышка. Не музыка: высота случайна, ритм задаёт сам бой.
let A = null, g, sh; export const zavesti = () => { try { if (!A) { A = new (window.AudioContext || window.webkitAudioContext)(); g = A.createGain(); g.gain.value = 0.5; const k = A.createDynamicsCompressor(); g.connect(k); k.connect(A.destination); sh = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const d = sh.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (A.state !== 'running') A.resume(); } catch {} };
const da = () => A && A.state === 'running';
const ton = (f, f2, dl, gr, z = 0) => { if (!da()) return; const t = A.currentTime + z, o = A.createOscillator(), v = A.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + dl); v.gain.setValueAtTime(gr, t); v.gain.exponentialRampToValueAtTime(0.0001, t + dl); o.connect(v); v.connect(g); o.start(t); o.stop(t + dl); };
const shum = (f, f2, dl, gr, q = 1, narast = 0.004) => { if (!da()) return; const t = A.currentTime, s = A.createBufferSource(), b = A.createBiquadFilter(), v = A.createGain(); s.buffer = sh; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + dl); v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(gr, t + narast); v.gain.exponentialRampToValueAtTime(0.0001, t + dl); s.connect(b); b.connect(v); v.connect(g); s.start(t, Math.random()); s.stop(t + dl); };
export const Z = {
  iskra: moj => { const f = (moj ? 2400 : 900) * (0.75 + Math.random() * 0.6); shum(f, f * 0.6, 0.09, moj ? 0.35 : 0.22, 5); ton(moj ? 150 : 95, 60, 0.1, 0.22); },
  mir: (i, p) => { const f = 1100 + Math.random() * 1500; shum(f, f * 0.5, 0.16 + p * 0.03, 0.22 + p * 0.04, 3); if (p > 2) ton(110, 38, 0.7, 0.5); },
  udar: () => { ton(170, 45, 0.4, 0.7); shum(1800, 300, 0.25, 0.4); }, svorot: s => shum(180, 1500, s, 0.16, 2, s * 0.8), tish: () => {},
  vzryv: s => { ton(90, 26, 1.8, 0.95 * s); ton(58, 30, 1.2, 0.6 * s); shum(2600, 90, 2, 0.55 * s, 0.5); } };
;(globalThis.__sb || (globalThis.__sb = {}))['ce6c28f'] = 1;
