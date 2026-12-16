// Правила своего ящика связи: кто что читает и пишет. В общем бесплатном ящике любой мог подписаться на «#»
// и читать журналы партий и копии прогресса. Здесь игра читает только то, что ей положено знать:
//   комната партии — по коду из 5 цифр; трубки друга — по его номеру; копия прогресса — по коду переноса из 12 знаков;
//   доска игроков — всем (так задумано); журналы партий игра только пишет, читает их один сборщик с ключом.
// Подписка с «+» и «#» игре запрещена, кроме доски. Числа — predely: размер письма, срок хранения по видам.
// Записку на доску кладёт и стирает только её хозяин: сокет, чьё завещание лежит в трубке u/<тот же номер>/s (так делает druzya.js).
const ID = '[a-z0-9]{1,24}';
export const VIDY = [ // filtr — единственная разрешённая подписка с «+»; chit/pis — можно ли игре читать и писать
  { k: 'komnata', re: /^s2d-neon\/\d{5}\/[hg]$/, chit: true, pis: true },
  { k: 'drug', re: new RegExp(`^s2d-neon/u/${ID}/(zov|s|vyzov|rek)$`), chit: true, pis: true },
  { k: 'doska', re: new RegExp(`^s2d-neon/doska/${ID}$`), filtr: 's2d-neon/doska/+', chit: true, pis: true },
  { k: 'kopiya', re: /^s2d-neon\/k\/[A-Za-z0-9]{8,24}(\/x)?$/, chit: true, pis: true },
  { k: 'zhurnal', re: new RegExp(`^s2d-neon/zh(_test)?/${ID}/[A-Za-z0-9_]{1,24}(/[A-Za-z0-9_]{1,24})?$`), chit: false, pis: true },
  { k: 'otvet', re: new RegExp(`^s2d-neon/zh_ok(_test)?/${ID}$`), chit: true, pis: false },
];
export const vid = t => VIDY.find(v => v.re.test(t)) || null;
// rol: 'igra' — любой телефон; 'sbor' — сборщик журналов (вошёл с ключом): читает и пишет всё под s2d-neon/.
export function mozhnoChitat(filtr, rol) {
  if (rol === 'sbor') return /^s2d-neon\/[^+#]*(\/#|\/\+)?$/.test(filtr) || vid(filtr) !== null;
  const d = VIDY.find(v => v.filtr === filtr); if (d) return d.chit;
  if (/[+#]/.test(filtr)) return false; const v = vid(filtr); return !!v && v.chit;
}
export function mozhnoPisat(trubka, rol, dlina, P, zav = '') { // zav — трубка завещания этого сокета
  if (/[+#]/.test(trubka)) return false; const v = vid(trubka); if (!v) return false;
  if (dlina > (P.razmer[v.k] || P.razmer.prochee)) return false; if (rol === 'sbor') return true;
  if (v.k === 'doska') return zav === `s2d-neon/u/${trubka.slice('s2d-neon/doska/'.length)}/s`;
  return v.pis;
}
// Сколько миллисекунд ящик хранит письмо «с хранением» этого вида.
export const srok = (trubka, P) => { const v = vid(trubka); return (P.hranit_dnej[v ? v.k : 'prochee'] || P.hranit_dnej.prochee) * 864e5; };
