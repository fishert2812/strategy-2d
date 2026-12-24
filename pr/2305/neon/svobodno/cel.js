// Цель узла по самому полю (проверка по блокам 05.12, блок 3). Числа — neon.json → uspej.dolya_polya, derzhis.zv_zahvatov.
// «Успей»: сектор задаёт n планет под Попкорн (Пояс: 15), а на узле без Попкорна (особый узел 10, дикая нить) планет на поле вдвое
// меньше. n не больше доли ничьих и чужих планет на старте (Ядра не в счёт).
export function celPolya(P, S) { const c = P.cel; if (!c || c.tip !== 'uspej' || !c.dolya_polya) return c;
  const est = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq').length; c.n = Math.max(1, Math.min(c.n, Math.round(est * c.dolya_polya))); return c; }
// Звёзды «Продержись»: держишься ровно t_s секунд, звезда «быстрее нормы» недостижима. Третья — «захвати N планет», за бездействие её нет.
// tretya — строка подсказки третьей звезды: ключ текста и числа для него.
export function zvezdyCeli(zv, cel, S) {
  if (!cel || cel.tip !== 'derzhis' || !cel.zv_zahvatov) return { ...zv, tretya: { k: 'itog.zv_do', t: zv.norma } };
  const bystro = (S.zahvatov || 0) >= cel.zv_zahvatov;
  return { ...zv, bystro, n: 1 + (zv.bez_poter ? 1 : 0) + (bystro ? 1 : 0), tretya: { k: 'itog.zv_zahvati', n: cel.zv_zahvatov } }; }
;(globalThis.__sb || (globalThis.__sb = {}))['3a1224b'] = 1;
