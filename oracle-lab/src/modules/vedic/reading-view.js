import { el } from '../../ui/dom.js';
import { activeDasha } from './interpretation.js';
import { dignityNotes, grahas, houseNotes, houses, moonSignNotes, nakshatras, signNotes, signs } from './knowledge.js';

/** @typedef {import('./engine.js').VedicChart} VedicChart */
/** @typedef {import('./interpretation.js').ChartReading} ChartReading */
/** @typedef {VedicChart['positions'][number]['id']} Graha */

const padaIntervals = ['0°00′–3°20′', '3°20′–6°40′', '6°40′–10°00′', '10°00′–13°20′'];

/** @param {number} instant */
const dayLabel = (instant) => new Date(instant).toISOString().slice(0, 10);

/** @param {VedicChart['positions'][number]} moon */
export function moonView(moon) {
  const mansion = nakshatras[moon.nakshatra];
  return el('section', { class: 'paper vedic-card' }, el('h3', {}, '出生月亮與月宿'),
    el('div', { class: 'vedic-reading-grid' },
      el('section', {}, el('h4', {}, `月亮在${signs[moon.sign]}`), el('p', {}, moonSignNotes[moon.sign])),
      el('section', {}, el('h4', {}, `出生月宿 · ${mansion.name}`), el('p', {}, mansion.text),
        el('p', { class: 'vedic-muted' }, `Vimshottari 月宿主星是${grahas[moon.lord].name}，由這顆星起算出生後的首段大運。`)),
      el('section', {}, el('h4', {}, `第 ${moon.pada} 足 · D9 ${signs[moon.navamsa]}`),
        el('p', {}, `每個月宿有四足，每足 3°20′。這一足涵蓋宿內 ${padaIntervals[moon.pada - 1]}，對應月亮在九分盤的${signs[moon.navamsa]}座。`))));
}

/** @param {ChartReading} reading */
export function houseView(reading) {
  return el('details', { class: 'paper vedic-card vedic-house-guide' },
    el('summary', {}, '十二宮與宮主'),
    el('p', { class: 'vedic-muted' }, reading.houses.length
      ? '從 D1 上升所在的星座起算第一宮。每宮由該星座的守護星掌管，再看宮主實際落在哪個生活領域。'
      : '可先閱讀十二宮的主題。宮主與落宮需由本命上升定位，請確認出生地經緯度。'),
    el('div', { class: 'vedic-reading-grid' }, ...houses.map((topic, index) => {
      const house = reading.houses[index];
      const lord = house ? reading.byId.get(house.lord) : undefined;
      const occupants = house?.occupants.map(({ id }) => grahas[id].name).join('、');
      return el('section', { 'data-house': index + 1 }, el('h4', {}, `第 ${index + 1} 宮 · ${topic}`),
        el('p', {}, houseNotes[index]),
        house && lord?.house ? el('p', { class: 'vedic-house-ruler' }, el('strong', {}, `${signs[house.sign]}座宮主 ${grahas[lord.id].name}`),
          `落第 ${lord.house} 宮（${houses[lord.house - 1]}）。`,
          lord.house === house.number ? '這顆星落在自己掌管的這一宮。' : `可以把這一宮的主題與${houses[lord.house - 1]}一起讀。`) : null,
        house ? el('p', { class: 'vedic-muted' }, occupants ? `落在這一宮的星曜 · ${occupants}` : '本命無曜落入') : null);
    })));
}

