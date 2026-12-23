// yadro.c — тяжёлая часть счёта космической ткани: раскладка частиц по сетке, шаг движения, плотность складок.
// Сборка: gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC yadro.c -o yadro.so -lm (делает schet.py)
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <omp.h>
#define I(x, y, z) (((long)(z) * ny + (y)) * nx + (x))
static inline int zav(int a, int n) { a %= n; return a < 0 ? a + n : a; }
// Масса частиц на сетку (облако в ячейке), потоки режут сетку по высоте y и складывают свои копии
void klad(const float *p, long n, float *rho, int nx, int ny, int nz) {
  long N = (long)nx * ny * nz; memset(rho, 0, N * sizeof(float));
#pragma omp parallel
  { float *r = calloc(N, sizeof(float));
#pragma omp for
    for (long q = 0; q < n; q++) { float x = p[q * 3], y = p[q * 3 + 1], z = p[q * 3 + 2]; int i = floorf(x), j = floorf(y), k = floorf(z); float u = x - i, v = y - j, w = z - k; int i0 = zav(i, nx), i1 = zav(i + 1, nx), j0 = zav(j, ny), j1 = zav(j + 1, ny), k0 = zav(k, nz), k1 = zav(k + 1, nz);
      r[I(i0, j0, k0)] += (1 - u) * (1 - v) * (1 - w); r[I(i1, j0, k0)] += u * (1 - v) * (1 - w); r[I(i0, j1, k0)] += (1 - u) * v * (1 - w); r[I(i1, j1, k0)] += u * v * (1 - w); r[I(i0, j0, k1)] += (1 - u) * (1 - v) * w; r[I(i1, j0, k1)] += u * (1 - v) * w; r[I(i0, j1, k1)] += (1 - u) * v * w; r[I(i1, j1, k1)] += u * v * w; }
#pragma omp critical
    for (long q = 0; q < N; q++) rho[q] += r[q];
    free(r); }
}
// Притяжение из потенциала (разность соседей) и шаг: v = v·a + g·b, p += v·c
void shag(float *p, float *vv, long n, const float *f, int nx, int ny, int nz, float a, float b, float c) {
#pragma omp parallel for
  for (long q = 0; q < n; q++) { float x = p[q * 3], y = p[q * 3 + 1], z = p[q * 3 + 2]; int i = floorf(x), j = floorf(y), k = floorf(z); float u = x - i, v = y - j, w = z - k, g[3] = {0, 0, 0};
    for (int e = 0; e < 8; e++) { int di = e & 1, dj = e >> 1 & 1, dk = e >> 2, X = zav(i + di, nx), Y = zav(j + dj, ny), Z = zav(k + dk, nz); float s = (di ? u : 1 - u) * (dj ? v : 1 - v) * (dk ? w : 1 - w) * 0.5f;
      g[0] -= s * (f[I(zav(X + 1, nx), Y, Z)] - f[I(zav(X - 1, nx), Y, Z)]); g[1] -= s * (f[I(X, zav(Y + 1, ny), Z)] - f[I(X, zav(Y - 1, ny), Z)]); g[2] -= s * (f[I(X, Y, zav(Z + 1, nz))] - f[I(X, Y, zav(Z - 1, nz))]); }
    for (int t = 0; t < 3; t++) { vv[q * 3 + t] = vv[q * 3 + t] * a + g[t] * b; p[q * 3 + t] += vv[q * 3 + t] * c; } }
}
// Плотность складок ткани: ячейка частиц делится на up³ долей, доли летят вместе с тканью. Так нити тоньше сетки и без зёрен.
// D — плотность, T — плотность, умноженная на разброс скоростей (насколько горячо). W×H закольцованы.
void skladki(const float *p, const float *vv, int nx, int ny, int nz, int up, float *D, float *T, int W, int H) {
  long N = (long)W * H; memset(D, 0, N * 4); memset(T, 0, N * 4); float sc = (float)W / nx;
#pragma omp parallel
  { float *d = calloc(N, 4), *t = calloc(N, 4); unsigned s = 77 + omp_get_thread_num() * 9176;
#pragma omp for schedule(dynamic, 2)
    for (int k = 0; k < nz; k++) for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) { float P[8][3], V = 0; long o = I(i, j, k);
      for (int e = 0; e < 8; e++) { int X = i + (e & 1), Y = j + (e >> 1 & 1), Z = k + (e >> 2); long q = I(X % nx, Y % ny, Z % nz) * 3; P[e][0] = p[q] + (X == nx ? nx : 0); P[e][1] = p[q + 1] + (Y == ny ? ny : 0); P[e][2] = p[q + 2]; for (int m = 0; m < 3; m++) { float h = vv[q + m] - vv[o * 3 + m]; V += h * h; } }
      for (int c = 0; c < up; c++) for (int b = 0; b < up; b++) for (int a = 0; a < up; a++) { float r[3]; for (int m = 0; m < 3; m++) { s = s * 1664525u + 1013904223u; r[m] = (s >> 8) * (1.f / 16777216.f); } float u = (a + r[0]) / up, v = (b + r[1]) / up, w = (c + r[2]) / up, x = 0, y = 0;
        for (int e = 0; e < 8; e++) { float g = (e & 1 ? u : 1 - u) * (e >> 1 & 1 ? v : 1 - v) * (e >> 2 ? w : 1 - w); x += g * P[e][0]; y += g * P[e][1]; }
        x = x * sc; y = y * sc; int X = floorf(x), Y = floorf(y); float f = x - X, g = y - Y; int X0 = zav(X, W), X1 = zav(X + 1, W), Y0 = zav(Y, H), Y1 = zav(Y + 1, H); float w0 = (1 - f) * (1 - g), w1 = f * (1 - g), w2 = (1 - f) * g, w3 = f * g;
        d[(long)Y0 * W + X0] += w0; d[(long)Y0 * W + X1] += w1; d[(long)Y1 * W + X0] += w2; d[(long)Y1 * W + X1] += w3; t[(long)Y0 * W + X0] += w0 * V; t[(long)Y0 * W + X1] += w1 * V; t[(long)Y1 * W + X0] += w2 * V; t[(long)Y1 * W + X1] += w3 * V; } }
#pragma omp critical
    for (long q = 0; q < N; q++) { D[q] += d[q]; T[q] += t[q]; }
    free(d); free(t); }
}
