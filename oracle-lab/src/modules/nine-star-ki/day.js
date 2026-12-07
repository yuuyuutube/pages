import { civilSolar } from '../../core/chinese-calendar.js';

const dayMs = 86400000;
const japanOffset = 9 * 3600000;
const epoch = Date.UTC(2000, 0, 1) / dayMs;
const branches = '子丑寅卯辰巳午未申酉戌亥';
const cached = new Map();

/** @param {number} value @param {number} cycle */
const wrap = (value, cycle) => ((value % cycle) + cycle) % cycle;

/** @param {number} day */
const sexagenary = (day) => wrap(day - epoch + 54, 60);

/** @param {number} year */
function solsticeAnchors(year) {
  const saved = cached.get(year);
  if (saved) return saved;
  const terms = civilSolar(`${year}-07-01`).getLunar().getJieQiTable();
  const anchors = ['夏至', 'DONG_ZHI'].map((key, index) => {
    const instant = Date.parse(terms[key].toYmdHms().replace(' ', 'T') + '+08:00');
    const solstice = Math.floor((instant + japanOffset) / dayMs);
    const offset = sexagenary(solstice);
    return { day: solstice - offset + (offset >= 30 ? 60 : 0), ascending: index === 1 };
  });
  cached.set(year, anchors);
  return anchors;
}

/** @param {string} date A local Gregorian civil date in YYYY-MM-DD form. */
export function dayCycle(date) {
  const year = Number(date.slice(0, 4));
  const day = Date.parse(date) / dayMs;
  const anchors = [year - 2, year - 1, year, year + 1].flatMap(solsticeAnchors);
  let cycle = { start: anchors[0].day, ascending: false, center: 9 };
  let leap = false;
  for (let index = 1; index < anchors.length; index++) {
    const { day: anchor, ascending } = anchors[index];
    const intercalation = anchor - anchors[index - 1].day === 240;
    if (intercalation && day >= anchor - 60 && day < anchor) leap = true;
    const start = anchor - (intercalation ? 30 : 0);
    if (start > day) break;
    cycle = { start, ascending, center: ascending ? (intercalation ? 7 : 1) : (intercalation ? 3 : 9) };
  }
  return { star: wrap(cycle.center - 1 + (day - cycle.start) * (cycle.ascending ? 1 : -1), 9) + 1,
    branch: branches[sexagenary(day) % 12], ascending: cycle.ascending, leap };
}
