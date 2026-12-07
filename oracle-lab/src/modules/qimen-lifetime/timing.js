import { civilSolar, library } from '../../core/chinese-calendar.js';
import { isGregorianDate } from '../../core/profiles-model.js';
import { branches } from '../bazi/knowledge.js';
import { annualProjection, termTable, yearForInstant } from './engine.js';
import { branchPalace, locatePillar, palaceName } from './plate.js';

/** @typedef {import('./engine.js').Candidate} Candidate */
/** @typedef {'pillars'|'palaces'|'alternating'} StageModel */
/** @typedef {'birthday'|'lichun'|'lunar'} Anchor */
const dayMs = 86_400_000;
const offset = 28_800_000;
const walk = [1, 8, 3, 4, 9, 2, 7, 6];

/** @param {string} date @param {number} years @param {Anchor} anchor @param {Candidate} chart */
function anniversary(date, years, anchor, chart) {
  if (anchor === 'lichun') {
    const year = chart.year + years;
    const boundary = termTable(`${year}-07-01`).find(({ index, start }) => index === 3
      && new Date(start + offset).getUTCFullYear() === year);
    if (boundary) return new Date(boundary.start + offset).toISOString().slice(0, 10);
  }
  if (anchor === 'lunar') return library.Lunar.fromYmd(civilSolar(date).getLunar().getYear() + years, 1, 1).getSolar().toYmd();
  const [year, month, day] = date.split('-').map(Number);
  const last = new Date(Date.UTC(year + years, month, 0)).getUTCDate();
  return new Date(Date.UTC(year + years, month - 1, Math.min(last, day))).toISOString().slice(0, 10);
}

/** @param {Candidate} chart @param {string} date @param {StageModel} model @param {'male'|'female'|null} param @param {Anchor} anchor @param {number} span @param {boolean} nominal */
export function lifetimeStages(chart, date, model, param, anchor, span, nominal) {
  const { plate, pillars } = chart;
  const definitions = [];
  if (model === 'pillars') {
    const boundaries = [0, 17, 33, 49, 81];
    for (const [index, ganzhi] of pillars.entries()) {
      const stamp = locatePillar(plate, ganzhi);
      const extra = index <= 1 ? stamp.branch : index === 3 ? plate.leadingDoor.palace : stamp.sky;
      definitions.push({ name: ['初限 · 年柱', '中前限 · 月柱', '中後限 · 日柱', '末限 · 時柱'][index],
        from: boundaries[index], to: boundaries[index + 1], palaces: [...new Set([stamp.sky, stamp.earth, extra])],
        basis: `${ganzhi} · 天地盤干${index <= 1 ? '與地支' : index === 3 ? '及值使' : ''}` });
    }
  } else {
    const isWalk = model === 'palaces';
    const forward = '甲丙戊庚壬'.includes(pillars[0][0]) === (param !== 'female');
    const first = walk.indexOf(branchPalace(pillars[0][1]));
    const width = isWalk ? span : 10;
    for (let i = 0; i < (isWalk ? 9 : 8); i++) {
      const isStar = i % 2 === 0;
      const palace = isWalk ? walk[(first + 9 * walk.length + i * (forward ? 1 : -1)) % walk.length]
        : isStar ? plate.leadingStar.palace : plate.leadingDoor.palace;
      definitions.push({ name: `第 ${i + 1} 段 · ${palaceName(palace)}`, from: i * width, to: (i + 1) * width, palaces: [palace],
        basis: isWalk ? `年支宮起步 · ${forward ? '順行' : '逆行'}`
          : isStar ? '值符星 · ' + plate.leadingStar.name : '值使門 · ' + plate.leadingDoor.name });
    }
  }
  return definitions.map(({ from, to, ...stage }) => ({ ...stage, ageStart: from + Number(nominal), ageEnd: to - 1 + Number(nominal),
    start: anniversary(date, from, anchor, chart), end: anniversary(date, to, anchor, chart) }));
}

/** @param {Candidate} chart @param {string} start @param {string} end @param {'same'|'next'} zi */
export function scanNatalDates(chart, start, end, zi) {
  if (!isGregorianDate(start) || !isGregorianDate(end) || start > end) throw new Error('請選擇有效的起訖日期。');
  const firstYear = Number(start.slice(0, 4));
  const lastYear = Number(end.slice(0, 4));
  if (lastYear - firstYear >= 31) throw new Error('請將查詢範圍縮至連續 31 個公曆年內。');
  const first = Date.parse(start + 'T00:00:00+08:00');
  const last = Date.parse(end + 'T00:00:00+08:00') + dayMs;
  const table = [...new Map(Array.from({ length: lastYear - firstYear + 1 }, (_, i) => termTable(`${firstYear + i}-07-01`))
    .flat().map((term) => [term.start, term])).values()];
  const result = [];
  let year = yearForInstant(first);
  let annual = annualProjection(chart, year);
  result.push({ date: start, name: '起點節年', detail: `${annual.ganzhi} · 年支${palaceName(annual.branch)} · 年干天盤${palaceName(annual.sky)}` });
  for (const term of table.filter(({ start }) => start >= first && start < last).sort((a, b) => a.start - b.start)) {
    const time = new Date(term.start + offset).toISOString().replace('T', ' ').slice(0, 19);
    if (term.index === 3) {
      year = yearForInstant(term.start);
      annual = annualProjection(chart, year);
      result.push({ date: time, name: '立春換年', detail: `${annual.ganzhi} · 年支${palaceName(annual.branch)} · 年干天盤${palaceName(annual.sky)}` });
    }
    if (term.index % 2 === 1) {
      const month = branches[((term.index + 1) / 2) % 12];
      if ((branches.indexOf(annual.ganzhi[1]) + 6) % 12 === branches.indexOf(month)) {
        result.push({ date: time, name: '月建沖年支', detail: `${month}月沖${annual.ganzhi[1]} · ${palaceName(branchPalace(month))}` });
      }
    }
  }
  const horse = chart.plate.horse.branch;
  const opposite = branches[(branches.indexOf(horse) + 6) % 12];
  let day = civilSolar(start);
  for (let time = first; time < last; time += dayMs, day = day.next(1)) {
    const branch = day.getLunar().getDayInGanZhiExact2()[1];
    const notes = [chart.plate.voidBranches.includes(branch) ? '日支同時旬空' : '',
      horse === branch ? '日支同時馬' : opposite === branch ? '日支沖時馬' : ''].filter(Boolean);
    if (notes.length) result.push({ date: day.toYmd(), name: notes.join('、'), detail: `${branch} · ${palaceName(branchPalace(branch))}${zi === 'next' ? ' · 日期列取當日白天' : ''}` });
  }
  return result.sort((a, b) => a.date.localeCompare(b.date));
}
