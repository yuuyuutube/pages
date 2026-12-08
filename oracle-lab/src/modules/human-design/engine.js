import { angularDifference, bodyIds, circle, eclipticPosition, ephemeris, previousSolarLongitude, trueAscendingNode } from '../../core/astronomy.js';
import { convertDate, resolveCivilDate, sampleCivilWindow } from '../../core/chinese-calendar.js';
import { authorities, bodyNames, centerIds, channels, gateOrder, types } from './data.js';
import { incarnationCrossNames } from './incarnation-cross-names.js';

/** @typedef {import('../../core/contracts.js').BirthInput} BirthInput */
/** @typedef {import('./data.js').CenterId} CenterId */
/** @typedef {keyof typeof bodyNames} BodyId */
/** @typedef {ReturnType<typeof activation>} Activation */
/** @typedef {ReturnType<typeof chartAt>} Chart */
/** @typedef {ReturnType<typeof calculateHumanDesign>} HumanDesignResult */
/** @typedef {{ start: string, end: string }} TimeWindow */

const zodiacStart = 302;
const gateWidth = 360 / 64;
const lineWidth = gateWidth / 6;
const boundaryTolerance = .03;
const motors = /** @type {const} */ (['sacral', 'heart', 'solar', 'root']);
const activationOrder = /** @type {BodyId[]} */ (Object.keys(bodyNames));
export const humanDesignRules = {
  id: 'tropical-true-node-302', version: '1.3.0', zodiac: '熱帶黃道',
  mandala: '水瓶座 2°（黃經 302°）起第 41 閘門第 1 爻',
  lunarNodes: '地心真月交點',
  design: '回推到太陽黃經比出生時少 88°的時刻',
  sources: [
    'https://jovianarchive.com/pages/human-design-dictionary',
    'https://jovianarchive.com/pages/incarnation-crosses-in-human-design',
    'https://jovianarchive.com/blogs/human-design-basics/the-4-human-design-types',
    'https://www.astro.com/swisseph/swisseph.htm',
    'https://github.com/adamblvck/free-human-design/tree/e150b720472db9222b59ca5dc1f34020be67218e',
    'https://github.com/Brhiza/mingyu/blob/82cedc74fb0b47ec64e3cfb96845bd9fd52315a9/src/systems/human-design/constants.ts',
    'https://github.com/Brhiza/mingyu/blob/82cedc74fb0b47ec64e3cfb96845bd9fd52315a9/src/systems/human-design/data/constants.json',
  ],
};

/** @param {number} longitude */
export function gateAt(longitude) {
  const position = circle(longitude - zodiacStart);
  const index = Math.floor(position / gateWidth);
  const withinGate = position - index * gateWidth;
  const line = Math.floor(withinGate / lineWidth) + 1;
  const withinLine = withinGate % lineWidth;
  return { gate: gateOrder[index], line, nearBoundary: Math.min(withinLine, lineWidth - withinLine) < boundaryTolerance };
}

/** @param {BodyId} id @param {number} longitude */
function activation(id, longitude) {
  return { id, longitude, ...gateAt(longitude) };
}

/** @param {number} instant @param {number} sun */
function activationsAt(instant, sun) {
  const north = trueAscendingNode(instant);
  const longitudes = new Map(bodyIds.map((id) => [id, id === 'Sun' ? sun : eclipticPosition(id, instant).longitude]));
  return activationOrder.map((id) => {
    if (id === 'Earth') return activation(id, circle(sun + 180));
    if (id === 'NorthNode') return activation(id, north);
    if (id === 'SouthNode') return activation(id, circle(north + 180));
    const longitude = longitudes.get(id);
    if (longitude === undefined) throw new Error('有星體位置暫時無法計算。');
    return activation(id, longitude);
  });
}

/** @param {number} instant */
export function transitAt(instant) {
  return activationsAt(instant, eclipticPosition('Sun', instant).longitude);
}

/** @param {Set<number>} active */
export function defineGraph(active) {
  const definedChannels = channels.filter(({ gates }) => gates.every((gate) => active.has(gate)));
  /** @type {Map<CenterId, Set<CenterId>>} */
  const connected = new Map(centerIds.map((id) => [id, new Set()]));
  for (const { centers: [one, two] } of definedChannels) {
    connected.get(one)?.add(two);
    connected.get(two)?.add(one);
  }
  const definedCenters = centerIds.filter((id) => connected.get(id)?.size);
  /** @type {Set<CenterId>} */
  const visited = new Set();
  /** @type {CenterId[][]} */
  const groups = [];
  for (const center of definedCenters) {
    if (visited.has(center)) continue;
    const component = [center];
    visited.add(center);
    for (const current of component) {
      for (const next of connected.get(current) ?? []) {
        if (visited.has(next)) continue;
        visited.add(next);
        component.push(next);
      }
    }
    groups.push(component);
  }
  const throat = groups.find((group) => group.includes('throat'));
  const motorToThroat = motors.some((motor) => throat?.includes(motor));
  const has = (/** @type {CenterId} */ center) => definedCenters.includes(center);

  /** @type {keyof typeof types} */
  const type = !definedCenters.length ? 'reflector'
    : has('sacral') ? motorToThroat ? 'manifestingGenerator' : 'generator' : motorToThroat ? 'manifestor' : 'projector';
  /** @type {keyof typeof authorities} */
  const authority = !definedCenters.length ? 'lunar'
    : has('solar') ? 'emotional'
      : has('sacral') ? 'sacral'
        : has('spleen') ? 'splenic'
          : has('heart') ? 'ego'
            : throat?.includes('identity') ? 'self' : 'environmental';

  return { type, authority, groups, definedCenters, definedChannels };
}

