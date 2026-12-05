// Фон эскизов — настоящая паутина игры (proby/neon/fon.js, числа neon.json → pautina), без интерфейса.
import { createRequire } from 'module'; import { writeFileSync } from 'fs';
const require = createRequire('/home/user/'); const { chromium } = require('playwright');
const R = '/home/user/strategy-2d/proby/neon/', E = '/home/user/strategy-2d/design/menyu2_eskizy/';
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
await p.goto('http://127.0.0.1:8791/proby/neon/manifest.webmanifest').catch(() => {});
for (const [imya, sid] of [['fon_dom', 3], ['fon_dom2', 11]]) {
  const url = await p.evaluate(async ([R, sid]) => {
    let s = sid; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const { sozdatFon } = await import('/proby/neon/fon.js'); const D = await (await fetch('/proby/neon/neon.json')).json();
    const T = { SRGBColorSpace: 1, CanvasTexture: function () {}, PlaneGeometry: function () {}, MeshBasicMaterial: function () { this.color = { setScalar() {} }; }, Mesh: function () { this.material = { color: { setScalar() {} } }; } };
    const f = sozdatFon(T, { add() {} }, D.pautina); return f.kartinka(1040, 2250);
  }, [R, sid]);
  writeFileSync(E + imya + '.jpg', Buffer.from(url.split(',')[1], 'base64'));
}
await b.close(); console.log('ok');
