// Ящик связи «Неона» на Cloudflare Workers: один Durable Object держит все сокеты и письма с хранением (SQLite).
// Игра ходит сюда тем же MQTT по wss, что и в общий ящик: в игре меняется одна строка — neon.json → onlajn.brokery.
// Ключ сборщика журналов — секрет SBOR_KLYUCH (wrangler secret put SBOR_KLYUCH). Выкладка — README.md.
import { DurableObject } from 'cloudflare:workers';
import { sozdatYashchik } from './yashchik.js';
import P from './predely.json';

export class Yashchik extends DurableObject {
  constructor(ctx, env) { super(ctx, env); const sql = ctx.storage.sql;
    sql.exec('CREATE TABLE IF NOT EXISTS pisma (t TEXT PRIMARY KEY, m BLOB NOT NULL, d INTEGER NOT NULL)');
    sql.exec('CREATE INDEX IF NOT EXISTS pisma_d ON pisma (d)');
    const hran = {
      async vzyat(t) { const r = sql.exec('SELECT m, d FROM pisma WHERE t = ?', t).toArray()[0]; return r ? { m: new Uint8Array(r.m), do: r.d } : null; },
      async polozhit(t, m, d) { sql.exec('INSERT OR REPLACE INTO pisma (t, m, d) VALUES (?, ?, ?)', t, m, d); },
      async ubrat(t) { sql.exec('DELETE FROM pisma WHERE t = ?', t); },
      async svezhie(nachalo, skolko, teper) { return sql.exec('SELECT t, m FROM pisma WHERE t >= ? AND t < ? AND d > ? ORDER BY d DESC LIMIT ?', nachalo, nachalo + '￿', teper, skolko).toArray().map(r => ({ t: r.t, m: new Uint8Array(r.m) })); },
      async prosrochennye(teper) { return sql.exec('DELETE FROM pisma WHERE d <= ?', teper).rowsWritten; },
      async obem() { return sql.exec('SELECT COALESCE(SUM(LENGTH(m)), 0) AS n FROM pisma').toArray()[0].n; },
    };
    this.klyuch = env.SBOR_KLYUCH || ''; this.tik = 0;
    ctx.blockConcurrencyWhile(async () => { this.ya = await sozdatYashchik({ hran, P, klyuchSbora: this.klyuch }); if (!(await ctx.storage.getAlarm())) await ctx.storage.setAlarm(Date.now() + P.chistka_min * 60000); });
  }
  async alarm() { await this.ya.chistit(); await this.ctx.storage.setAlarm(Date.now() + P.chistka_min * 60000); }
  async fetch(req) {
    if ((req.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') { // счёт ящика — только с ключом сборщика
      if (!this.klyuch || new URL(req.url).searchParams.get('klyuch') !== this.klyuch) return new Response('', { status: 403 });
      return new Response(JSON.stringify({ sokety: this.ya.sokety(), obem: this.ya.obem(), ...this.ya.schet }), { headers: { 'content-type': 'application/json' } }); }
    const [klient, server] = Object.values(new WebSocketPair()); server.accept(); server.binaryType = 'arraybuffer';
    const k = this.ya.otkryt({ poslat: b => { try { server.send(b); } catch (_) {} }, zakryt: () => { try { server.close(1000); } catch (_) {} } }, req.headers.get('CF-Connecting-IP') || '');
    if (k) { server.addEventListener('message', e => { if (typeof e.data === 'string') server.close(1003); else k.pismo(new Uint8Array(e.data)); });
      const konec = () => k.zakryto(); server.addEventListener('close', konec); server.addEventListener('error', konec);
      if (!this.tik) this.tik = setInterval(() => { this.ya.proverit(); if (!this.ya.sokety()) { clearInterval(this.tik); this.tik = 0; } }, 5000); }
    return new Response(null, { status: 101, webSocket: klient, headers: { 'Sec-WebSocket-Protocol': 'mqtt' } });
  }
}
export default { fetch(req, env) { // запрос без сокета и без ключа до ящика не доходит: не будит его и не тратит его счёт
    if ((req.headers.get('Upgrade') || '').toLowerCase() !== 'websocket' && !new URL(req.url).searchParams.get('klyuch')) return new Response('', { status: 426 });
    return env.YASHCHIK.get(env.YASHCHIK.idFromName('glavnyj')).fetch(req); } };
