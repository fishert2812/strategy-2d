// Эскизы главы 09: живая игра (Неон 155) без нынешней рамки + идеальная рамка поверх. Код игры не трогает.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const PROBY = '/home/user/strategy-2d/proby';
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const url = `http://127.0.0.1:${srv.address().port}/neon/`;
const { rus } = await import(PROBY + '/neon/rus.mjs');
const b = await rus(pw.chromium).launch({ args: ['--no-sandbox'] });
const ZU = { '1.1': 3, '1.2': 2, '1.3': 3, '1.4': 1, '1.5': 2, '2.1': 3, '2.2': 3, '2.3': 2, '2.4': 3, '2.5': 3, '3.1': 2, '3.2': 2, '3.3': 3, '3.4': 3, '3.5': 1, 'с1': 2, '4.1': 3, '4.2': 3, '4.3': 3, '4.4': 2, '4.5': 2, '5.1': 3, '5.2': 2 };
const OBSHCH = `
#idl{position:fixed;inset:0;z-index:9999;pointer-events:none;font-family:Inter,system-ui,sans-serif;color:#f4f6ff}
#idl .verh{position:absolute;left:0;right:0;top:0;height:170px;background:linear-gradient(#07061a 0%,rgba(7,6,26,.9) 35%,rgba(7,6,26,0))}
#idl .niz{position:absolute;left:0;right:0;bottom:0;height:230px;background:linear-gradient(rgba(7,6,26,0),rgba(7,6,26,.92) 55%,#07061a)}
#idl .shest{position:absolute;left:16px;top:59px;width:44px;height:44px;display:flex;align-items:center;justify-content:center;font-size:24px;color:rgba(244,246,255,.7)}
#idl .schet{position:absolute;left:50%;top:59px;height:44px;transform:translateX(-50%);display:flex;align-items:center;gap:6px;font:800 17px Unbounded,sans-serif;color:#ffd24a;text-shadow:0 0 10px rgba(255,210,74,.35)}
#idl .tochki{position:absolute;left:50%;transform:translateX(-50%);bottom:132px;display:flex;gap:6px;height:36px;align-items:center}
#idl .tochki i{width:8px;height:8px;border-radius:50%;background:rgba(170,180,210,.3)}
#idl .tochki i.da{background:var(--sek);box-shadow:0 0 8px var(--sek)}
#idl .tochki i.tek{background:none;box-shadow:0 0 0 2px #19e3ff,0 0 12px #19e3ff;width:10px;height:10px}
#idl .tochki i.pot{background:none;box-shadow:0 0 0 2px #ff3d7f,0 0 10px #ff3d7f;width:10px;height:10px}
#idl .dok{position:absolute;left:0;right:0;bottom:42px;height:72px;display:flex;align-items:center;justify-content:center;gap:20px}
#idl .krug{width:56px;height:56px;border-radius:50%;border:1px solid rgba(170,180,210,.25);background:rgba(7,6,26,.6);display:flex;align-items:center;justify-content:center;position:relative}
#idl .krug.pust{visibility:hidden}
#idl .ik{width:26px;height:26px;background:#dfe8ff;opacity:.85;-webkit-mask:var(--ik) center/contain no-repeat;mask:var(--ik) center/contain no-repeat}
#idl .igrat{width:200px;height:60px;border-radius:30px;background:linear-gradient(#19e3ff,#25d9f5);box-shadow:0 0 24px rgba(25,227,255,.5);display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden}
#idl .igrat .ik{background:#04122a;opacity:1;width:30px;height:30px}
#idl .igrat b{font:800 30px Unbounded,sans-serif;color:#04122a;line-height:1;padding-left:5px}
#idl .igrat.chast{background:rgba(25,227,255,.16);box-shadow:inset 0 0 0 1.5px rgba(25,227,255,.7),0 0 18px rgba(25,227,255,.25)}
#idl .igrat.chast::before{content:'';position:absolute;left:0;top:0;bottom:0;width:var(--z);background:linear-gradient(#19e3ff,#25d9f5)}
#idl .igrat.chast .ik{position:relative}
#idl .krug .kolco{position:absolute;inset:-4px;border-radius:50%;background:conic-gradient(#ff3d7f 0 var(--k),transparent var(--k));-webkit-mask:radial-gradient(circle,transparent 29px,#000 30px);mask:radial-gradient(circle,transparent 29px,#000 30px)}
#idl .vremya{position:absolute;left:0;right:0;text-align:center;font:700 34px Unbounded,sans-serif;font-variant-numeric:tabular-nums;color:rgba(244,246,255,.92)}
#idl .zv3{position:absolute;left:0;right:0;display:flex;justify-content:center;gap:18px;font-size:34px;line-height:1}
#idl .zv3 span{color:#ffd24a;text-shadow:0 0 12px rgba(255,210,74,.8),0 0 30px rgba(255,180,40,.5)}
#idl .zv3 span.net{color:transparent;-webkit-text-stroke:1.5px rgba(170,180,210,.45);text-shadow:none}
#idl .zv3 span:nth-child(2){font-size:44px;margin-top:-8px}
`;
async function stranica(zapis) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'ru-RU' }); const p = await ctx.newPage();
  await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, { neon_prolet: 1, ...zapis });
  await p.goto(url + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 }); return p; }
