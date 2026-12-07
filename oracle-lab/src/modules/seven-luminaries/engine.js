import astronomy from '../../../vendor/astronomy/astronomy.js';
import { mansionStars } from '../../../vendor/mingyu/qizheng-mansions.js';
import { angularDifference, bodyPosition, chartAngles, circle, eclipticPosition, ephemeris, meanLunarFrame, trueAscendingNode } from '../../core/astronomy.js';
import { convertDate, firstYear, lastYear, resolveCivilDate } from '../../core/chinese-calendar.js';
import { isGregorianDate } from '../../core/profiles-model.js';

/** @typedef {import('../../core/contracts.js').BirthInput} BirthInput */
/** @typedef {'rahu' | 'ketu'} NodeNaming */
/** @typedef {ReturnType<typeof calculateSevenLuminaries>} NatalResult */
/** @typedef {ReturnType<typeof skyAt>} SevenChart */
/** @typedef {ReturnType<typeof mansionBoundaries>[number]} Mansion */

const dayMs = 86_400_000;
const degree = Math.PI / 180;
const seven = /** @type {const} */ (['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']);

export const branches = /** @type {const} */ (['戌', '酉', '申', '未', '午', '巳', '辰', '卯', '寅', '丑', '子', '亥']);
export const houses = /** @type {const} */ (['命宮', '財帛', '兄弟', '田宅', '男女', '奴僕', '夫妻', '疾厄', '遷移', '官祿', '福德', '相貌']);
export const nodeNames = { rahu: '羅睺為升交點', ketu: '計都為升交點' };

export const ruleset = {
  id: 'tropical-mansion-ascendant', version: '1.1.0', ephemeris,
  sectors: '黃道以中氣分十二宮。春分 0° 起為戌宮，每宮 30°，依地支逆序排列。',
  houses: '採出生地的地平真上升點起命。上升所在的整宮為命宮，沿黃經增加方向排十二宮。',
  mansions: '二十八宿採距星的當日真黃道投影。每宿從該距星黃經起算至下一距星，依黃經排序。星表採 J2000 座標及自行。',
  nodes: '採真月交點。羅睺、計都恆相隔 180°，可以依使用者選擇交換升降交點的名稱。',
  apogee: '月孛採月球平遠地點，按平均月軌傾角投影到當日黃道。',
  ziqi: '紫炁採《七政算內篇》所載至後策與周積，以古曆均速換算為現代角度。',
  time: '確切生時採分鐘起點。若該分鐘兩端跨宮或跨宿，列出兩端候選。夏令時間回撥保留每個 UTC 對應。約略或未知生時顯示當日月亮可能經過的各宿。',
  transit: '查詢日期和時分使用 UTC。行運星位按查詢時刻計算，行運入宮以目前選定的本命命宮為起點，也可查看與同曜本命黃經的有向角距。',
};

/** @param {number} instant */
export function mansionBoundaries(instant) {
  const time = astronomy.MakeTime(new Date(instant));
  const years = time.tt / 365.25;
  const rotation = astronomy.Rotation_EQJ_ECT(time);
  const stars = mansionStars.map(([mansion, star, ra, dec, properRa, properDec]) => {
    const adjustedRa = (ra + years * properRa / (3_600_000 * Math.cos(dec * degree))) * degree;
    const adjustedDec = (dec + years * properDec / 3_600_000) * degree;
    const vector = new astronomy.Vector(Math.cos(adjustedDec) * Math.cos(adjustedRa),
      Math.cos(adjustedDec) * Math.sin(adjustedRa), Math.sin(adjustedDec), time);
    const { x, y } = astronomy.RotateVector(rotation, vector);
    return { mansion, star, longitude: circle(Math.atan2(y, x) / degree) };
  }).sort((a, b) => a.longitude - b.longitude);
  return stars.map((star, index) => ({ ...star, width: circle(stars[(index + 1) % stars.length].longitude - star.longitude) }));
}

/** @param {number} longitude @param {readonly Mansion[]} boundaries */
export function mansionFor(longitude, boundaries) {
  const normalized = longitude >= 0 && longitude < 360 ? longitude : circle(longitude);
  const next = boundaries.findIndex((star) => star.longitude > normalized);
  const start = boundaries[next > 0 ? next - 1 : boundaries.length - 1];
  return { mansion: start.mansion, mansionDegree: circle(normalized - start.longitude) };
}

/** @param {number} longitude */
export function sectorFor(longitude) {
  const angle = longitude >= 0 && longitude < 360 ? longitude : circle(longitude);
  const sector = Math.floor(angle / 30);
  return { sector, branch: branches[sector], sectorDegree: angle - sector * 30 };
}

/** @param {number} sector @param {number} ascendantSector */
export const houseForSector = (sector, ascendantSector) => houses[(sector - ascendantSector + houses.length) % houses.length];

/** @param {number} instant */
export function meanApogee(instant) {
  const { centuries: t, node, nutationArcsec } = meanLunarFrame(instant);
  const perigee = 83.3532465 + t * (4069.0137287 + t * (-0.01032 + t * (-1 / 80053 + t / 18999000)));
  const argument = (perigee + 180 - node) * degree;
  const projection = Math.atan2(Math.cos(5.1453964 * degree) * Math.sin(argument), Math.cos(argument));
  return circle(node + projection / degree + nutationArcsec / 3600);
}

// The 1280 winter solstice is specified in Beijing mean solar time by Mihn et al.
// The period and epoch progress are from the Chiljeongsan Naepyeon. Mingyu documents the conversion to 360°.
const ziqiEpochUtc = (2188925.56 - (116 + 25 / 60) / 360 - 2440587.5) * dayMs;
const ziqiCycle = 10227.1792;
const ziqiStart = 270 - Math.atan(Math.tan(10 * 360 / 365.2575 * degree) * Math.cos(23.533 * degree)) / degree;

