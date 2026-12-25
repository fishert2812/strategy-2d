// Снимок «лучшего залпа» без рывка в бою (АРИЗ design/neon_nagrev/ariz_rovno_2412.md, часть Г). Раньше в кадре боя холст поля копировался в 2D-холст
// (видеочип останавливается и ждёт) и тут же кодировался JPEG: 7–9 мс из 10–15 мс кадра. Теперь в кадре (snyat) кусок кадра копируется внутри видеочипа
// в одну постоянную текстуру, и запоминаются числа для подписи; точки читаются назад и JPEG кодируется один раз, когда итог просит картинку (kartinka).
// Текстура одна на всю игру: новый снимок затирает прежний, чужой партии картинку не отдаём (chej). Видеочип потерян — текстуры нет, картинки нет ('').
// Вызовы gl идут через renderer.state: three.js помнит, что привязано, и после нас рисует как рисовал. Холст поля без альфы — текстура RGB8.
const W = 240, H = 170;
export function sozdatSnimok(renderer) {
  const cv = renderer.domElement; let tex = null, TW = 0, TH = 0, chej = null, shir = 0; addEventListener('resize', () => { shir = 0; }); /* ширина холста на странице помнится до смены окна: её чтение в кадре боя заставляло браузер раскладывать страницу */
  cv.addEventListener('webglcontextlost', () => { tex = null; TW = TH = 0; chej = null; });
  const mera = () => cv.width / (shir || (shir = cv.clientWidth) || innerWidth);
  function kopiya(gl, k, x, y, pw, ph) { const st = renderer.state, mw = Math.ceil(W * k) + 1, mh = Math.ceil(H * k) + 1; /* текстура заводится один раз в полный размер; заново — только если чёткость выросла */
    if (!tex || mw > TW || mh > TH) { if (tex) gl.deleteTexture(tex); tex = gl.createTexture(); TW = Math.max(TW, mw); TH = Math.max(TH, mh); st.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGB8, TW, TH); } else st.bindTexture(gl.TEXTURE_2D, tex);
    st.bindFramebuffer(gl.FRAMEBUFFER, null); st.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, x, y, pw, ph); st.unbindTexture(); }
  const progrev = () => { try { const gl = renderer.getContext(); if (!gl.isContextLost() && gl.texStorage2D && cv.width > 0) kopiya(gl, mera(), 0, 0, 1, 1); } catch (_) {} }; /* первая копия у видеочипа долгая (замер: 47 мс один раз): делаем её при загрузке и после возврата видеочипа, не в бою */
  progrev(); cv.addEventListener('webglcontextrestored', () => setTimeout(progrev, 0));
  function snyat(m, vPx, doma) { // сразу после renderer.render в экран: холст без preserveDrawingBuffer хранит кадр только до конца кадра
    const gl = renderer.getContext(); m.img = ''; m.sn = null; m.n = Math.round(m.u); if (chej === m) chej = null; if (gl.isContextLost() || !gl.texStorage2D) return;
    const k = mera(), [px, py] = vPx(m.d.x, m.d.y), cw = cv.width / k, ch = cv.height / k, sx = Math.max(0, Math.min(cw - W, px - W / 2)), sy = Math.max(0, Math.min(ch - H, py - H / 2)); /* кадр не выходит за поле */
    const x0 = Math.floor(sx * k), y0 = Math.floor(sy * k), pw = Math.min(cv.width - x0, Math.ceil(W * k) + 1), ph = Math.min(cv.height - y0, Math.ceil(H * k) + 1); if (pw < 1 || ph < 1) return; /* целые точки холста с запасом в одну: дробный сдвиг (fx, fy) доберёт уменьшение на итоге */
    kopiya(gl, k, x0, cv.height - y0 - ph, pw, ph); /* ось Y у видеочипа снизу вверх */
    const chisla = []; for (const q of doma) { const [x, y] = vPx(q.x, q.y), X = x - sx, Y = y - sy; if (X > -10 && X < W + 10 && Y > -10 && Y < H + 10) chisla.push([X, Y + 4, Math.floor(q.n)]); } /* числа планет этого мига */
    chej = m; m.sn = { pw, ph, k, fx: sx * k - x0, fy: sy * k - y0, chisla }; }
  function kartinka(m) { // итог просит картинку: чтение точек и JPEG — здесь, один раз; чёткость и размер холста с тех пор могли смениться — всё нужное лежит в m.sn
    if (!m || m.img) return m ? m.img : ''; const s = m.sn, gl = renderer.getContext(), st = renderer.state; if (!s || chej !== m || !tex || gl.isContextLost()) return '';
    try { const buf = new Uint8Array(s.pw * s.ph * 4), fb = gl.createFramebuffer(); st.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      const cel = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; if (cel) gl.readPixels(0, 0, s.pw, s.ph, gl.RGBA, gl.UNSIGNED_BYTE, buf); st.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb);
      let svet = 0; for (let i = 0; i < buf.length; i += 4 * 53) svet |= buf[i] | buf[i + 1] | buf[i + 2]; if (!cel || !svet) return ''; /* копия не вышла (текстура пустая) — чёрный прямоугольник не показываем */
      const t = document.createElement('canvas'), c = document.createElement('canvas'), id = new ImageData(s.pw, s.ph), ryad = s.pw * 4; t.width = s.pw; t.height = s.ph; c.width = W; c.height = H;
      for (let y = 0; y < s.ph; y++) id.data.set(buf.subarray((s.ph - 1 - y) * ryad, (s.ph - y) * ryad), y * ryad); /* строки снизу вверх → сверху вниз */ t.getContext('2d').putImageData(id, 0, 0);
      const g = c.getContext('2d'); g.drawImage(t, s.fx, s.fy, W * s.k, H * s.k, 0, 0, W, H); g.font = '800 17px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.shadowColor = '#000'; g.shadowBlur = 4;
      for (const [X, Y, n] of s.chisla) g.fillText(n, X, Y); return m.img = c.toDataURL('image/jpeg', 0.82); } catch (_) { return ''; } }
  return { snyat, kartinka };
}
;(globalThis.__sb || (globalThis.__sb = {}))['5cd0183'] = 1;