/** @param {ChartReading} reading */
export function grahaView(reading) {
  return el('section', { class: 'paper vedic-card' }, el('h3', {}, '九曜落點'),
    el('p', { class: 'vedic-muted' }, '展開各曜可看 D1、D9 落座與宮位。入旺、落陷和自守採《Phaladīpikā》的七曜對應，D1 與 D9 各自查表。'),
    el('details', { class: 'vedic-dignity-guide' }, el('summary', {}, '入旺、落陷、自守與 D1／D9 同座怎麼看'),
      el('dl', {}, ...Object.entries(dignityNotes).map(([label, text]) =>
        el('div', {}, el('dt', {}, label), el('dd', {}, text)))),
      el('p', { class: 'vedic-muted' }, '羅睺與計都的入旺、落陷有不同口徑。《Phaladīpikā》的英譯注釋列出羅睺旺於雙子或金牛兩種說法，本頁對這兩曜顯示落點。')),
    ...reading.positions.map(({ id, sign, navamsa, house, navamsaHouse, longitude, nakshatra, pada, speed,
      dignities, navamsaDignities, vargottama }) => {
      const labels = [...new Set([...dignities, ...navamsaDignities])];
      const node = id === 'Rahu' || id === 'Ketu';
      return el('details', { class: 'vedic-graha', 'data-graha': id },
        el('summary', {}, el('strong', {}, grahas[id].name), el('span', {}, `${signs[sign]} · ${(longitude % 30).toFixed(2)}°`),
          house ? el('span', {}, `第 ${house} 宮`) : null,
          ...dignities.map((label) => el('span', { class: 'vedic-dignity' }, label)),
          vargottama ? el('span', { class: 'vedic-dignity' }, 'Vargottama') : null),
        el('div', { class: 'vedic-graha-detail' },
          el('p', {}, `${grahas[id].name}的傳統主題是${grahas[id].theme}。本命落${signs[sign]}，可從${signNotes[sign]}理解這顆星如何表現。`),
          house ? el('p', {}, `D1 第 ${house} 宮 · ${houses[house - 1]}。${houseNotes[house - 1]}`) : null,
          el('p', {}, `D9 ${signs[navamsa]}${navamsaHouse ? ` · 第 ${navamsaHouse} 宮（${houses[navamsaHouse - 1]}）` : ''}${navamsaDignities.length ? ` · ${navamsaDignities.join('、')}` : ''}`),
          ...labels.map((label) => el('p', {}, el('strong', {}, label), '。' + dignityNotes[label])),
          vargottama ? el('p', {}, el('strong', {}, 'Vargottama'), '。' + dignityNotes.Vargottama) : null,
          node ? el('p', { class: 'vedic-muted' }, '此曜為月交點。各家入旺、落陷口徑可參照上方說明。本站採平均交點，平均交點恆沿黃道逆向移動，所以羅睺、計都永遠顯示逆行，這是交點的正常狀態。') : null,
          el('p', { class: 'vedic-muted' }, `${nakshatras[nakshatra].name} 第 ${pada} 足 · ${speed < 0 ? '逆行' : '順行'}`)));
    }));
}

/** @param {VedicChart['periods']} periods @param {ChartReading} reading */
export function dashaView(periods, reading) {
  const { major, minor } = activeDasha(periods, Date.now());
  /** @param {Graha} lord */
  function placement(lord) {
    const body = reading.byId.get(lord);
    if (!body) return '';
    const ruled = reading.houses.filter((entry) => entry.lord === lord);
    const house = body.house ? ` · 第 ${body.house} 宮（${houses[body.house - 1]}）` : '';
    const topics = ruled.map(({ number }) => `第 ${number} 宮（${houses[number - 1]}）`);
    return `D1 ${signs[body.sign]}${house}${topics.length ? `。掌管${topics.join('、')}` : ''}。`;
  }
  /** @param {string} label @param {{ lord: Graha; start: number; end: number }} period */
  const currentPeriod = (label, { lord, start, end }) => el('section', {},
    el('h4', {}, `${label} · ${grahas[lord].name}`),
    el('p', { class: 'vedic-muted' }, `${dayLabel(start)} 至 ${dayLabel(end)}（UTC）`),
    el('p', {}, grahas[lord].theme + '。'), el('p', {}, placement(lord)));

  return el('section', { class: 'paper vedic-card' }, el('h3', {}, 'Vimshottari 大運'),
    el('p', { class: 'vedic-muted' }, '從出生月宿的剩餘弧度起運。大運提供這段時間的主題，子運是其中較短的一段。傳統會把兩段主星的本命落宮和所掌管的宮一起讀。日期採 UTC。'),
    major ? el('div', { class: 'vedic-reading-grid vedic-current-dasha' }, currentPeriod('目前大運', major),
      minor ? currentPeriod('目前子運', minor) : null) : null,
    ...periods.map((period) => el('details', { class: 'vedic-period', open: period === major },
      el('summary', {}, el('strong', {}, grahas[period.lord].name),
        el('span', { class: 'vedic-period-dates' }, `${dayLabel(period.start)} 至 ${dayLabel(period.end)}`)),
      el('p', {}, `大運主星的主題是${grahas[period.lord].theme}。${placement(period.lord)}`),
      el('ul', { class: 'vedic-subperiods', 'aria-label': `${grahas[period.lord].name}大運的子運` }, ...period.subperiods.map((part) =>
        el('li', { 'aria-current': part === minor ? 'true' : undefined },
          el('strong', {}, `${grahas[part.lord].name}子運`), el('span', {}, `${dayLabel(part.start)} 至 ${dayLabel(part.end)}`),
          el('p', {}, grahas[part.lord].theme + '。' + placement(part.lord))))))));
}
