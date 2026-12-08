import { href } from '../../app/config.js';
import { circle } from '../../core/astronomy.js';
import { firstYear, lastYear, resolveCivilDate } from '../../core/chinese-calendar.js';
import { datePicker, timePicker } from '../../ui/date-time-picker.js';
import { el } from '../../ui/dom.js';
import { picker, segments } from '../../ui/fields.js';
import { atInstant, ayanamsas, calculateVedic } from './engine.js';
import { ashtaKoota, kootaCombos, moonOptions } from './koota.js';
import { grahas, houses, nakshatras, signs } from './knowledge.js';
import { panchangAt } from './panchang.js';
import { ashtakavarga, equalHouse, gochara, yogaNotes, yogaPatterns } from './techniques.js';
import { binduHeat, yogaShare } from './overview-view.js';
import { localMomentFields } from '../astrology/view-tools.js';

/** @typedef {import('./engine.js').VedicChart} Chart */
/** @typedef {import('../../core/contracts.js').Profile} Profile */

/** @param {string} caption @param {...(HTMLElement | null)} items */
function panel(caption, ...items) {
  return el('details', { class: 'paper vedic-card vedic-advanced' }, el('summary', {}, caption), ...items);
}

/** @param {string} term @param {string} value @param {string} text */
function definition(term, value, text) {
  return el('div', {}, el('dt', {}, term), el('dd', {}, el('strong', {}, value)), el('dd', { class: 'vedic-muted' }, text));
}

/** @param {Profile['birth']['place']} place @param {string} natalDate @param {Chart | undefined} chart @param {AbortSignal} signal */
export function dailyPanel(place, natalDate, chart, signal) {
  const zone = place.timeZone ?? 'UTC';
  const local = new Intl.DateTimeFormat('sv-SE', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit',
    day: '2-digit', hour: '2-digit', minute: '2-digit' });
  const date = datePicker('曆法日期', { value: natalDate, signal, minYear: firstYear, maxYear: lastYear });
  const time = timePicker('曆法時分', { value: chart ? local.format(new Date(chart.utc)).slice(11, 16) : '12:00', signal });
  const output = el('div', { 'aria-live': 'polite' });
  const form = el('form', { class: 'inline-tools vedic-fields' }, date.node, time.node,
    el('button', { class: 'button outline', type: 'submit' }, '查曆法五項'));

  function render() {
    try {
      const clock = resolveCivilDate(date.value, zone).at(time.value);
      if (!clock.length) throw new Error('這個時分落在當地時鐘跳過的區間。');
      const birthMinute = chart && date.value === natalDate && time.value === local.format(new Date(chart.utc)).slice(11, 16);
      const candidates = birthMinute ? [Date.parse(chart.utc)] : clock;
      output.replaceChildren(...candidates.map((instant) => {
        const info = panchangAt(instant, date.value, place);
        return el('section', {}, el('p', { class: 'vedic-muted' }, `${date.value} ${time.value} · ${zone}${candidates.length > 1
          ? ' · ' + new Date(instant).toISOString().slice(11, 16) + ' UTC' : ''}`),
        el('dl', { class: 'vedic-tiles' },
          definition('Vāra · 星期曜', info.weekday, info.sunrise == null ? '使用民用日期。取得當地日出時會使用日出換日。'
            : `當日日出 ${local.format(info.sunrise).slice(11, 16)}。若所選時分在日出前，仍屬前一曜日。`),
          definition('Tithi · 日月距', `${info.half}第 ${info.tithi % 15 + 1} 日 · ${info.tithiName}`, '每相差 12° 為一個 Tithi。'),
          definition('Nakshatra · 月宿', `${nakshatras[info.mansion.nakshatra].name} · 第 ${info.mansion.pada} 足`, '月亮所落的 27 等分恆星月宿之一。'),
          definition('Nitya Yoga · 日月合度', `第 ${info.yoga + 1} 項 · ${info.yogaName}`, '太陽與月亮恆星黃經的合計，每 13°20′ 一段。'),
          definition('Karaṇa · 半月日', info.karana, '每一 Tithi 分成兩段，各相差 6°。')));
      }));
    } catch (issue) {
      output.replaceChildren(el('p', { class: 'form-error', role: 'alert' }, issue instanceof Error ? issue.message : '無法取得這個時分的曆法。'));
    }
  }

  const section = panel('Panchang · 印度曆法五項',
    el('p', { class: 'vedic-muted' }, `使用 ${zone} 的民用鐘錶時分與 Lahiri 恆星黃道。可直接修改日期和時間。`), form, output);
  form.addEventListener('submit', (event) => { event.preventDefault(); render(); });
  section.addEventListener('toggle', () => { if (section.open && !output.hasChildNodes()) render(); }, { signal });
  return section;
}

