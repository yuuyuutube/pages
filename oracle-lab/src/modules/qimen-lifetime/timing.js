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
// Mingyu 82cedc7 src/systems/qimen/data/lifetime-stages.json：外圈洛書八宮，順行與逆行各自從坎一起排。
const clockwise = [1, 8, 3, 4, 9, 2, 7, 6];
const counterclockwise = [1, 6, 7, 2, 9, 4, 3, 8];
/** 四柱四限的年齡段與取宮，依 Mingyu pillarLimits；年齡兩端皆含。 */
const pillarLimits = [
  { title: '初限 · 早年階段', label: '年', start: 0, end: 16, extra: 'branch' },
  { title: '中前限 · 青年階段', label: '月', start: 17, end: 32, extra: 'branch' },
  { title: '中後限 · 中年階段', label: '日', start: 33, end: 48, extra: '' },
  { title: '末限 · 晚年階段', label: '時', start: 49, end: 80, extra: 'door' },
];

/** 各模型的取法與限制說明，供面板顯示。 */
export const stageModels = {
  pillars: { label: '四柱四限', rule: '0–16、17–32、33–48、49–80 歲分屬年、月、日、時柱。各限取該柱天干在天盤及地盤的落宮（甲干查所遁六儀）；年、月柱另取地支宮，時柱另取值使門所在宮。',
    limitation: '只反映不同年齡段的主干傾向，不代表某一年必然發生的事。' },
  palaces: { label: '九宮巡行', rule: '從年支所在宮起，沿外圈八宮每段走一宮，共九段。年干陽且男命、或年干陰且女命順行（坎1→艮8→震3→巽4→離9→坤2→兌7→乾6）；其餘逆行。',
    limitation: '外圈只有八宮循環，第九段會回到起步宮；中五宮不入巡行。' },
  alternating: { label: '符使交替', rule: '每十年一段，共八段。單數段取本命盤值符星所在宮，雙數段取值使門所在宮；值符與值使不隨段移動。',
    limitation: '只是本命值符宮與值使宮的交替分段，不等於《奇門遁甲統宗》的六爻運限，也不做卦爻推演。' },
};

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

/** 依 Mingyu 82cedc7 buildLifetimeStages 的三種分限規則；ageEnd 含當歲，end 是下一段起點（不含）。
 * 虛歲依 Mingyu nominalAge 口徑，一律在周歲上加 1。
 * @param {Candidate} chart @param {string} date @param {StageModel} model @param {'male'|'female'|null} param @param {Anchor} anchor @param {number} span @param {boolean} nominal */
export function lifetimeStages(chart, date, model, param, anchor, span, nominal) {
  const { plate, pillars } = chart;
  const definitions = [];
  if (model === 'pillars') {
    for (const [index, { title, label, start, end, extra }] of pillarLimits.entries()) {
      const ganzhi = pillars[index];
      const stamp = locatePillar(plate, ganzhi);
      const more = extra === 'branch' ? stamp.branch : extra === 'door' ? plate.leadingDoor.palace : stamp.sky;
      const markers = [`${label}干${ganzhi[0]}${ganzhi[0] === '甲' ? `（遁${stamp.stem}）` : ''}`,
        extra === 'branch' ? `${label}支${ganzhi[1]}` : extra === 'door' ? `值使${plate.leadingDoor.name}` : ''].filter(Boolean);
      definitions.push({ name: title, from: start, to: end + 1, palaces: [...new Set([stamp.sky, stamp.earth, more])],
        basis: `${ganzhi} · ${markers.join('、')}` });
    }
  } else if (model === 'palaces') {
    if (param !== 'male' && param !== 'female') throw new Error('九宮巡行須指定男命或女命以定順逆。');
    if (!Number.isInteger(span) || span < 1 || span > 100) throw new Error('九宮巡行每段年數須為 1 到 100 的整數。');
    const yang = '甲丙戊庚壬'.includes(pillars[0][0]);
    const forward = param === 'female' ? !yang : yang;
    const ring = forward ? clockwise : counterclockwise;
    const first = ring.indexOf(branchPalace(pillars[0][1]));
    for (let i = 0; i < 9; i++) {
      const palace = ring[(first + i) % ring.length];
      definitions.push({ name: `行限第 ${i + 1} 步 · ${palaceName(palace)}`, from: i * span, to: (i + 1) * span, palaces: [palace],
        basis: `${pillars[0][1]}年支宮起步 · 年干${yang ? '陽' : '陰'}${param === 'male' ? '男' : '女'}${forward ? '順行' : '逆行'} · 行限臨${palaceName(palace)}` });
    }
  } else {
    for (let i = 0; i < 8; i++) {
      const isStar = i % 2 === 0;
      const palace = isStar ? plate.leadingStar.palace : plate.leadingDoor.palace;
      definitions.push({ name: `符使交替第 ${i + 1} 段 · ${palaceName(palace)}`, from: i * 10, to: (i + 1) * 10, palaces: [palace],
        basis: isStar ? `值符星${plate.leadingStar.name}所在宮` : `值使門${plate.leadingDoor.name}所在宮` });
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
