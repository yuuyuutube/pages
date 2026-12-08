import { directions } from '../../core/directions.js';
import { el } from '../../ui/dom.js';
import { field, picker } from '../../ui/fields.js';
import { star } from './knowledge.js';
import { bearingPalace, geographicBearing, travelDirections, yearBranch } from './travel.js';

/** @typedef {ReturnType<typeof import('./engine.js').calculateQuery>} Query */

const markerNotes = {
  五黃殺: '該方有五黃土星。', 暗劍殺: '該方正對五黃土星。',
  本命殺: '該方有本命星。', 本命的殺: '該方正對本命星。',
  月命殺: '該方有月命星。', 月命的殺: '該方正對月命星。',
  歲破: '和當年地支相沖的方位。', 月破: '和當月地支相沖的方位。', 日破: '和當日地支相沖的方位。',
  相生或同氣: '該方入星與本命、月命兩星皆有相生或同五行關係，且沒有列出的凶方標記。',
};

/** @param {() => Query} current @param {() => { annual: number; monthly: number }} birth @param {AbortSignal} signal */
export function travelPanel(current, birth, signal) {
  let chosen = '';
  const direction = picker('比較方位', [{ value: '', label: '八方一覽' }, ...directions.map(({ id, label }) => ({ value: id, label }))],
    chosen, (value) => { chosen = value; render(); }, signal);
  const coordinates = ['起點緯度', '起點經度', '終點緯度', '終點經度'].map((name, i) =>
    field(name, { type: 'number', min: i % 2 ? '-180' : '-90', max: i % 2 ? '180' : '90', step: 'any', required: true }));
  const form = el('form', { class: 'ki-query-fields' }, ...coordinates.map(({ node }) => node),
    el('button', { class: 'button outline', type: 'submit' }, '換算真北方位'));
  const bearing = el('p', { class: 'ki-meta', 'aria-live': 'polite' });
  const results = el('div', { 'aria-live': 'polite' });
  const section = el('details', { class: 'paper ki-card' }, el('summary', {}, '旅行與搬遷方位'),
    el('p', { class: 'ki-meta' }, '可直接選方向，也可用出發地與目的地的座標算真北方位。正方向各 30°，隅方向各 60°。日本氣學常並看年盤、月盤和日盤，各時間層的標記以下分列。'),
    direction.node, el('details', {}, el('summary', {}, '用座標換算'), form, bearing),
    results, el('details', {}, el('summary', {}, '方位標記怎麼看'),
      el('dl', {}, ...Object.entries(markerNotes).flatMap(([name, note]) => [el('dt', {}, name), el('dd', {}, note)]))));

  function render() {
    const { period, day } = current();
    const { annual, monthly } = birth();
    const layers = [
      { name: '年盤', center: period.annual, branch: yearBranch(period.year), broken: '歲破' },
      { name: '月盤', center: period.monthly, branch: period.branch, broken: '月破' },
      { name: '日盤', center: day.star, branch: day.branch, broken: '日破' },
    ];
    results.replaceChildren(...layers.map(({ name, center, branch, broken }) => el('section', {},
      el('h4', {}, name),
      el('ul', { class: 'ki-travel-list' }, ...travelDirections(center, branch, annual, monthly)
        .filter(({ palace }) => !chosen || chosen === palace.id)
        .map(({ palace, incoming, markers, supportive }) => el('li', {},
          el('strong', {}, `${palace.label} · ${star(incoming).name}`),
          el('span', { class: 'ki-meta' }, markers.length ? markers.map((marker) => marker === '破' ? broken : marker).join('、')
            : supportive ? '相生或同氣' : '一般方位')))))));
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const [lat, lon, endLat, endLon] = coordinates.map(({ input }) => Number(input.value));
    const value = geographicBearing(lat, lon, endLat, endLon);
    const palace = value == null ? null : bearingPalace(value);
    if (value == null || !palace) {
      bearing.textContent = '這兩點無法定出唯一方向，請檢查座標。';
      return;
    }
    chosen = palace.id;
    direction.setValue(chosen);
    bearing.textContent = `真北方位角 ${value.toFixed(1)}° · ${palace.label}方`;
    render();
  });
  return { section, render };
}