/** @param {Chart} chart */
export function binduPanel(chart) {
  const info = ashtakavarga(chart);
  if (!info) return panel('Ashtakavarga · 八分點數', el('p', {}, '有出生地座標和上升後，可把上升與七曜納入各星的點數表。'));
  return panel('Ashtakavarga · 八分點數',
    el('p', { class: 'vedic-muted' }, '以七曜和本命上升為八個參考點，每一格最多 8 點。七曜各有一列，合計為 Sarvāṣṭakavarga。'),
    binduHeat(chart),
    el('div', { class: 'vedic-table-scroll', tabindex: 0, role: 'region', 'aria-label': '八分點數表' },
      el('table', { class: 'vedic-data-table' },
        el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, '七曜'),
          ...signs.map((_, i) => el('th', { scope: 'col' }, `${(info.ascendant + i) % 12 === info.ascendant ? '升 · ' : ''}${signs[(info.ascendant + i) % 12]}`)),
          el('th', { scope: 'col' }, '總計'))),
        el('tbody', {}, ...[...info.rows.map(({ id, scores, total }) => ({ label: grahas[id].name, scores, total })),
          { label: '合計', scores: info.points, total: info.total }].map(({ label, scores, total }) => el('tr', {},
          el('th', { scope: 'row' }, label), ...signs.map((_, i) => el('td', {}, scores[(info.ascendant + i) % 12])), el('td', {}, total)))))));
}

/** @param {Chart} chart */
export function yogaPanel(chart) {
  const matches = yogaPatterns(chart);
  const section = panel('Yoga · 本命格局', el('p', { class: 'vedic-muted' }, '以下列出各格局在 D1 的盤面條件。像近日、落陷或缺乏支援等因素，可以和格局一併讀。每項附上同一引擎抽樣的命中率，很多格局其實很常見。'),
    matches.length ? el('ul', { class: 'vedic-tiles' }, ...matches.map(({ id, title, explanation, evidence }) => el('li', {},
      el('strong', {}, title), el('p', {}, explanation), el('p', { class: 'vedic-muted' }, evidence.join(' ')),
      yogaShare(id) ? el('p', { class: 'west-yoga-share' }, yogaShare(id)) : null)))
      : el('p', {}, '這張盤沒有命中目前所列的格局條件。'),
    el('details', {}, el('summary', {}, '格局查閱'), el('dl', { class: 'vedic-tiles' },
      ...Object.values(yogaNotes).map(([title, explanation]) => definition(title, '', explanation)),
      definition('五大偉人格', 'Pañca Mahāpuruṣa', '火、水、木、金、土星在四正宮，且落自守座或入旺座。'))));
  section.classList.add('west-vedic-yoga');
  return section;
}

