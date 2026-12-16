// Ящик связи: ядро без Cloudflare (worker.js подключает его к сокетам и хранилищу, тест — к подставным).
// Сокет: { poslat(байты), zakryt() }; ip — адрес клиента (для пределов на адрес).
// Хранилище писем «с хранением» (async): vzyat(t) → { m, do } | null; polozhit(t, m, do); ubrat(t);
//   svezhie(nachalo, skolko, teper) → [{ t, m }] — непросроченные письма трубок с этим началом, свежие первыми;
//   prosrochennye(teper) — стереть просроченные, вернуть число; obem() → байт всего.
// В памяти ядро держит только сокеты: письма лежат в хранилище, подписка читает их одним запросом, а не обходом всех.
// Одно сообщение WebSocket — ровно один пакет MQTT (так шлёт svyaz.js); иное — сокет закрываем.
import { razobrat, connect, subscribe, publish, podhodit, CONNACK, SUBACK, UNSUBACK, PUBACK, PINGRESP, PUBLISH } from './mqtt.js';
import { mozhnoChitat, mozhnoPisat, srok, vid } from './pravila.js';

export async function sozdatYashchik({ hran, P, klyuchSbora = '', teper = Date.now }) {
  const sokety = new Set(), poIp = new Map(); // poIp: адрес → { n: сокетов, bajt: положено на хранение, den: номер суток }
  const schet = { podkl: 0, pisem: 0, otkaz_chit: 0, otkaz_pis: 0, chastota: 0, otkaz_mesto: 0, otkaz_ip: 0, tihih: 0 };
  let obem = await hran.obem();
  const ipZ = ip => { let q = poIp.get(ip); const den = Math.floor(teper() / 864e5); if (!q) poIp.set(ip, q = { n: 0, bajt: 0, den }); if (q.den !== den) { q.den = den; q.bajt = 0; } return q; };
  const vedro = (k, skolko = 1) => { const n = teper(); k.vedro = Math.min(P.zapas, k.vedro + (n - k.vedroT) / 1000 * P.pisem_v_sek); k.vedroT = n; if (k.vedro < skolko) { schet.chastota++; return false; } k.vedro -= skolko; return true; };
  async function razoslat(k, t, m, hranit) { // k — сокет-автор (для пределов на адрес)
    if (hranit) {
      if (m.length) { const q = ipZ(k.ip);
        if (k.rol !== 'sbor' && (q.bajt + m.length > P.hranit_na_ip_mb * 1048576 || (vid(t).k === 'zhurnal' && obem + m.length > P.hranit_vsego_mb * 1048576))) { schet.otkaz_mesto++; return; }
        q.bajt += m.length; const bylo = await hran.vzyat(t); obem += m.length - (bylo ? bylo.m.length : 0); await hran.polozhit(t, m, teper() + srok(t, P));
      } else { const bylo = await hran.vzyat(t); if (bylo) { obem -= bylo.m.length; await hran.ubrat(t); } }
    }
    if (!m.length) return; const p = PUBLISH(t, m, false);
    for (const q of sokety) if (q.voshel && !q.konec && q.filtry.some(f => podhodit(f, t))) q.s.poslat(p);
  }
  async function hranimye(k, f) { const n = teper();
    if (!/[+#]/.test(f)) { const q = await hran.vzyat(f); if (q && q.do > n && !k.konec) k.s.poslat(PUBLISH(f, q.m, true)); return; }
    const nachalo = f.replace(/[+#]$/, ''), skolko = k.rol === 'sbor' ? P.sbor_stranica : P.doska_pokaz; // фильтр с «+» или «#» в конце: доска у игры, журналы у сборщика
    for (const q of await hran.svezhie(nachalo, skolko, n)) if (!k.konec && podhodit(f, q.t)) k.s.poslat(PUBLISH(q.t, q.m, true)); }
  const zakryt = k => { if (k.konec) return; k.konec = true; try { k.s.zakryt(); } catch (_) {} return konec(k); }; // закрываем сами: ядро сокет больше не слушает, завещание уходит
  function konec(k) { if (!sokety.delete(k)) return Promise.resolve(); k.konec = true; const q = poIp.get(k.ip); if (q) { q.n--; if (q.n <= 0 && !q.bajt) poIp.delete(k.ip); }
    const z = k.zav; k.zav = null; return z && vedro(k) ? razoslat(k, z.t, z.m, z.hranit).catch(() => {}) : Promise.resolve(); }
  async function paketPrishel(k, { tip, flagi, telo }) {
    k.byl = teper();
    if (tip === 1) { if (k.voshel) return zakryt(k); const c = connect(telo); k.rol = (klyuchSbora && c.user === 'sbor' && c.pass === klyuchSbora) ? 'sbor' : 'igra';
      if (c.user === 'sbor' && k.rol !== 'sbor') { k.s.poslat(CONNACK(4)); return zakryt(k); } /* сборщик с неверным ключом — отказ, а не тихая роль игры */
      k.zav = c.zav && mozhnoPisat(c.zav.t, k.rol, c.zav.m.length, P, c.zav.t) ? c.zav : null; k.zavT = c.zav ? c.zav.t : ''; k.voshel = true; schet.podkl++; return k.s.poslat(CONNACK(0)); }
    if (!k.voshel) return zakryt(k);
    if (tip === 8) { const { pid, filtry } = subscribe(telo), kody = [], novye = [];
      if (filtry.length > P.podpisok || !vedro(k, 1 + filtry.length / 20)) return zakryt(k);
      for (const f of filtry) { const est = k.filtry.includes(f), kom = !est && vid(f) && vid(f).k === 'komnata';
        const ok = est || (mozhnoChitat(f, k.rol) && k.filtry.length < P.podpisok && (!kom || k.komnat < P.komnat || k.rol === 'sbor'));
        kody.push(ok ? 0 : 0x80); if (!ok) schet.otkaz_chit++; else if (!est) { k.filtry.push(f); novye.push(f); if (kom) k.komnat++; } }
      k.s.poslat(SUBACK(pid, kody)); for (const f of novye) await hranimye(k, f); return; } // повторная подписка хранимые письма заново не шлёт
    if (tip === 10) { const { pid, filtry } = subscribe(telo, false); k.filtry = k.filtry.filter(f => !filtry.includes(f)); return k.s.poslat(UNSUBACK(pid)); } // счёт комнат k.komnat при отписке не уменьшаем: иначе коды перебирают кругом «подписка — отписка»
    if (tip === 3) { const q = publish(flagi, telo); if (q.qos) k.s.poslat(PUBACK(q.pid)); if (!vedro(k)) return;
      if (!mozhnoPisat(q.t, k.rol, q.m.length, P, k.zavT)) { schet.otkaz_pis++; return; } schet.pisem++; return razoslat(k, q.t, q.m, q.hranit); }
    if (tip === 12) return k.s.poslat(PINGRESP());
    if (tip === 14) { k.zav = null; return zakryt(k); } // попрощался сам: завещание не нужно
    return zakryt(k);
  }
  return {
    schet, sokety: () => sokety.size, obem: () => obem,
    otkryt(s, ip = '') { // новый сокет; возвращает { pismo(байты), zakryto() } или null — с этого адреса сокетов уже слишком много
      const q = ipZ(ip); if (q.n >= P.soketov_na_ip) { schet.otkaz_ip++; try { s.zakryt(); } catch (_) {} return null; } q.n++;
      const k = { s, ip, voshel: false, konec: false, rol: 'igra', filtry: [], komnat: 0, zav: null, zavT: '', ochered: Promise.resolve(), vedro: P.zapas, vedroT: teper(), byl: teper() }; sokety.add(k);
      return {
        pismo(b) { if (k.konec) return k.ochered; const r = razobrat(b, P.paket_max); if (r.oshibka || r.pakety.length !== 1 || r.hvost.length) return zakryt(k);
          return k.ochered = k.ochered.then(() => !k.konec && paketPrishel(k, r.pakety[0])).catch(() => zakryt(k)); },
        zakryto() { return konec(k); },
      }; },
    // Раз в несколько секунд: закрыть молчащих (телефон пропал без прощания — его завещание уходит) и не вошедших.
    proverit() { const n = teper(); for (const k of [...sokety]) if (n - k.byl > (k.voshel ? P.tiho_s : P.vhod_s) * 1000) { schet.tihih++; zakryt(k); } },
    async chistit() { const u = await hran.prosrochennye(teper()); obem = await hran.obem(); const den = Math.floor(teper() / 864e5); for (const [ip, q] of poIp) if (q.n <= 0 && q.den !== den) poIp.delete(ip); return u; },
  };
}
