// Простая математика для замера: случайные числа с зерном, логистическая регрессия (Ньютон), квантили, бутстреп по кластерам.
export function rng(seed = 12345) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Решение A x = b методом Гаусса с выбором главного элемента. A — массив строк (копируется).
export function solve(A, b) {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c]; if (Math.abs(d) < 1e-12) throw new Error('вырожденная матрица');
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / d; if (f) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map((r, i) => r[n] / r[i]);
}
export function inverse(A) { const n = A.length; const cols = []; for (let j = 0; j < n; j++) { const e = Array(n).fill(0); e[j] = 1; cols.push(solve(A, e)); } return A.map((_, i) => cols.map(c => c[i])); }

export const sig = z => 1 / (1 + Math.exp(-z));
// Логистическая регрессия: X — строки признаков (с единицей, если нужен свободный член), y — 0/1, w — веса.
// lam — малый штраф L2 (кроме первого столбца) для устойчивости при разделимости. Отдаёт коэффициенты и стандартные ошибки.
export function logit(X, y, w = null, lam = 1e-4, iters = 60) {
  const n = X.length, k = X[0].length; let b = Array(k).fill(0);
  for (let it = 0; it < iters; it++) {
    const H = Array.from({ length: k }, () => Array(k).fill(0)), g = Array(k).fill(0);
    for (let i = 0; i < n; i++) { const wi = w ? w[i] : 1, x = X[i]; let z = 0; for (let j = 0; j < k; j++) z += b[j] * x[j];
      const p = sig(z), r = wi * (y[i] - p), v = wi * p * (1 - p);
      for (let j = 0; j < k; j++) { g[j] += r * x[j]; const vx = v * x[j]; for (let l = 0; l < k; l++) H[j][l] += vx * x[l]; } }
    for (let j = 1; j < k; j++) { g[j] -= lam * b[j]; H[j][j] += lam; }
    const d = solve(H, g); let mx = 0; for (let j = 0; j < k; j++) { b[j] += d[j]; mx = Math.max(mx, Math.abs(d[j])); }
    if (mx < 1e-9) break;
  }
  let se = null; try { const H = Array.from({ length: k }, () => Array(k).fill(0));
    for (let i = 0; i < n; i++) { const wi = w ? w[i] : 1, x = X[i]; let z = 0; for (let j = 0; j < k; j++) z += b[j] * x[j]; const p = sig(z), v = wi * p * (1 - p); for (let j = 0; j < k; j++) for (let l = 0; l < k; l++) H[j][l] += v * x[j] * x[l]; }
    for (let j = 1; j < k; j++) H[j][j] += lam; se = inverse(H).map((r, i) => Math.sqrt(Math.max(0, r[i]))); } catch (_) {}
  return { b, se };
}
export const predict = (b, x) => sig(x.reduce((s, xi, j) => s + xi * b[j], 0));

export function quantile(a, q) { const s = [...a].filter(x => x != null && !Number.isNaN(x)).sort((x, y) => x - y); if (!s.length) return null; const p = (s.length - 1) * q, lo = Math.floor(p), hi = Math.ceil(p); const A = s[lo], B = s[hi]; if (A === B) return A; return A + (B - A) * (p - lo); }
export const median = a => quantile(a, 0.5);
export const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
export function sd(a) { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, a.length - 1)); }

// Бутстреп по кластерам: rows с полем klaster; stat(rows) → число или массив чисел. Отдаёт 2,5 % и 97,5 % по каждому числу.
export function bootstrap(rows, stat, B = 2000, seed = 7) {
  const R = rng(seed), gr = new Map(); for (const r of rows) { if (!gr.has(r.klaster)) gr.set(r.klaster, []); gr.get(r.klaster).push(r); }
  const keys = [...gr.keys()], out = [];
  for (let i = 0; i < B; i++) { const s = []; for (let j = 0; j < keys.length; j++) s.push(...gr.get(keys[Math.floor(R() * keys.length)])); let v; try { v = stat(s); } catch (_) { v = null; } out.push(Array.isArray(v) ? v : [v]); }
  const k = out[0].length; return Array.from({ length: k }, (_, j) => { const col = out.map(o => o[j]).filter(x => x != null && isFinite(x)); return [quantile(col, 0.025), quantile(col, 0.975), col.length]; });
}

// Ранговая корреляция Спирмена.
export function spearman(x, y) { const rk = a => { const ix = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]), r = Array(a.length); for (let i = 0; i < ix.length;) { let j = i; while (j + 1 < ix.length && ix[j + 1][0] === ix[i][0]) j++; for (let k = i; k <= j; k++) r[ix[k][1]] = (i + j) / 2; i = j + 1; } return r; };
  const a = rk(x), b = rk(y), ma = mean(a), mb = mean(b); let s = 0, sa = 0, sb = 0; for (let i = 0; i < a.length; i++) { s += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; } return s / Math.sqrt(sa * sb); }
