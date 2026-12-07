import { wholeSignHouse } from './engine.js';
import { exaltedSigns, signRulers } from './knowledge.js';

/** @typedef {import('./engine.js').VedicChart} VedicChart */
/** @typedef {VedicChart['positions'][number]['id']} Graha */
/** @typedef {'入旺'|'落陷'|'自守'} Dignity */
/** @typedef {ReturnType<typeof chartReading>} ChartReading */

/** @param {Graha} id @param {number} sign @returns {Dignity[]} */
export function dignitiesFor(id, sign) {
  if (id === 'Rahu' || id === 'Ketu') return [];
  /** @type {Dignity[]} */
  const labels = [];
  if (sign === exaltedSigns[id]) labels.push('入旺');
  if (sign === (exaltedSigns[id] + 6) % 12) labels.push('落陷');
  if (signRulers[sign] === id) labels.push('自守');
  return labels;
}

/** @param {VedicChart} chart */
export function chartReading(chart) {
  const { ascendant } = chart;
  const positions = chart.positions.map((body) => ({
    ...body,
    navamsaHouse: ascendant ? wholeSignHouse(body.navamsa, ascendant.navamsa) : null,
    vargottama: body.sign === body.navamsa,
    dignities: dignitiesFor(body.id, body.sign),
    navamsaDignities: dignitiesFor(body.id, body.navamsa),
  }));
  const byId = new Map(positions.map((body) => [body.id, body]));
  const houses = ascendant ? signRulers.map((_, index) => {
    const number = index + 1;
    const sign = (ascendant.sign + index) % signRulers.length;
    return { number, sign, lord: signRulers[sign], occupants: positions.filter((body) => body.house === number) };
  }) : [];
  return { positions, byId, houses };
}

/** @param {VedicChart['periods']} periods @param {number} instant */
export function activeDasha(periods, instant) {
  /** @param {{ start: number, end: number }} period */
  const covers = (period) => period.start <= instant && instant < period.end;
  const major = periods.find(covers);
  return { major, minor: major?.subperiods.find(covers) };
}
