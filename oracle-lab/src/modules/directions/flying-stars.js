import { directions, mountains } from '../../core/directions.js';
import { mountainNamed, oppositeMountain } from './house.js';

/** @typedef {import('../../core/directions.js').DirectionId | 'C'} PalaceId */
/** @typedef {ReturnType<typeof flyingStarChart>} FlyingStarChart */

/** 洛書飛泊路徑：中宮 → 乾 → 兌 → 艮 → 離 → 坎 → 坤 → 震 → 巽。 */
const flightPath = /** @type {const} */ (['C', 'NW', 'W', 'NE', 'S', 'N', 'SW', 'E', 'SE']);

/** 北方在上的九宮格閱讀順序。 */
const gridOrder = /** @type {const} */ (['NW', 'N', 'NE', 'W', 'C', 'E', 'SW', 'S', 'SE']);

export const firstPeriodYear = 1864;
export const lastPeriodYear = 2099;

export const starNames = ['', '一白', '二黑', '三碧', '四綠', '五黃', '六白', '七赤', '八白', '九紫'];

export const flyingStarRuleset = {
  id: 'xuankong-xiagua', version: '1.0.0',
  period: '三元九運自 1864 年上元一運起，每運 20 年，年份以立春換年。',
  base: '當運的運星入中宮，沿洛書路徑順飛排出運盤。',
  stars: '坐宮與向宮的運星各自入中為山星與向星。順逆看該數原宮中與坐山或向首同元龍之山的陰陽，陽順陰逆；五入中時以坐山或向首本身的陰陽定。',
  replacement: '本盤只排下卦。兼向時部分流派改用替卦起星，本站未啟用。',
  sources: [
    'https://github.com/voidforall/fengshui.skill/blob/a17780098a4a6bfb5336d044d79f96f0151e32fc/lib/kanyu/feixing.py',
    'https://github.com/voidforall/fengshui.skill/blob/a17780098a4a6bfb5336d044d79f96f0151e32fc/lib/kanyu/core.py',
    'https://www.163.com/dy/article/ED6LF9BA05486IN8.html',
    'https://www.masterseanchan.com/zh-hant/blog/風水第九運飛星爲變化做好準備/',
  ],
};

/** @param {number} year A 立春-based year. */
export function periodOfYear(year) {
  if (!Number.isInteger(year) || year < firstPeriodYear || year > lastPeriodYear) {
    throw new Error(`請選擇 ${firstPeriodYear} 至 ${lastPeriodYear} 年。`);
  }
  const cycle = Math.floor((year - firstPeriodYear) / 20);
  const period = cycle % 9 + 1;
  const start = firstPeriodYear + cycle * 20;
  return { period, start, end: start + 19, era: ['上元', '中元', '下元'][Math.floor((period - 1) / 3)] };
}

/** @param {number} center @param {boolean} forward */
export function fly(center, forward) {
  return Object.fromEntries(flightPath.map((palace, step) =>
    [palace, ((center - 1 + (forward ? step : -step)) % 9 + 9) % 9 + 1]));
}

/** Palace of each Luo Shu number; 5 has no outer palace. @param {number} number */
const homePalace = (number) => directions.find((direction) => direction.number === number);

/** @param {Record<string, number>} base @param {import('../../core/directions.js').Mountain} reference */
function starEntry(base, reference) {
  const star = base[reference.palace];
  const palace = homePalace(star);
  const by = palace ? mountains.find((mountain) => mountain.palace === palace.id && mountain.dragon === reference.dragon) : reference;
  if (!by) throw new Error('找不到同元龍的山。');
  return { star, by: by.name, forward: by.yang };
}

/** @param {number} period @param {string} sittingName */
export function flyingStarChart(period, sittingName) {
  if (!Number.isInteger(period) || period < 1 || period > 9) throw new Error('元運須為一至九運。');
  const sitting = mountainNamed(sittingName);
  const facing = oppositeMountain(sitting);
  const base = fly(period, true);
  const mountainEntry = starEntry(base, sitting);
  const facingEntry = starEntry(base, facing);
  const mountainStars = fly(mountainEntry.star, mountainEntry.forward);
  const facingStars = fly(facingEntry.star, facingEntry.forward);
  const palaces = gridOrder.map((id) => ({
    id, base: base[id], mountain: mountainStars[id], facing: facingStars[id],
    role: /** @type {'sitting' | 'facing' | null} */ (id === sitting.palace ? 'sitting' : id === facing.palace ? 'facing' : null),
  }));
  const at = /** @param {string} id */ (id) => ({ mountain: mountainStars[id], facing: facingStars[id] });
  const back = at(sitting.palace);
  const front = at(facing.palace);
  /** @type {'旺山旺向' | '上山下水' | '雙星到向' | '雙星到坐' | null} */
  let pattern = null;
  if (back.mountain === period && front.facing === period) pattern = '旺山旺向';
  else if (front.mountain === period && back.facing === period) pattern = '上山下水';
  else if (front.mountain === period && front.facing === period) pattern = '雙星到向';
  else if (back.mountain === period && back.facing === period) pattern = '雙星到坐';
  const centers = /** @type {const} */ ([['山星', mountainEntry], ['向星', facingEntry]]).flatMap(([name, entry]) =>
    entry.star === 5 ? [`${name}五入中${entry.forward ? '順飛，與洛書原盤相同（伏吟）' : '逆飛，與洛書原盤相反（反吟）'}`] : []);
  return { period, sitting: sitting.name, facing: facing.name, sittingPalace: sitting.palace, facingPalace: facing.palace,
    mountainEntry, facingEntry, palaces, pattern, notes: centers };
}
