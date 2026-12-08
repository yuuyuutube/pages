import { calculateSevenLuminaries } from '../../seven-luminaries/engine.js';
import { references as sevenSources } from '../../seven-luminaries/knowledge.js';
import { calculateNineStarKi, sources as nineSources } from '../../nine-star-ki/engine.js';
import { calculateDirections } from '../../directions/engine.js';
import { calculateHeLuo } from '../../he-luo/engine.js';
import { calculateQimen } from '../../qimen-lifetime/engine.js';

/** @typedef {import('../../../core/contracts.js').BirthInput} BirthInput */
/** @typedef {import('../../../core/contracts.js').Ruleset} Ruleset */
/** @typedef {{ ruleset: Ruleset; candidates: string[][]; precisionNote?: string }} Structures */
/** @type {{ id: string; name: string; fields: string[]; read: (birth: BirthInput) => Structures }[]} */
export const structureSystems = [
  {
    id: 'seven-luminaries', name: '七政四餘', fields: ['月亮宿位', '上升命宮／命度'],
    read(birth) {
      const result = calculateSevenLuminaries(birth);
      const ruleset = { ...result.ruleset, sources: sevenSources.map(({ url }) => url) };
      if (result.kind === 'moon-candidates') {
        return { ruleset, candidates: result.moonCandidates.map((mansion) => [mansion, '']),
          precisionNote: '約略或未知時間僅列出生當日月亮可能經過的宿位。' };
      }
      return { ruleset, candidates: result.charts.map(({ positions, ascendant }) => [
        positions.find(({ id }) => id === 'Moon')?.mansion ?? '',
        ascendant ? `${ascendant.branch}宮・${ascendant.mansion}宿 ${ascendant.mansionDegree.toFixed(2)}°` : '',
      ]), precisionNote: birth.place.longitude === null || birth.place.latitude === null ? '上升命宮及命度需要經緯度。' : undefined };
    },
  },
  {
    id: 'nine-star-ki', name: '九星氣學', fields: ['年命星', '月命星'],
    read(birth) {
      const { ruleset, data } = calculateNineStarKi(birth);
      return { ruleset: { ...ruleset, sources: nineSources.map(({ url }) => url) },
        candidates: data.candidates.map(({ annual, monthly }) => [String(annual), String(monthly)]) };
    },
  },
  {
    id: 'directions', name: '八宅命卦', fields: ['命卦', '本命伏位'],
    read(birth) {
      const { ruleset, data } = calculateDirections(birth);
      return { ruleset, candidates: data.charts.map(({ home }) => [`${home.number} ${home.trigram}`, home.label]),
        precisionNote: birth.traditionalParameter ? undefined : '缺傳統排盤參數，兩種排法均納入候選。' };
    },
  },
  {
    id: 'he-luo', name: '河洛理數', fields: ['先天卦', '後天卦', '先天元堂'],
    read(birth) {
      const { ruleset, data } = calculateHeLuo(birth);
      return { ruleset, candidates: data.candidates.map(({ earlier, later }) => [
        earlier.fullName, later.fullName, `第 ${earlier.origin + 1} 爻`]),
      precisionNote: birth.traditionalParameter ? undefined : '缺傳統排盤參數，兩種排法均納入候選。' };
    },
  },
  {
    id: 'qimen-lifetime', name: '奇門終身局', fields: ['本命局', '值符星', '值使門'],
    read(birth) {
      const { ruleset, data } = calculateQimen(birth);
      return { ruleset, candidates: data.candidates.map(({ plate }) => [
        `${plate.dun}${plate.ju}局`,
        `${plate.leadingStar.name}・${plate.leadingStar.palace}宮`,
        `${plate.leadingDoor.name}・${plate.leadingDoor.palace}宮`,
      ]) };
    },
  },
];

/** @param {typeof structureSystems[number]} system @param {BirthInput} birth */
export function readStructures(system, birth) {
  if (!birth.place.timeZone) return { result: null, issue: '需補出生地時區。' };
  try {
    const result = system.read(birth);
    const candidates = [...new Map(result.candidates.map((row) => [JSON.stringify(row), row])).values()];
    return { result: { ...result, candidates }, issue: '' };
  } catch {
    return { result: null, issue: '目前無法排盤，請到本命頁核對生辰資料及引擎提示。' };
  }
}