/** @param {number} instant */
export function ziqiLongitude(instant) {
  const days = (instant - ziqiEpochUtc) / dayMs + 1256.5224;
  return circle(ziqiStart + (days % ziqiCycle) * (360 / ziqiCycle));
}

export const sevenIds = /** @type {const} */ ([...seven, 'Rahu', 'Ketu', 'Apogee', 'Ziqi']);
/** @typedef {typeof sevenIds[number]} SevenId */

/** @param {SevenId} id @param {number} instant @param {NodeNaming} naming */
export function sevenPosition(id, instant, naming) {
  if (id === 'Rahu' || id === 'Ketu') {
    const node = trueAscendingNode(instant);
    const speed = angularDifference(trueAscendingNode(instant + dayMs / 24), trueAscendingNode(instant - dayMs / 24)) * 12;
    return { id, longitude: (id === 'Rahu') === (naming === 'rahu') ? node : circle(node + 180), speed, group: /** @type {const} */ ('四餘') };
  }
  if (id === 'Apogee') return { id, longitude: meanApogee(instant),
    speed: angularDifference(meanApogee(instant + dayMs / 2), meanApogee(instant - dayMs / 2)), group: /** @type {const} */ ('四餘') };
  if (id === 'Ziqi') return { id, longitude: ziqiLongitude(instant), speed: 360 / ziqiCycle, group: /** @type {const} */ ('四餘') };
  return { ...bodyPosition(id, instant), id, group: /** @type {const} */ ('七政') };
}

/** @param {number} instant @param {NodeNaming} naming @param {BirthInput['place']} [place] */
function skyAt(instant, naming, place) {
  const boundaries = mansionBoundaries(instant);
  const longitude = place?.longitude;
  const latitude = place?.latitude;
  const angles = longitude == null || latitude == null ? null : chartAngles(instant, latitude, longitude);
  const ascendant = angles ? { longitude: angles.ascendant, ...sectorFor(angles.ascendant), ...mansionFor(angles.ascendant, boundaries) } : null;
  const points = sevenIds.map((id) => sevenPosition(id, instant, naming));
  const positions = points.map((point) => {
    const sector = sectorFor(point.longitude);
    const house = ascendant ? houseForSector(sector.sector, ascendant.sector) : null;
    return { ...point, ...sector, ...mansionFor(point.longitude, boundaries), house };
  });
  return { utc: new Date(instant).toISOString(), ascendant, positions, boundaries };
}

/** @param {SevenChart} chart */
function placementKey(chart) {
  return [chart.ascendant?.branch, chart.ascendant?.mansion, ...chart.positions.map(({ branch, mansion }) => branch + mansion)].join(':');
}

/** @param {BirthInput} birth @param {NodeNaming} [naming] */
export function calculateSevenLuminaries(birth, naming = 'rahu') {
  const { solar } = convertDate(birth.date);
  if (!birth.place.timeZone) throw new Error('請在生辰卡補上出生地時區，例如 Asia/Taipei。');
  const civil = resolveCivilDate(solar, birth.place.timeZone);
  const meta = { ruleset, naming, solar };
  if (birth.time.precision === 'exact') {
    const instants = civil.at(birth.time.value);
    if (!instants.length) throw new Error('出生時分落在當地時鐘跳過的區間，請核對生辰卡。');
    const endpoints = civil.at(birth.time.value, 59);
    const charts = instants.flatMap((instant) => {
      const start = skyAt(instant, naming, birth.place);
      if (!endpoints.includes(instant + 59_000)) return [start];
      const end = skyAt(instant + 59_000, naming, birth.place);
      return placementKey(start) === placementKey(end) ? [start] : [start, end];
    });
    return { ...meta, kind: /** @type {const} */ ('chart'), charts, repeatedTime: instants.length > 1,
      minuteBoundary: charts.length > instants.length };
  }

  const endpoints = civil.endpoints();
  if (!endpoints.length) throw new Error('這個日期在出生地時區沒有對應的民用時間。');
  const start = endpoints[0];
  const end = endpoints.at(-1) ?? start;
  const firstMoon = eclipticPosition('Moon', start).longitude;
  const lastMoon = eclipticPosition('Moon', end).longitude;
  const travel = circle(lastMoon - firstMoon);
  const firstBoundaries = mansionBoundaries(start);
  const lastBoundaries = new Map(mansionBoundaries(end).map(({ mansion, longitude }) => [mansion, longitude]));
  // The Moon moves east across the date's short interval. Compare each moving boundary
  // at the endpoints so even a narrow mansion crossed between samples is included.
  const crossings = firstBoundaries.flatMap(({ mansion, longitude }) => {
    const ahead = circle(longitude - firstMoon);
    const drift = angularDifference(lastBoundaries.get(mansion) ?? longitude, longitude);
    return ahead > 0 && ahead + drift <= travel ? [{ mansion, ahead }] : [];
  }).sort((a, b) => a.ahead - b.ahead);
  return { ...meta, kind: /** @type {const} */ ('moon-candidates'),
    moonCandidates: [mansionFor(firstMoon, firstBoundaries).mansion, ...crossings.map(({ mansion }) => mansion)] };
}

/** @param {string} date @param {string} time @param {NodeNaming} naming */
export function sevenTransits(date, time, naming) {
  const year = Number(date.slice(0, 4));
  if (!isGregorianDate(date) || year < firstYear || year > lastYear || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new Error(`請選擇 ${firstYear} 至 ${lastYear} 年之間的有效日期與時分。`);
  }
  return skyAt(Date.parse(`${date}T${time}:00Z`), naming);
}
