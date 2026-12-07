import { angularDifference, circle, eclipticPosition } from '../../core/astronomy.js';

const day = 86_400_000;
const year = 365.24219 * day;
const chironStart = Date.UTC(1900, 11, 17);
const chironStep = 5 * day;
/** @type {Promise<ReturnType<typeof longitudeReader>> | null} */
let chironSeries = null;

/** @param {string} encoded */
export function longitudeReader(encoded) {
  const bytes = Uint8Array.from(atob(encoded), (code) => code.charCodeAt(0));
  const view = new DataView(bytes.buffer);
  const count = view.byteLength / 4;
  /** @param {number} index */
  const degreeAt = (index) => view.getUint32(Math.min(count - 1, Math.max(0, index)) * 4, true) / 100000;
  return (/** @type {number} */ instant) => {
    const index = (instant - chironStart) / chironStep;
    if (index < 0 || index > count - 1) throw new Error('這個時刻超出凱龍星星曆的有效範圍。');
    const i = Math.floor(index);
    const fraction = index - i;
    const center = degreeAt(i);
    const a = angularDifference(degreeAt(i - 1), center);
    const c = angularDifference(degreeAt(i + 1), center);
    const d = angularDifference(degreeAt(i + 2), center);
    return circle(center + .5 * fraction * (-a + c + fraction * (2 * a + 4 * c - d + fraction * (-a - 3 * c + d))));
  };
}

function loadChiron() {
  if (!chironSeries) {
    chironSeries = import('../../../vendor/horizons/chiron.js').then(({ encodedLongitudes }) => longitudeReader(encodedLongitudes))
      .catch((error) => { chironSeries = null; throw error; });
  }
  return chironSeries;
}

/** @param {number} left @param {number} right @param {(instant: number) => number} difference @param {boolean} minimum */
function extremum(left, right, difference, minimum) {
  const sign = minimum ? 1 : -1;
  while (right - left > 120_000) {
    const step = (right - left) / 3;
    if (sign * difference(left + step) <= sign * difference(right - step)) right -= step;
    else left += step;
  }
  return (left + right) / 2;
}

/** @param {(instant: number) => number} longitudeAt @param {number} target @param {number} start @param {number} end */
export function findPasses(longitudeAt, target, start, end) {
  /** @param {number} instant */
  const diff = (instant) => angularDifference(longitudeAt(instant), target);
  const times = Array.from({ length: Math.floor((end - start) / (2 * day)) + 1 }, (_, i) => start + i * 2 * day);
  if (times.at(-1) !== end) times.push(end);
  const samples = times.map((instant) => ({ instant, delta: diff(instant) }));
  const stations = samples.slice(1, -1).flatMap((sample, index) => {
    const first = samples[index];
    const last = samples[index + 2];
    if ([first, sample, last].some(({ delta }) => Math.abs(delta) > 20)) return [];
    const minimum = sample.delta < first.delta && sample.delta < last.delta;
    const maximum = sample.delta > first.delta && sample.delta > last.delta;
    if (!minimum && !maximum) return [];
    const instant = extremum(first.instant, last.instant, diff, minimum);
    return [{ instant, delta: diff(instant) }];
  });
  const sorted = [...samples, ...stations].sort((a, b) => a.instant - b.instant);
  /** @type {{ instant: number; longitude: number; direction: string }[]} */
  const passes = [];
  for (let index = 1; index < sorted.length; index++) {
    const left = sorted[index - 1];
    const right = sorted[index];
    if (Math.abs(left.delta - right.delta) > 180 || left.delta * right.delta > 0) continue;
    let lower = left.instant;
    let upper = right.instant;
    while (upper - lower > 60_000) {
      const mid = (lower + upper) / 2;
      if (Math.sign(diff(mid)) === Math.sign(left.delta)) lower = mid;
      else upper = mid;
    }
    const instant = left.delta === 0 ? left.instant : right.delta === 0 ? right.instant : (lower + upper) / 2;
    if (passes.some((entry) => Math.abs(entry.instant - instant) < 120_000)) continue;
    const rate = angularDifference(longitudeAt(instant + 120_000), longitudeAt(instant - 120_000));
    passes.push({ instant, longitude: longitudeAt(instant), direction: Math.abs(rate) < 1e-7 ? '留' : rate > 0 ? '順行' : '逆行' });
  }
  return passes;
}

/** @param {number} birth @param {number} solarYear */
export async function lifeCycles(birth, solarYear) {
  const saturn = (/** @type {number} */ time) => eclipticPosition('Saturn', time).longitude;
  const uranus = (/** @type {number} */ time) => eclipticPosition('Uranus', time).longitude;
  const sun = (/** @type {number} */ time) => eclipticPosition('Sun', time).longitude;
  /** @type {((time: number) => number) | null} */
  let chiron = null;
  try {
    chiron = await loadChiron();
  } catch {
    // 凱龍星曆載入失敗時，其餘週期照常計算。
  }
  const cycles = [
    { name: '第一次土星回歸', about: '約 28 到 31 歲，傳統上常用來觀察責任、紀律與長期選擇的成形。',
      from: 27.5, to: 31.5, offset: 0, longitude: saturn },
    { name: '天王星對分', about: '約四十歲前後，傳統上用來觀察何時重新理解自由、變化與原有安排。',
      from: 36, to: 50, offset: 180, longitude: uranus },
    { name: '凱龍回歸', about: '約 48 到 53 歲，傳統上常拿來回顧曾遇到的難題，以及如何把經驗用於照顧自己與他人。',
      from: 47, to: 55, offset: 0, longitude: chiron, missing: '凱龍星曆沒有載入，請重新整理後再試。' },
    { name: '第二次土星回歸', about: '約 58 到 61 歲，可和早期土星回歸對照，觀察哪些責任要保留，哪些可以重新分配。',
      from: 57, to: 62, offset: 0, longitude: saturn },
  ].map(({ name, about, from, to, offset, longitude, missing }) => longitude
    ? { name, about, target: circle(longitude(birth) + offset), estimated: longitude === chiron, missing: '',
      passes: findPasses(longitude, circle(longitude(birth) + offset), birth + from * year, birth + to * year) }
    : { name, about, target: null, estimated: true, missing: missing ?? '', passes: [] });
  const birthday = new Date(birth);
  const month = birthday.getUTCMonth();
  const monthEnd = new Date(Date.UTC(solarYear, month + 1, 0)).getUTCDate();
  const anniversary = Date.UTC(solarYear, month, Math.min(birthday.getUTCDate(), monthEnd), birthday.getUTCHours(), birthday.getUTCMinutes());
  const solar = { name: `${solarYear} 年太陽回歸`, about: '在所選年份的出生週年日前後，找行運太陽回到出生太陽的熱帶黃經。接近年界的盤可能落在相鄰公曆年。',
    target: sun(birth), estimated: false, missing: '',
    passes: findPasses(sun, sun(birth), anniversary - 4 * day, anniversary + 4 * day) };
  return [solar, ...cycles];
}
