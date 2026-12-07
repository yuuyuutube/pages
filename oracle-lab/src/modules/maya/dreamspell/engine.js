import { convertDate } from '../../../core/chinese-calendar.js';
import { isGregorianDate } from '../../../core/profiles-model.js';
import { dateStamp } from '../engine.js';
import { moonAnimals, seals, tones } from './knowledge.js';

/** @typedef {import('../../../core/contracts.js').BirthInput} BirthInput */
/** @typedef {import('../engine.js').Gregorian} DateParts */

const monthOffsets = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
const colors = /** @type {const} */ (['red', 'white', 'blue', 'yellow']);

/** @param {string} date */
function civil(date) {
  if (!isGregorianDate(date)) throw new Error('請選擇西元 1 到 9999 年的有效公曆日期。');
  const [year, month, day] = date.split('-').map(Number);
  return { year, month, day };
}

/** @param {DateParts} date */
const leapDay = ({ month, day }) => month === 2 && day === 29;

/** @param {DateParts} date */
const serial = ({ year, month, day }) => year * 365 + monthOffsets[month - 1] + (month === 2 ? Math.min(28, day) : day);
const anchor = serial({ year: 1987, month: 7, day: 26 });

/** @param {number} value @param {number} cycle */
const mod = (value, cycle) => ((value % cycle) + cycle) % cycle;

/** @param {number} kin */
export function decodeKin(kin) {
  const index = mod(kin - 1, 260);
  const tone = index % tones.length;
  const seal = index % seals.length;
  return { kin: index + 1, seal: seal + 1, tone: tone + 1, color: colors[seal % colors.length],
    label: tones[tone].name + seals[seal].name };
}

/** @typedef {ReturnType<typeof decodeKin>} Kin */

/** @param {DateParts} date */
const kinOn = (date) => decodeKin(34 + serial(date) - anchor);

/** @param {Kin} node */
export const kinLabel = ({ kin, label }) => 'Kin ' + kin + ' · ' + label;

/** @param {Kin} node */
export function oracleFor(node) {
  const { tone, seal, kin } = node;
  /** @param {number} index zero-based seal */
  const sameTone = (index) => decodeKin(1 + 40 * (tone - 1) + 221 * mod(index, 20));
  return {
    destiny: node,
    guide: sameTone(seal - 1 + [8, 0, 12, 4, 16][tone % 5]),
    analog: sameTone(18 - seal),
    antipode: sameTone(seal + 9),
    occult: decodeKin(261 - kin),
  };
}

/** @param {Kin} node */
export function wavespell(node) {
  const wave = Math.floor((node.kin - 1) / 13);
  const start = 13 * wave + 1;
  const days = Array.from({ length: 13 }, (_, i) => decodeKin(start + i));
  return { order: wave + 1, day: node.tone, name: seals[days[0].seal - 1].name, days };
}

/** @param {DateParts} date */
function moonAt(date) {
  const { year, month, day } = date;
  const start = { year: month < 7 || (month === 7 && day < 26) ? year - 1 : year, month: 7, day: 26 };
  const elapsed = serial(date) - serial(start);
  const index = Math.floor(elapsed / 28);
  const moonDay = elapsed % 28 + 1;
  const special = leapDay(date) ? '0.0 Hunab Ku 閏日' : elapsed === 364 ? '無時間之日' : '';
  return { yearStart: dateStamp(start), yearBearer: kinOn(start), special,
    moon: special ? null : { number: index + 1, name: tones[index].name + moonAnimals[index] + '之月',
      day: moonDay, week: Math.ceil(moonDay / 7) } };
}

/** @param {string} date */
export function dailyFor(date) {
  const day = civil(date);
  return { date, signature: kinOn(day), calendar: moonAt(day) };
}

/** @param {BirthInput} birth */
export function natalFor({ date, time }) {
  const stamp = date.calendar === 'lunar' ? convertDate(date).solar : date.date;
  const birthday = civil(stamp);
  if (!leapDay(birthday)) {
    return { stamp, birthday, leap: false, candidates: [{ label: '出生當日', anniversary: birthday, signature: kinOn(birthday) }] };
  }

  const alternatives = [
    { label: '正午前 · 取 2 月 28 日', anniversary: { ...birthday, day: 28 } },
    { label: '正午起 · 取 3 月 1 日', anniversary: { ...birthday, month: 3, day: 1 } },
  ];
  let matches = alternatives;
  if (time.precision !== 'unknown') {
    const [hours, minutes] = time.value.split(':').map(Number);
    const minute = hours * 60 + minutes;
    const window = time.precision === 'approximate' ? 30 : 0;
    matches = alternatives.filter((_, i) => i === 0 ? minute - window < 720 : minute + window >= 720);
  }
  return { stamp, birthday, leap: true, candidates: matches.map(({ label, anniversary }) =>
    ({ label, anniversary, signature: kinOn(anniversary) })) };
}

/** @typedef {ReturnType<typeof natalFor>} Natal */
/** @typedef {Natal['candidates'][number]} NatalCandidate */

/** @param {Natal} natal @param {NatalCandidate} candidate @param {string} date */
export function personalYear(natal, candidate, date) {
  if (date < natal.stamp) return null;
  const selected = civil(date);
  const boundary = dateStamp({ ...candidate.anniversary, year: selected.year });
  const age = Math.max(0, selected.year - natal.birthday.year - Number(date < boundary));
  const start = age === 0 ? natal.stamp : dateStamp({ ...candidate.anniversary, year: natal.birthday.year + age });
  const signature = decodeKin(candidate.signature.kin + 105 * age);
  return { age, start, signature, cycleYear: age % 52 + 1, isReturn: age > 0 && age % 52 === 0 };
}

/** @param {Kin} first @param {Kin} second */
export function combine(first, second) {
  return decodeKin(first.kin + second.kin);
}

/** @param {Kin} first @param {Kin} second */
export function pairNotes(first, second) {
  const one = oracleFor(first);
  const two = oracleFor(second);
  return [
    first.kin === second.kin && '同一 Kin，兩人共享同一組圖騰與音調。',
    first.tone === second.tone && '兩人的銀河音調相同，可以對照各自用什麼方式處理相同的主題。',
    one.analog.seal === second.seal && '兩人的圖騰互為支持，可以從資源如何互補來看。',
    one.antipode.seal === second.seal && '兩人的圖騰互為挑戰，可以對照彼此做法的差異。',
    one.occult.kin === second.kin && '兩人的 Kin 相加為 261，互為五方神諭的隱藏推動。',
    one.guide.seal === second.seal && '第二人的圖騰是第一人的指引。',
    two.guide.seal === first.seal && '第一人的圖騰是第二人的指引。',
  ].filter((note) => typeof note === 'string');
}
