import { el } from '../../ui/dom.js';
import { localToday, todayGlance } from '../maya/cycles.js';
import { dayCycle } from '../nine-star-ki/day.js';
import { star } from '../nine-star-ki/knowledge.js';

/** 今日帶的資料：只列日期換算，不含判讀。 @param {string} [date] */
export function todayBandData(date = localToday()) {
  const { historical, modern } = todayGlance(date);
  const { moon, special } = modern.calendar;
  return {
    date,
    nineStar: star(dayCycle(date).star).name,
    tzolkin: historical.tzolkin.label,
    moon: moon ? `${moon.name}第 ${moon.day} 日` : special.startsWith('0.0') ? '閏日（月序之外）' : '月序之外的一日',
  };
}

/** 首頁今日帶。 */
export function todayBand() {
  const list = el('dl', { class: 'home-today', 'aria-label': '今日帶' });
  const render = () => {
    const data = todayBandData();
    list.replaceChildren(
      el('div', {}, el('dt', {}, '日家九星'), el('dd', {}, data.nineStar)),
      el('div', {}, el('dt', {}, 'Tzolk’in'), el('dd', {}, data.tzolkin)),
      el('div', {}, el('dt', {}, '十三月亮曆'), el('dd', {}, data.moon)));
    list.title = `${data.date}（本機日期）。日星依日本曆例，Tzolk’in 依 GMT 584283。`;
  };
  render();
  return { node: list, render };
}
