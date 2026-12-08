/** 西洋占星亮點：相位圖形、元素或模式缺席、逆行數與上升太陽同座。
 * 偵測器同時用於頁面與 scripts/unit-rarity.mjs 抽樣，只讀確切生時的熱帶黃道本命盤。 */
import { calculateNatal } from './engine.js';
import { planets, signs } from './knowledge.js';

/** @typedef {import('./engine.js').NatalChart} NatalChart */
/** @typedef {import('../../core/astronomy.js').BodyId} BodyId */
/** @typedef {import('../../core/rarity.js').Detector<NatalChart>} Detector */

export const highlightVersion = '1.0.0';

/** @param {NatalChart} chart */
function aspectMap(chart) {
  /** @type {Map<string, string>} */
  const map = new Map();
  for (const { from, to, id } of chart.aspects) map.set(`${from}|${to}`, id).set(`${to}|${from}`, id);
  return (/** @type {BodyId} */ a, /** @type {BodyId} */ b) => map.get(`${a}|${b}`);
}

/** 相位圖形：只用本命十星之間、落入容許度的主要相位，依常見定義組合。
 * 大三角＝三星兩兩三分相；T 三角＝一組對分相，兩端都與第三星四分；大十字＝兩組對分相互相四分；星群＝同一星座三星以上。
 * @param {NatalChart} chart */
export function aspectPatterns(chart) {
  const ids = chart.bodies.map(({ id }) => id);
  const kind = aspectMap(chart);
  /** @type {BodyId[][]} */
  const grandTrines = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) for (let k = j + 1; k < ids.length; k++) {
    if (kind(ids[i], ids[j]) === 'trine' && kind(ids[j], ids[k]) === 'trine' && kind(ids[i], ids[k]) === 'trine') grandTrines.push([ids[i], ids[j], ids[k]]);
  }
  const oppositions = chart.aspects.filter(({ id }) => id === 'opposition').map(({ from, to }) => [from, to]);
  /** @type {{ apex: BodyId; base: BodyId[] }[]} */
  const tSquares = oppositions.flatMap(([a, b]) => ids.filter((c) => c !== a && c !== b && kind(a, c) === 'square' && kind(b, c) === 'square')
    .map((apex) => ({ apex, base: [a, b] })));
  /** @type {BodyId[][]} */
  const grandCrosses = [];
  oppositions.forEach(([a, b], index) => oppositions.slice(index + 1).forEach(([c, d]) => {
    if (new Set([a, b, c, d]).size === 4 && [[a, c], [a, d], [b, c], [b, d]].every(([x, y]) => kind(x, y) === 'square')) grandCrosses.push([a, b, c, d]);
  }));
  const stelliums = signs.map((_, sign) => ({ sign, members: chart.bodies.filter((body) => body.sign === sign).map(({ id }) => id) }))
    .filter(({ members }) => members.length >= 3).sort((a, b) => b.members.length - a.members.length);
  return { grandTrines, tSquares, grandCrosses, stelliums };
}

/** @param {BodyId[]} list */
const names = (list) => list.map((id) => planets[id].name).join('、');

/** @param {string} id @param {string} name @param {(chart: NatalChart) => import('../../core/rarity.js').Finding | null} find @returns {Detector} */
const flag = (id, name, find) => ({ id, name, mode: 'flag', find });

/** @type {Detector[]} */
export const detectors = [
  flag('grand-trine', '大三角', (chart) => {
    const [first] = aspectPatterns(chart).grandTrines;
    return first ? { title: names(first), target: 'grand-trine:0' } : null;
  }),
  flag('t-square', 'T 三角', (chart) => {
    const [first] = aspectPatterns(chart).tSquares;
    return first ? { title: `頂點${planets[first.apex].name} · 對分 ${names(first.base)}`, target: 't-square:0' } : null;
  }),
  flag('grand-cross', '大十字', (chart) => {
    const [first] = aspectPatterns(chart).grandCrosses;
    return first ? { title: names(first), target: 'grand-cross:0' } : null;
  }),
  { id: 'stellium', name: '星群', mode: 'at-least', find(chart) {
    const [first] = aspectPatterns(chart).stelliums;
    return first ? { title: `${signs[first.sign].name} ${first.members.length} 顆星體`, value: first.members.length, target: 'stellium:0' } : null;
  } },
  flag('element-missing', '元素缺席', (chart) => {
    const missing = chart.elements.filter(({ count }) => !count).map(({ name }) => `${name}象`);
    return missing.length ? { title: `十星沒有落在${missing.join('、')}星座`, target: 'matrix' } : null;
  }),
  flag('mode-missing', '模式缺席', (chart) => {
    const missing = chart.modes.filter(({ count }) => !count).map(({ name }) => name);
    return missing.length ? { title: `十星沒有落在${missing.join('、')}星座`, target: 'matrix' } : null;
  }),
  { id: 'retrograde', name: '逆行星體', mode: 'at-least', find(chart) {
    const list = chart.bodies.filter(({ speed }) => speed < 0).map(({ id }) => id);
    return list.length >= 3 ? { title: `${list.length} 顆逆行：${names(list)}`, value: list.length, target: `body:${list[0]}` } : null;
  } },
  flag('rising-sun', '上升與太陽同座', (chart) => chart.angles && Math.floor(chart.angles.ascendant / 30) === chart.bodies[0].sign
    ? { title: `上升與太陽都在${signs[chart.bodies[0].sign].name}`, target: 'body:Sun' } : null),
];

/** 抽樣：與頁面相同，只取確切生時、單一 UTC 的熱帶黃道普拉西德盤。
 * @param {import('../../core/contracts.js').Profile} profile */
export function sampleChart(profile) {
  const result = calculateNatal(profile.birth, 'placidus');
  return result.kind === 'instant' && result.charts.length === 1 && result.charts[0].angles ? result.charts[0] : null;
}