/** @param {number} instant */
export function chartAt(instant) {
  const birthSun = eclipticPosition('Sun', instant).longitude;
  const designEpoch = previousSolarLongitude(birthSun - 88, instant);
  const designSun = eclipticPosition('Sun', designEpoch).longitude;
  const personality = activationsAt(instant, birthSun);
  const design = activationsAt(designEpoch, designSun);
  const graph = defineGraph(new Set([...personality, ...design].map(({ gate }) => gate)));
  const profile = /** @type {[number, number]} */ ([personality[0].line, design[0].line]);
  // The seven ascending profiles are Right Angle. Of the remaining profiles, 4/1 is Juxtaposition.
  const angle = profile[0] < profile[1] ? 'rightAngle' : profile[0] === 4 ? 'juxtaposition' : 'leftAngle';
  const gates = {
    personalitySun: personality[0].gate, personalityEarth: personality[1].gate,
    designSun: design[0].gate, designEarth: design[1].gate,
  };
  const gateCode = `${gates.personalitySun}/${gates.personalityEarth} | ${gates.designSun}/${gates.designEarth}`;
  const incarnationCross = { angle, ...incarnationCrossNames[gates.personalitySun][angle], gates, gateCode };
  const { signature, notSelfTheme } = types[graph.type];
  return { personality, design, ...graph, profile, notSelfTheme, signature, incarnationCross,
    designEpoch, designArc: angularDifference(birthSun, designSun) };
}

/** @param {Chart} chart */
const signature = ({ personality, design }) => [...personality, ...design].map(({ gate, line }) => `${gate}.${line}`).join(',');

/** 約略時間的預設取樣範圍：填寫時刻前後 30 分鐘（同一天內）。生辰篇與緣分篇共用。
 * @param {BirthInput['time']} time @returns {TimeWindow | null} */
export function approximateWindow(time) {
  if (time.precision !== 'approximate' || !time.value) return null;
  const shift = (/** @type {number} */ minutes) => {
    const value = Math.min(23 * 60 + 59, Math.max(0, Number(time.value.slice(0, 2)) * 60 + Number(time.value.slice(3)) + minutes));
    return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
  };
  return { start: shift(-30), end: shift(30) };
}

/** 精確時間直接排；約略時間未指定範圍時取前後 30 分鐘；時間未知未指定範圍時取整天。
 * @param {BirthInput} input @param {TimeWindow | null} [window] */
export function calculateHumanDesign(input, window = null) {
  const { solar } = convertDate(input.date);
  if (!input.place.timeZone) throw new Error('請先在生辰卡填寫出生地時區，以便換算出生時刻。');
  const civil = resolveCivilDate(solar, input.place.timeZone);
  const birthClock = input.time.precision === 'exact' ? input.time.value : null;
  const range = birthClock === null ? window ?? approximateWindow(input.time) ?? { start: '00:00', end: '23:59' } : null;
  const samples = range ? sampleCivilWindow(civil, range, 30)
    : [...new Set([...civil.at(birthClock ?? ''), ...civil.at(birthClock ?? '', 59)])].sort((a, b) => a - b);
  if (!samples.length) throw new Error('這個民用時分因出生地的時鐘跳時而不存在。請核對生辰卡。');

  /** @type {Map<string, {chart: Chart, example: number, sampleCount: number}>} */
  const unique = new Map();
  for (const instant of samples) {
    const chart = chartAt(instant);
    const key = signature(chart);
    const existing = unique.get(key);
    if (existing) existing.sampleCount += 1;
    else unique.set(key, { chart, example: instant, sampleCount: 1 });
  }
  const candidates = [...unique.values()];
  const warnings = [];
  if (range) warnings.push('出生時間未確定。以出生地民用時段每隔至多 30 分鐘取樣，列出實際算到的圖。兩次取樣之間可能另有變化。');
  else if (birthClock !== null && (civil.at(birthClock).length > 1 || civil.at(birthClock, 59).length > 1)) warnings.push('出生地時鐘回撥，已納入這一分鐘的兩組 UTC 時點。');
  else if (candidates.length > 1) warnings.push('出生分鐘內的部分閘線可能改變，已列出分鐘兩端的結果。');
  return {
    schemaVersion: 1, engine: { id: 'oracle-lab.human-design', version: '1.3.0' },
    ephemeris, ruleset: humanDesignRules, solar, range, candidates, sampleCount: samples.length, warnings,
    completeness: range || candidates.length > 1 ? /** @type {const} */ ('candidates') : /** @type {const} */ ('complete'),
  };
}
