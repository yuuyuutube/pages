import { directions, mountains } from '../../core/directions.js';
import { calculateDirections, parameterLabels, sectorsFor } from './engine.js';

/** @typedef {import('../../core/directions.js').DirectionId} DirectionId */
/** @typedef {import('../../core/directions.js').Mountain} Mountain */
/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {ReturnType<typeof houseChart>} HouseChart */

export const dragonLabels = /** @type {const} */ (['地元', '天元', '人元']);

export const houseRuleset = {
  id: 'bazhai-sitting-house', version: '1.0.0',
  house: '以住宅坐山所在的八卦為宅卦，宅卦方位為伏位，其他七方按三爻異同定游年，與命卦同一套大游年規則。',
  groups: '坎、離、震、巽宅為東四宅，乾、坤、艮、兌宅為西四宅。',
  sources: [
    'https://github.com/Brhiza/mingyu/blob/82cedc74fb0b47ec64e3cfb96845bd9fd52315a9/src/systems/bazhai/foundation.ts',
    'https://github.com/Brhiza/mingyu/blob/82cedc74fb0b47ec64e3cfb96845bd9fd52315a9/src/systems/compass.ts',
    'https://www.shidianguji.com/zh/book/SDZJ0165/chapter/1k4pzw29bg2lh',
  ],
};

/** @param {DirectionId} id */
function direction(id) {
  const found = directions.find((candidate) => candidate.id === id);
  if (!found) throw new Error('請選擇八方之一作為坐山。');
  return found;
}

/** @param {string} name */
export function mountainNamed(name) {
  const found = mountains.find((mountain) => mountain.name === name);
  if (!found) throw new Error('請選擇二十四山之一。');
  return found;
}

/** @param {Mountain} mountain */
export const oppositeMountain = (mountain) => mountains[(mountain.index + 12) % 24];

/** @param {DirectionId} palace */
export const palaceMountains = (palace) => mountains.filter((mountain) => mountain.palace === palace);

/**
 * 坐山度數換成二十四山。偏離山中線超過 4.5° 時，部分玄空流派改用替卦；達 6° 以上接近分界。
 * @param {number} value Sitting bearing in degrees, clockwise from north.
 */
export function mountainAt(value) {
  if (!Number.isFinite(value) || value < 0 || value >= 360) throw new Error('坐山度數請填 0 以上、未滿 360 的數字。');
  const index = Math.floor(((value - 337.5 + 360) % 360) / 15);
  const mountain = mountains[index];
  const offset = ((value - mountain.degrees + 540) % 360) - 180;
  const distance = Math.abs(offset);
  const neighbor = mountains[(index + (offset > 0 ? 1 : 23)) % 24];
  return { mountain, offset, neighbor, crossesPalace: neighbor.palace !== mountain.palace,
    level: /** @type {'center' | 'outer' | 'edge'} */ (distance >= 6 ? 'edge' : distance > 4.5 ? 'outer' : 'center') };
}

/** @param {DirectionId} sitting @param {string | null} [mountainName] */
export function houseChart(sitting, mountainName = null) {
  const home = direction(sitting);
  const mountain = mountainName ? mountainNamed(mountainName) : null;
  if (mountain && mountain.palace !== home.id) throw new Error('所選的山不在這個坐方。');
  const facing = direction(directions[(directions.indexOf(home) + 4) % 8].id);
  return {
    home, facing, group: home.group === '東四命' ? '東四宅' : '西四宅',
    mountain: mountain?.name ?? null, facingMountain: mountain ? oppositeMountain(mountain).name : null,
    sectors: sectorsFor(home),
  };
}

/** @param {HouseChart} house */
export const houseTitle = ({ home, facing, mountain, facingMountain }) =>
  mountain ? `${mountain}山${facingMountain}向 · ${home.trigram}宅` : `坐${home.label}向${facing.label} · ${home.trigram}宅`;

/**
 * 把多張生辰卡的命卦游年與宅卦游年並列。候選盤（立春或傳統參數未定）逐一保留。
 * @param {HouseChart} house @param {readonly Profile[]} people
 */
export function overlayHouse(house, people) {
  const persons = people.map((person) => {
    try {
      const charts = calculateDirections(person.birth).data.charts;
      return { id: person.id, nickname: person.nickname, error: null,
        candidates: charts.map(({ year, parameter, home, sectors }) => ({
          label: `${year} · ${parameterLabels[parameter]}`, home, group: home.group,
          sameGroup: (home.group === '東四命') === (house.group === '東四宅'), sectors,
        })) };
    } catch (issue) {
      return { id: person.id, nickname: person.nickname, candidates: [],
        error: issue instanceof Error ? issue.message : '這張生辰卡暫時排不出來。' };
    }
  });
  const rows = house.sectors.map((sector, index) => ({
    id: sector.id, label: sector.label, trigram: sector.trigram, house: sector.relation,
    persons: persons.map(({ candidates }) => candidates.map(({ label, sectors }) => ({ label, relation: sectors[index].relation }))),
  }));
  return { persons, rows };
}
