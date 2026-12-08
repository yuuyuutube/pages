import { angularDifference } from '../../core/astronomy.js';
import { beijingSolar } from '../../core/chinese-calendar.js';
import { bodies, dignityFor, mansionRulers, palaceRulers } from './knowledge.js';

const aspectRules = /** @type {const} */ ([
  ['合照', 0, 8, '兩曜黃經接近，讀兩者聚合的主題。'],
  ['六合', 60, 4, '兩曜約相距兩宮，可留意如何互相配合。'],
  ['四正', 90, 6, '兩曜約相距三宮，讀交會處的拉扯和調整。'],
  ['三方', 120, 6, '兩曜約相距四宮，可參照相互呼應的主題。'],
  ['對照', 180, 8, '兩曜約相隔半圈，讀對應位置之間的拉力。'],
]);

export const exactAspects = aspectRules.flatMap(([type, angle]) =>
  (angle === 0 || angle === 180 ? [angle] : [angle, -angle]).map((value) => ({ type, angle: value })));

/** @typedef {import('./engine.js').SevenChart} SevenChart */
/** @typedef {import('./engine.js').SevenId} SevenId */

/** @param {SevenChart} first @param {SevenChart} [natal] */
export function illuminationRelations(first, natal) {
  return first.positions.flatMap((moving, index) => (natal ? natal.positions : first.positions.slice(index + 1)).flatMap((target) => {
    const angle = Math.abs(angularDifference(moving.longitude, target.longitude));
    const rule = aspectRules.find(([, exact, allowance]) => Math.abs(exact - angle) <= allowance);
    if (!rule) return [];
    const [type, exact, allowance, text] = rule;
    const orb = Math.abs(exact - angle);
    return [{ moving: moving.id, target: target.id, angle, type, orb, allowance, text }];
  })).sort((a, b) => a.orb / a.allowance - b.orb / b.allowance);
}

const roles = /** @type {const} */ ([
  ['天祿', '工作所得與職責'], ['天暗', '資訊不明與需辨識的盲點'], ['天福', '福分與可獲得的支持'],
  ['天耗', '消耗與資源支出'], ['天蔭', '照應和承接'], ['天貴', '協助和提攜'],
  ['天刑', '約束與規範'], ['天印', '職分和信任'], ['天囚', '牽制和限制'], ['天權', '主事和權責'],
]);
export const transformOrder = /** @type {const} */ (['Mars', 'Apogee', 'Jupiter', 'Venus', 'Saturn', 'Moon', 'Mercury', 'Ziqi', 'Ketu', 'Rahu']);
const elements = { Sun: '火', Moon: '水', Mercury: '水', Venus: '金', Mars: '火', Jupiter: '木',
  Saturn: '土', Rahu: '火', Ketu: '土', Apogee: '水', Ziqi: '木' };
const phases = '木火土金水';

/** @param {SevenId} star @param {SevenId} ruler */
function relation(star, ruler) {
  const distance = (phases.indexOf(elements[star]) - phases.indexOf(elements[ruler]) + 5) % 5;
  return ['比和', '用', '仇', '難', '恩'][distance];
}

/** @param {SevenChart} chart */
export function transformsFor(chart) {
  const stem = beijingSolar(Date.parse(chart.utc)).getLunar().getYearInGanZhiExact()[0];
  const start = '甲乙丙丁戊己庚辛壬癸'.indexOf(stem);
  const asc = chart.ascendant;
  const items = roles.map(([role, text], index) => {
    const id = transformOrder[(start + index) % 10];
    const body = chart.positions.find((position) => position.id === id);
    return { role, text, id, house: body?.house ?? null, branch: body?.branch ?? '',
      withPalace: asc ? relation(id, palaceRulers[asc.branch]) : null,
      withMansion: asc ? relation(id, mansionRulers[asc.mansion]) : null };
  });
  return { stem, items };
}

/** @param {SevenChart} chart */
export function natalPatterns(chart) {
  const { ascendant: asc, positions } = chart;
  const [sun, moon, mercury, venus] = positions;
  /** @param {number} a @param {number} b */
  const distance = (a, b) => Math.abs(angularDifference(a, b));
  /** @param {typeof sun} a @param {typeof sun} b */
  const offset = (a, b) => (a.sector - b.sector + 12) % 12;
  /** @param {typeof sun} body */
  const clear = (body) => positions.every((other) => !['Saturn', 'Ketu', 'Rahu'].includes(other.id) || body.sector !== other.sector);
  const results = [];
  const sunMoon = clear(sun) && clear(moon);
  if (asc && sunMoon && sun.sector !== moon.sector) {
    const pair = [sun, moon].map(({ sector }) => (sector - asc.sector + 12) % 12).sort((a, b) => a - b);
    if (pair[0] === 1 && pair[1] === 11) results.push({ name: '日月夾命', text: '日月分居命宮兩鄰，傳統以兩側共同支持命宮取象。' });
    if (pair[0] === 4 && pair[1] === 8) results.push({ name: '日月拱命', text: '日月各在命宮的三合一方，可將兩曜的主題合讀。' });
  }
  const apogee = positions.find(({ id }) => id === 'Apogee');
  if ([mercury, venus].every((body) => body.speed >= 0 && [0, 1, 11].includes(offset(body, sun))
    && (!apogee || distance(body.longitude, apogee.longitude) > 5))) {
    results.push({ name: '金水輔陽', text: '太白、辰星順行且近太陽，兩曜皆與月孛相距超過五度。傳統可從人際協調和文書表達如何支持主事來讀。' });
  }
  const planets = positions.slice(2, 7).filter((body) => body.speed >= 0);
  const nearSun = planets.filter((body) => distance(body.longitude, sun.longitude) <= 60);
  const nearMing = asc ? planets.filter((body) => [0, 11, 10, 9, 8, 6, 4].includes((body.sector - asc.sector + 12) % 12)) : [];
  const group = nearSun.length >= nearMing.length ? nearSun : nearMing;
  if (group.length >= 4) results.push({ name: group.length === 5 ? '五星聚會' : '四星聚會',
    text: `${group.length} 顆順行五星${group === nearSun ? '聚朝太陽，與太陽相距最多六十度' : '聚向命宮或官祿一帶'}。` });
  if (asc) {
    const { items } = transformsFor(chart);
    const fortune = items.find(({ role }) => role === '天祿');
    const first = positions.find(({ id }) => id === fortune?.id);
    if (first) {
      for (const companion of items.filter(({ role }) => role === '天貴' || role === '天福')) {
        const second = positions.find(({ id }) => id === companion.id);
        if (!second || first.sector === second.sector) continue;
        const offsets = [first, second].map(({ sector }) => (sector - asc.sector + 12) % 12).sort((a, b) => a - b);
        const shape = offsets[0] === 1 && offsets[1] === 11 ? '夾命' : offsets[0] === 4 && offsets[1] === 8 ? '三合拱命' : null;
        if (shape) results.push({ name: `天祿、${companion.role}${shape}`,
          text: `天祿${bodies[first.id].name}在${first.branch}宮，${companion.role}${bodies[second.id].name}在${second.branch}宮，兩曜${shape}。可對照本人行事與外界支持如何連結。` });
      }
    }
    const ruler = positions.find(({ id }) => id === palaceRulers[asc.branch]);
    if (ruler && ruler.speed >= 0) {
      const dignity = dignityFor(ruler);
      if (dignity.inPalace || dignity.inMansion) results.push({ name: '命主得位', text: '命宮主順行，並落在自己所主的地支宮或宿。' });
    }
  }
  return results;
}