/** @param {Chart} chart @param {string | null} zone @param {AbortSignal} signal */
export function gocharaPanel(chart, zone, signal) {
  const moment = localMomentFields('Gochara 行運', { zone, signal, timeWord: '時分' });
  const result = el('div', { 'aria-live': 'polite' });
  const form = el('form', { class: 'inline-tools vedic-fields' }, ...moment.nodes,
    el('button', { class: 'button outline', type: 'submit' }, '查看 Gochara'));
  function render() {
    const picked = moment.read();
    if (!picked) {
      result.replaceChildren(el('p', { class: 'form-error' }, '請填寫正確的日期與時分，或避開當地時鐘跳過的時段。'));
      return;
    }
    const instant = picked.instant;
    const { items, major, minor } = gochara(chart, instant);
    result.replaceChildren(el('p', {}, `${moment.describe(instant)}${moment.zone === 'UTC' ? '' : ` · ${new Date(instant).toISOString().slice(0, 16).replace('T', ' ')} UTC`}${major ? ' · ' + grahas[major.lord].name + '大運' : ''}${minor
      ? ' · ' + grahas[minor.lord].name + '子運' : ''}`),
    el('dl', { class: 'vedic-tiles' }, ...items.map(({ id, sign, moonHouse, birthHouse, block, obstructions, saturnPhase, dashaTouches, bav, sav }) =>
      definition(grahas[id].name, `${signs[sign]} · 月亮起第 ${moonHouse} 宮${birthHouse ? ' · 上升起第 ' + birthHouse + ' 宮' : ''}`,
        [birthHouse ? houses[birthHouse - 1] : '', bav != null ? `BAV ${bav} · SAV ${sav}` : sav != null ? `SAV ${sav}` : '',
          saturnPhase ?? '', block ? (obstructions.length ? `Vedha 牽制曜 ${obstructions.map((id) => grahas[id].name).join('、')}`
            : `傳統支持位 · 牽制宮為月亮起第 ${block} 宮，未見相應星曜`) : '',
          dashaTouches.length ? `同座或全照運主 ${dashaTouches.map((id) => grahas[id].name).join('、')}` : ''].filter(Boolean).join('。 ')))));
  }
  form.addEventListener('submit', (event) => { event.preventDefault(); render(); });
  const section = panel('Gochara · 流曜行運', el('p', { class: 'vedic-muted' }, '同時查流曜離月亮、上升的整宮位置。Vedha 是傳統用來覆核支持位是否受另一流曜牽制的條件。日期時分以所選時區輸入，內部換算成 UTC。'), form, result);
  section.addEventListener('toggle', () => { if (section.open && !result.hasChildNodes()) render(); }, { signal });
  return section;
}

/** @param {Chart} chart @param {Profile['birth']['place']} place @param {AbortSignal} signal */
export function conventionsPanel(chart, place, signal) {
  const output = el('div', { 'aria-live': 'polite' });
  const models = Object.entries(ayanamsas).filter(([id]) => id !== 'lahiri').map(([value, label]) => ({ value, label }));
  const config = picker('比較歲差', models, 'kp', (value) => render(value === 'raman' ? 'raman' : 'kp'), signal);
  /** @param {'kp'|'raman'} model */
  function render(model) {
    const alt = atInstant(Date.parse(chart.utc), place, model);
    output.replaceChildren(el('p', {}, `同一時刻 Lahiri ${chart.ayanamsa.toFixed(5)}° · ${ayanamsas[model]} ${alt.ayanamsa.toFixed(5)}°`),
      el('dl', { class: 'vedic-tiles' }, ...chart.positions.map((base, i) => {
        const compared = alt.positions[i];
        const equal = alt.ascendant ? equalHouse(compared.longitude, alt.ascendant.longitude) : null;
        return definition(grahas[base.id].name, `${signs[base.sign]} → ${signs[compared.sign]}`,
          `${base.longitude.toFixed(2)}° → ${compared.longitude.toFixed(2)}°${equal == null ? '' :
            ` · Lahiri 整宮第 ${base.house} 宮 · ${ayanamsas[model]} 整宮第 ${compared.house} 宮、等宮第 ${equal} 宮`}`);
      })),
      ...(alt.ascendant ? [el('details', {}, el('summary', {}, '等宮宮頭'),
        el('ol', { class: 'vedic-tiles' }, ...houses.map((name, i) =>
          el('li', {}, `第 ${i + 1} 宮 · ${name} · ${circle((alt.ascendant?.longitude ?? 0) + i * 30).toFixed(2)}°`))))] : []));
  }
  const section = panel('歲差與宮位口徑對照',
    el('p', { class: 'vedic-muted' }, '整宮由上升星座的 0° 起算。另一欄的等宮由上升點的精確黃經起算，每宮仍為 30°。可用同一盤看到歲差與宮制各自造成的差異。'),
    config.node, output);
  section.addEventListener('toggle', () => { if (section.open && !output.hasChildNodes()) render('kp'); }, { signal });
  return section;
}

