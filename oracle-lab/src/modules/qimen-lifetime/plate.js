import { directions } from '../../core/directions.js';
import { branches, sexagenaryName } from '../bazi/knowledge.js';

/** @typedef {'陽遁' | '陰遁'} Dun */

const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const earthOrder = '戊己庚辛壬癸丁丙乙';
/** @type {number[]} */
const ring = directions.map(({ number }) => number);
const jiazi = Array.from({ length: 60 }, (_, index) => sexagenaryName(index));
const starAt = ['', '天蓬', '天芮', '天沖', '天輔', '天禽', '天心', '天柱', '天任', '天英'];
const doorAt = ['', '休門', '死門', '傷門', '杜門', '', '開門', '驚門', '生門', '景門'];
const gods = ['值符', '螣蛇', '太陰', '六合', '白虎', '玄武', '九地', '九天'];
const flyingGods = [...gods.slice(0, 5), '太常', ...gods.slice(5)];
const flyingDoors = doorAt.map((door, index) => index === 5 ? '中門' : door);

/** @typedef {'rotate' | 'fly'} BoardMethod */
const branchPalaces = [1, 8, 8, 3, 4, 4, 9, 2, 2, 7, 6, 6];
const palaces = [{ number: 5, label: '中央', trigram: '中', element: '土' }, ...directions];

/** @param {number} value @param {number} cycle */
const mod = (value, cycle) => ((value % cycle) + cycle) % cycle;

/** @param {number} number */
const host = (number) => number === 5 ? 2 : number;

/** @param {number} number */
export const palaceName = (number) => `${palaces.find((item) => item.number === number)?.trigram ?? '中'}${number}宮`;

/** @param {string} branch */
export const branchPalace = (branch) => branchPalaces[branches.indexOf(branch)];

/** @param {string} ganzhi */
export function ganzhiIndex(ganzhi) {
  const index = jiazi.indexOf(ganzhi);
  if (index < 0) throw new Error('盤面需要有效的干支。');
  return index;
}

/** @param {string} ganzhi */
function decade(ganzhi) {
  const index = ganzhiIndex(ganzhi);
  const position = index % 10;
  const head = jiazi[index - position];
  return { position, head, instrument: earthOrder[Math.floor(index / 10)] };
}

/** @param {number} offset */
function alignment(offset) {
  return offset === 0 ? '伏吟' : offset === 4 ? '反吟' : null;
}

/** @param {string} ganzhi */
export function temporalMarks(ganzhi) {
  const start = branches.indexOf(decade(ganzhi).head[1]);
  const voidBranches = [branches[(start + 10) % 12], branches[(start + 11) % 12]];
  const branch = ['寅', '亥', '申', '巳'][branches.indexOf(ganzhi[1]) % 4];
  return { voidBranches, horse: { branch, palace: branchPalace(branch) } };
}

/** @param {Dun} dun @param {number} ju @param {string} hour @param {BoardMethod} [method] */
export function arrangePlate(dun, ju, hour, method = 'rotate') {
  const sign = dun === '陽遁' ? 1 : -1;
  const earth = Object.fromEntries([...earthOrder].map((stem, index) => [mod(ju - 1 + sign * index, 9) + 1, stem]));
  const { head, instrument, position } = decade(hour);
  /** @param {string} stem */
  const earthPalace = (stem) => numbers.find((number) => earth[number] === stem) ?? 5;
  const headRaw = earthPalace(instrument);
  const flying = method === 'fly';
  const starFrom = flying ? headRaw : host(headRaw);
  const hourRaw = earthPalace(hour[0] === '甲' ? instrument : hour[0]);
  const starTo = flying ? hourRaw : host(hourRaw);
  const doorRaw = mod(headRaw - 1 + sign * position, 9) + 1;
  const doorTo = flying ? doorRaw : host(doorRaw);
  const starOffset = mod(ring.indexOf(starTo) - ring.indexOf(starFrom), 8);
  const doorOffset = mod(ring.indexOf(doorTo) - ring.indexOf(starFrom), 8);
  const godStart = ring.indexOf(starTo);
  const { voidBranches, horse } = temporalMarks(hour);

  const cells = numbers.map((number) => {
    const palace = palaces.find((item) => item.number === number) ?? palaces[0];
    const outer = ring.indexOf(number);
    const starHome = flying ? mod(number - starTo + starFrom - 1, 9) + 1
      : outer === -1 ? null : ring[mod(outer - starOffset, 8)];
    const doorHome = flying ? mod(number - doorTo + headRaw - 1, 9) + 1
      : outer === -1 ? null : ring[mod(outer - doorOffset, 8)];
    const hosted = !flying && starHome === 2;
    return {
      number, trigram: palace.trigram, direction: palace.label, element: palace.element,
      earth: earth[number], earthGuest: !flying && number === 2 ? earth[5] : null,
      sky: starHome === null ? null : earth[starHome],
      star: starHome === null ? null : starAt[starHome], starHome,
      skyGuest: hosted ? earth[5] : null, hosted,
      door: doorHome === null ? null : (flying ? flyingDoors : doorAt)[doorHome], doorHome,
      god: flying ? flyingGods[mod(sign * (number - starTo), 9)] : outer === -1 ? null : gods[mod(sign * (outer - godStart), 8)],
      voids: voidBranches.filter((branch) => branchPalace(branch) === number),
      horse: horse.palace === number,
    };
  });

  return {
    dun, ju, head, instrument, position, headRaw, hourRaw, doorRaw, cells, horse, voidBranches,
    leadingStar: { name: starAt[starFrom], from: starFrom, palace: starTo },
    leadingDoor: { name: (flying ? flyingDoors : doorAt)[starFrom], from: starFrom, palace: doorTo },
    starAlignment: flying ? (starTo === starFrom ? '伏吟' : null) : alignment(starOffset),
    doorAlignment: flying ? (doorTo === headRaw ? '伏吟' : null) : alignment(doorOffset),
    centerGuest: flying ? 5 : cells.find(({ hosted }) => hosted)?.number ?? 2,
  };
}

/** @typedef {ReturnType<typeof arrangePlate>} Plate */

/** @param {Plate} plate @param {string} ganzhi */
export function locatePillar(plate, ganzhi) {
  const stem = ganzhi[0] === '甲' ? decade(ganzhi).instrument : ganzhi[0];
  return { ganzhi, stem,
    sky: plate.cells.find((cell) => cell.sky === stem || cell.skyGuest === stem)?.number ?? 5,
    earth: plate.cells.find((cell) => cell.earth === stem)?.number ?? 5,
    branch: branchPalace(ganzhi[1]),
  };
}
