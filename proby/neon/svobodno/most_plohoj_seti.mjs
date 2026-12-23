// Посредник для проверок прямой связи: письма UDP между двумя окнами идут с дорогой zad мс (±drozh) и теряются с долей poterya.
// Адреса в знакомстве WebRTC подменяются портами посредника. ctx — контекст playwright, в нём оба окна.
import dgram from 'node:dgram';
export async function most(ctx, { zad = 75, drozh = 10, poterya = 0 } = {}) {
  const vh = new Map(), porty = new Map(), st = { bylo: 0, poteryano: 0 }, soketi = []; // vh: настоящий порт → порт посредника; porty: настоящий порт → гнездо, от чьего имени он пишет
  const dat = (h, p) => { if (!vh.has(p)) vh.set(p, new Promise(ok => { const s = dgram.createSocket('udp4'); soketi.push(s);
    s.on('message', (m, r) => { st.bylo++; if (Math.random() < poterya) { st.poteryano++; return; } setTimeout(() => { try { (porty.get(r.port) || s).send(m, p, h); } catch (_) {} }, zad + Math.random() * drozh); });
    s.bind(0, '0.0.0.0', () => { porty.set(p, s); ok(s.address().port); }); })); return vh.get(p); };
  await ctx.exposeFunction('__most', async c => { const q = c.candidate.split(' '); if ((q[2] || '').toLowerCase() !== 'udp' || !/^\d+(\.\d+){3}$/.test(q[4])) return null; q[5] = await dat(q[4], +q[5]); return { ...c, candidate: q.join(' ') }; });
  await ctx.addInitScript(() => { const P = RTCPeerConnection.prototype, add = P.addIceCandidate, srd = P.setRemoteDescription;
    P.addIceCandidate = async function (c) { const n = await window.__most(c.toJSON ? c.toJSON() : c); if (n) return add.call(this, n); };
    P.setRemoteDescription = function (d) { return srd.call(this, { type: d.type, sdp: d.sdp.replace(/a=candidate:.*\r\n/g, '') }); }; });
  return { st, zakryt: () => soketi.forEach(s => { try { s.close(); } catch (_) {} }) };
}
