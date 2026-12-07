import { civilSolar } from '../../core/chinese-calendar.js';

const termKeys = ['立春', '惊蛰', '清明', '立夏', '芒种', '小暑', '立秋', '白露', '寒露', '立冬', '大雪', 'XIAO_HAN', 'LI_CHUN'];
const terms = ['立春', '驚蟄', '清明', '立夏', '芒種', '小暑', '立秋', '白露', '寒露', '立冬', '大雪', '小寒'];
const branches = '寅卯辰巳午未申酉戌亥子丑';
const dayMs = 86_400_000;

/** @param {number} year */
export function solarMonthDates(year) {
  const table = civilSolar(`${year}-07-01`).getLunar().getJieQiTable();
  return terms.map((term, index) => {
    const start = table[termKeys[index]].toYmd();
    const end = table[termKeys[index + 1]].toYmd();
    const first = Date.parse(start);
    const count = Math.min(30, (Date.parse(end) - first) / dayMs);
    const dates = Array.from({ length: count }, (_, i) => new Date(first + i * dayMs).toISOString().slice(0, 10));
    return { term, branch: branches[index], start, end, dates };
  });
}

/** @param {number} bits @param {number} origin */
export function monthlyHexagrams(bits, origin) {
  let main = bits;
  return Array.from({ length: 6 }, (_, pair) => {
    const line = (origin + pair + 1) % 6;
    main ^= 1 << line;
    const echo = (line + 3) % 6;
    return [{ month: pair * 2 + 1, bits: main, line, basis: '奇月沿前一奇月順變一爻' },
      { month: pair * 2 + 2, bits: main ^ (1 << echo), line: echo, basis: '偶月取前一奇月變爻的應爻' }];
  }).flat();
}

/** @param {number} bits @param {number} origin */
export function dailyHexagrams(bits, origin) {
  const next = (origin + 1) % 6;
  const seed = (next + next % 2) % 6;
  return Array.from({ length: 6 }, (_, block) => {
    let current = bits;
    return Array.from({ length: 5 }, (_, step) => {
      const line = (seed + block + step) % 6;
      current ^= 1 << line;
      return { day: 5 * block + step + 1, line, bits: current, block: block + 1 };
    });
  }).flat();
}

/** @param {number} bits */
export function relatedHexagrams(bits) {
  const inverse = Array.from({ length: 6 }, (_, index) => (bits >> index & 1) << (5 - index)).reduce((a, b) => a | b, 0);
  return [
    { name: '互卦', bits: (bits >> 1 & 7) | ((bits >> 2 & 7) << 3), note: '用二、三、四爻作下卦，三、四、五爻作上卦。' },
    { name: '錯卦', bits: bits ^ 63, note: '六爻的陰陽全部相反。' },
    { name: '綜卦', bits: inverse, note: '六爻的上下次序倒轉。' },
  ];
}