const nalozhit = (p, css, html) => p.evaluate(([c, h]) => { const s = document.createElement('style'); s.textContent = c; document.head.appendChild(s); const d = document.createElement('div'); d.id = 'idl'; d.innerHTML = h; document.body.appendChild(d); }, [OBSHCH + css, html]);
const ik = f => `<i class="ik" style="--ik:url(ik/${f}.svg)"></i>`;
const tochki = (n, tek, sek, kl = 'tek') => `<div class="tochki" style="--sek:${sek}">${[0, 1, 2, 3, 4].map(i => `<i class="${i < tek ? 'da' : i === tek ? kl : ''}"></i>`).join('')}</div>`;
const SKRYT_MENU = `#menu > *:not(#doroga){visibility:hidden !important} #menu.velk::after{display:none !important} #ver{display:none}`;

// 1. Главный экран: блок 5, уровень 3 (Пояс)
{ const p = await stranica({ neon_blok: { blok: 5, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: ZU });
  await p.waitForTimeout(2500);
  await nalozhit(p, SKRYT_MENU, `<div class="verh"></div><div class="niz"></div><div class="shest">⚙&#xFE0E;</div><div class="schet">★ 54</div>` + tochki(5, 2, '#ff8a4c') + `<div class="dok"><div class="krug">${ik('linked-rings')}</div><div class="igrat"><b>▶&#xFE0E;</b></div><div class="krug">${ik('galaxy')}</div></div>`);
  await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/g09/i_dom.png' }); await p.context().close(); }

// 2. Победа уровня 4 блока 2, две ★ из трёх
{ const p = await stranica({ neon_blok: { blok: 2, uroven: 3, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: ZU });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1000); await p.evaluate(() => window.__neon.konec(1, 2)); await p.waitForTimeout(9000);
  await nalozhit(p, SKRYT_MENU, `<div class="verh"></div><div class="niz" style="height:330px"></div><div class="schet">★ 56</div>`
    + `<div class="zv3" style="bottom:262px"><span>★</span><span>★</span><span class="net">★</span></div><div class="vremya" style="bottom:196px">0:41</div>` + tochki(5, 4, '#8f7bff') + `<div class="dok"><div class="krug">${ik('stopwatch')}</div><div class="igrat"><b>▶&#xFE0E;</b></div><div class="krug">${ik('cycle')}</div></div>`);
  await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/g09/i_pob.png' }); await p.context().close(); }

// 3. Поражение там же: фотофиниш, полоса сил с отметкой лучшего мига, «Ещё раз» залита на долю
{ const p = await stranica({ neon_blok: { blok: 2, uroven: 3, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: ZU });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1000); await p.evaluate(() => window.__neon.konec(2)); await p.waitForTimeout(9000);
  await nalozhit(p, `#konec > *{visibility:hidden !important} #konec{background:none !important} #ver{display:none} #verh,#silA,#silB,#pz{visibility:hidden !important}
    #idl .rozov{position:absolute;inset:0;background:radial-gradient(ellipse 120% 70% at 50% 40%,rgba(255,61,127,0),rgba(255,61,127,.14) 70%,rgba(120,10,50,.3))}
    #idl .sila{position:absolute;left:75px;right:75px;bottom:214px;height:10px;border-radius:5px;background:#5a1838;overflow:visible}
    #idl .sila i{position:absolute;left:0;top:0;bottom:0;width:45%;border-radius:5px 0 0 5px;background:#19e3ff;box-shadow:0 0 10px #19e3ff}
    #idl .sila u{position:absolute;left:45%;top:-7px;width:3px;height:24px;border-radius:2px;background:#fff;box-shadow:0 0 8px #fff}`,
  `<div class="rozov"></div><div class="niz" style="height:300px"></div><div class="sila"><i></i><u></u></div>` + tochki(5, 3, '#8f7bff', 'pot') + `<div class="dok"><div class="krug">${ik('round-star')}</div><div class="igrat chast" style="--z:45%">${ik('cycle')}</div><div class="krug pust"></div></div>`);
  await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/g09/i_por.png' }); await p.context().close(); }

// 4. Пауза: поле замерло и размыто, рамка та же, «Заново» — держать
{ const p = await stranica({ neon_blok: { blok: 2, uroven: 3, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: ZU });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 500); await p.waitForTimeout(3500);
  await p.evaluate(() => document.querySelector('#pz').click()); await p.waitForTimeout(800);
  await nalozhit(p, `#menu > *{visibility:hidden !important} #menu{background:rgba(5,4,20,.35) !important} #ver,#podskazka{display:none !important} #verh,#silA,#silB,#pz{visibility:hidden !important} #pole,#metki{filter:blur(7px) brightness(.5) !important}`,
    `<div class="verh"></div><div class="niz"></div><div class="shest">⚙&#xFE0E;</div><div class="vremya" style="top:118px;font-size:34px">0:04</div>` + tochki(5, 3, '#8f7bff') + `<div class="dok"><div class="krug">${ik('round-star')}</div><div class="igrat">${ik('play-button')}<b>▶&#xFE0E;</b></div><div class="krug"><span class="kolco" style="--k:40%"></span>${ik('cycle')}</div></div>`);
  await p.evaluate(() => { const i = document.querySelector('#idl .igrat .ik'); if (i) i.remove(); });
  await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/g09/i_pauza.png' }); await p.context().close(); }

// 5. Настройки: та же шторка, слова только тут
{ const p = await stranica({ neon_blok: { blok: 5, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: ZU });
  await p.waitForTimeout(2500);
  const ryad = (t, pr) => `<div class="ryad"><span>${t}</span>${pr}</div>`, tumb = on => `<i class="tumb${on ? ' on' : ''}"></i>`, str = '<b class="str">›</b>';
  await nalozhit(p, SKRYT_MENU + `#idl .ten{position:absolute;inset:0;background:rgba(7,6,26,.55)}
    #idl .sht{position:absolute;left:0;right:0;bottom:0;border-radius:22px 22px 0 0;background:rgba(15,18,48,.96);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 -12px 40px rgba(0,0,0,.5);padding:12px 16px 42px}
    #idl .ruchka{display:block;width:36px;height:5px;border-radius:3px;background:rgba(244,246,255,.25);margin:0 auto 14px}
    #idl .zag{display:flex;align-items:center;justify-content:space-between;height:44px;margin-bottom:4px}
    #idl .zag b{font:700 20px Unbounded,sans-serif;font-size:24px;color:rgba(244,246,255,.7)} #idl .zag .zakr{width:44px;height:44px;display:flex;align-items:center;justify-content:center;font-size:20px;color:rgba(244,246,255,.6)}
    #idl .ryad{display:flex;align-items:center;justify-content:space-between;height:52px;border-bottom:1px solid rgba(244,246,255,.07);font:500 17px Inter,sans-serif}
    #idl .ryad .str{font-weight:400;color:rgba(244,246,255,.4);font-size:22px}
    #idl .tumb{width:51px;height:31px;border-radius:16px;background:rgba(244,246,255,.16);position:relative} #idl .tumb::after{content:'';position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff} #idl .tumb.on{background:#19e3ff} #idl .tumb.on::after{left:22px}
    #idl .yaz i{font-style:normal;color:rgba(244,246,255,.4)} #idl .yaz i.on{color:#19e3ff}
    #idl .sbros{color:#ff3d7f}
    #idl .ver{text-align:center;font:500 11px Inter,sans-serif;color:rgba(244,246,255,.35);margin-top:14px;letter-spacing:.02em}`,
    `<div class="verh"></div><div class="niz"></div><div class="shest">⚙&#xFE0E;</div><div class="schet">★ 54</div><div class="ten"></div><div class="sht"><i class="ruchka"></i><div class="zag"><b>⚙&#xFE0E;</b><span class="zakr">✕&#xFE0E;</span></div>`
    + ryad('Звук', tumb(1)) + ryad('Дрожь экрана', tumb(1)) + ryad('Язык', '<b class="yaz"><i class="on">Русский</i> / <i>English</i></b>') + ryad('Как играть', str) + ryad('Перенос прогресса', str) + ryad('Сообщить об ошибке', str) + ryad('Политика конфиденциальности', str) + `<div class="ryad sbros"><span>Сбросить прогресс</span></div><div class="ver">Неон 155 · d3f0c61</div></div>`);
  await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/g09/i_nastr.png' }); await p.context().close(); }

// 6. Загрузка: имя и точка, которая станет твоей точкой на карте
{ const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); const p = await ctx.newPage(); await p.goto(url + 'zvuki/');
  await p.setContent(`<html><head><style>
  @font-face{font-family:'Unbounded';font-weight:200 900;src:url(${url}shrift/unbounded-lat.woff2)}
  @font-face{font-family:'UnboundedC';font-weight:200 900;src:url(${url}shrift/unbounded-cyr.woff2)}
  body{margin:0;width:390px;height:844px;background:radial-gradient(ellipse at 50% 40%,#1a1450 0%,#070818 62%);overflow:hidden;position:relative}
  b{position:absolute;left:0;right:0;top:300px;text-align:center;font:800 54px UnboundedC,Unbounded,sans-serif;letter-spacing:.22em;padding-left:.22em;color:#e9fbff;text-shadow:0 0 10px #19e3ff,0 0 28px #19e3ff,0 0 60px #7b6cff}
  .t{position:absolute;left:195px;top:560px;width:0;height:0}
  .t i{position:absolute;border-radius:50%;transform:translate(-50%,-50%)}
  .t .a{width:38px;height:38px;background:radial-gradient(circle,#fff 0,#bff6ff 18%,#19e3ff 45%,rgba(25,227,255,0) 72%)}
  .t .b{width:90px;height:90px;box-shadow:0 0 0 1px rgba(25,227,255,.35);} .t .c{width:150px;height:150px;box-shadow:0 0 0 1px rgba(25,227,255,.15)}
  .t .d{width:240px;height:240px;background:radial-gradient(circle,rgba(25,227,255,.18),rgba(25,227,255,0) 60%)}
  .z{position:absolute;width:2px;height:2px;border-radius:50%;background:#cfe9ff;opacity:.6}
  </style></head><body><b>НЕОН</b><div class="t"><i class="d"></i><i class="c"></i><i class="b"></i><i class="a"></i></div>
  ${Array.from({ length: 70 }, (_, i) => { const h = k => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }, x = Math.round(h(1) * 390), y = Math.round(h(2) * 844), o = (0.15 + h(3) * 0.6).toFixed(2); return `<div class="z" style="left:${x}px;top:${y}px;opacity:${o}"></div>`; }).join('')}</body></html>`);
  await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/g09/i_zagr.png' }); await ctx.close(); }
await b.close(); srv.close();