/** @param {Chart} chart @param {Profile} first @param {Profile[]} profiles @param {AbortSignal} signal */
export function kootaPanel(chart, first, profiles, signal) {
  const others = profiles.filter(({ id }) => id !== first.id);
  if (!others.length) return panel('Ashta Koota · 八項合盤', el('p', {}, '再新增一張生辰卡，就能比較兩人的月座和月宿。'),
    el('a', { class: 'button outline', href: href('profiles') + '/new' }, '新增生辰卡'));
  const output = el('div', { 'aria-live': 'polite' });
  const show = el('div', {});
  /** @type {import('./koota.js').KootaDirection} */
  let direction = 'symmetric';
  /** @type {import('./koota.js').MoonOption[]} */
  let candidates = [];
  let index = 0;
  const person = picker('第二張生辰卡', others.map(({ id, nickname }) => ({ value: id, label: nickname })), '',
    (value) => select(value), signal);
  const roles = segments('合盤視角', [{ value: 'symmetric', label: '對稱' }, { value: 'first', label: '第一人作傳統男方' },
    { value: 'second', label: '第二人作傳統男方' }], 'symmetric', (value) => {
    direction = value === 'first' || value === 'second' ? value : 'symmetric';
    if (candidates.length) render();
  });

  /** @param {string} value */
  function select(value) {
    const partner = others.find(({ id }) => id === value);
    if (!partner) return;
    show.replaceChildren();
    candidates = [];
    index = 0;
    try {
      // 與緣分篇相同：確切時間用本命盤的月亮；約略或未知時間列出當天可能的每一足，分數以範圍呈現。
      candidates = moonOptions(calculateVedic(partner.birth));
      if (candidates.length > 1) show.append(picker('第二人可能的月亮', candidates.map((item, i) =>
        ({ label: `候選 ${i + 1} · ${nakshatras[item.nakshatra].name}第 ${item.pada} 足`, value: String(i) })),
      '0', (value) => { index = Number(value); render(); }, signal).node);
      render();
    } catch (error) {
      output.replaceChildren(el('p', { class: 'form-error', role: 'alert' },
        error instanceof Error ? error.message : '無法比較這兩張生辰卡。'));
    }
  }
  function render() {
    const moonA = chart.positions[1];
    const moonB = candidates[index];
    const { points, total, maximum } = ashtaKoota(moonA, moonB, direction);
    const spread = candidates.length > 1 ? kootaCombos([{ ...moonA, range: null }], candidates, direction).total : null;
    output.replaceChildren(el('p', {}, `月宿 ${nakshatras[moonA.nakshatra].name}／${nakshatras[moonB.nakshatra].name}`),
      el('p', {}, el('strong', {}, `${total}／${maximum} 分`),
        spread && spread.min !== spread.max ? `（第二人出生時間不確定，${candidates.length} 個候選的總分在 ${spread.min}–${spread.max} 之間）` : ''),
      el('dl', { class: 'vedic-tiles' }, ...points.map(({ label, score, max, detail }) => definition(label, `${score}／${max}`, detail))));
  }
  return panel('Ashta Koota · 八項合盤', el('p', { class: 'vedic-muted' }, `第一張生辰卡為${first.nickname}。依兩人的本命月亮比較八項傳統條件。原為傳統婚配評估，不適用於友情或工作。緣分篇的「印度占星配對」有完整的分數構成。`), person.node, roles,
    show, output);
}
