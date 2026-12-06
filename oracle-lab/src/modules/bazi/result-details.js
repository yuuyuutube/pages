import { el } from '../../ui/dom.js';
import { glossary } from './knowledge.js';
import { phaseReadings } from './reading.js';
import { ganzhiReading, nayinImages, nayinSource, pillarReadings, readTenGod } from './result-readings.js';

/** @typedef {NonNullable<import('./engine.js').BaziResult['data']['pillars'][number]>} Pillar */
/** @typedef {keyof typeof pillarReadings} PillarPosition */

/** @param {string} heading @param {...HTMLElement} content */
export function explanation(heading, ...content) {
  return el('details', { class: 'term bazi-explanation' }, el('summary', {}, heading), ...content);
}

/** @param {string} label @param {string} anchor */
export function readingSource(label, anchor) {
  return el('a', { href: anchor, target: '_blank', rel: 'noopener noreferrer' }, label);
}

/** @param {string} term @param {string} value @param {...HTMLElement} body */
function fieldReading(term, value, ...body) {
  return [el('dt', {}, term), el('dd', {}, el('details', { class: 'bazi-field-reading' },
    el('summary', { 'aria-label': `${term} ${value}` }, value), el('div', { class: 'bazi-field-copy' }, ...body)))];
}

/** @param {string} char */
function ganzhiCopy(char) {
  const reading = ganzhiReading(char);
  if (!reading) return el('p', {}, '目前無法查到這個字的對應元素。');
  const animal = reading.animal ? `，在十二地支中對應${reading.animal}` : '';
  return el('p', {}, `${char}是${reading.kind}，屬${reading.yinYang}${reading.element}${animal}。${reading.image.body}`);
}

/** @param {Pillar} pillar @param {string} title @param {PillarPosition} [position] */
export function pillarFacts(pillar, title, position) {
  const god = readTenGod(pillar.tenGod);
  const godTitle = position ? `${position} · ${pillar.tenGod ?? '十神未確定'}` : (pillar.tenGod ?? '十神未確定');
  const phase = phaseReadings[/** @type {keyof typeof phaseReadings} */ (pillar.phase)];
  const image = nayinImages[/** @type {keyof typeof nayinImages} */ (pillar.nayin)];
  const hidden = pillar.hidden.map(({ stem, tenGod }) => {
    const reading = readTenGod(tenGod);
    return el('div', { class: 'bazi-hidden-reading' }, el('h4', {}, [stem, tenGod].filter(Boolean).join(' · ')),
      ganzhiCopy(stem),
      reading ? el('p', {}, `${reading.rule} ${reading.theme}`) : null);
  });
  return el('div', { class: 'bazi-facts' }, el('h3', {}, title),
    position ? el('p', { class: 'bazi-position-copy' }, pillarReadings[position]) : null,
    el('dl', {},
      ...fieldReading('天干', pillar.stem, ganzhiCopy(pillar.stem)),
      ...fieldReading('地支', pillar.branch, ganzhiCopy(pillar.branch)),
      ...fieldReading('五行', `${pillar.stemElement}／${pillar.branchElement}`,
        el('p', {}, `先列天干${pillar.stem}的${pillar.stemElement}，再列地支${pillar.branch}的${pillar.branchElement}。分布圖各記一次，地支的藏干另列在下方。`)),
      ...fieldReading('十神', pillar.tenGod ?? '未確定',
        el('h4', {}, godTitle),
        el('p', {}, god ? `${pillar.tenGod}：${god.rule}` : '十神需要日主來對照，日柱還在候選時，這格會留空。'),
        ...(god ? [el('p', {}, god.theme), el('p', {}, god.example)] : [])),
      ...fieldReading('藏干', pillar.hidden.map(({ stem, tenGod }) => [stem, tenGod].filter(Boolean).join('・')).join('、'),
        el('p', {}, `地支 ${pillar.branch} 依傳統對照表含有以下天干。藏干的十神也用日主來對照。`), ...hidden),
      ...fieldReading('納音', pillar.nayin,
        el('p', {}, `${pillar.ganzhi}的納音為「${pillar.nayin}」。${image ?? glossary.納音}`),
        el('p', {}, '納音是一整組干支的傳統名字。上方五行分布則分開計算天干和地支。'),
        readingSource('《三命通會》卷一', nayinSource)),
      ...fieldReading('十二長生', pillar.phase ?? '未確定',
        el('p', {}, phase ? `${pillar.phase}：${phase} 這些名稱借生命階段作比喻。` : glossary.十二長生),
        el('p', {}, `這裡是以日主對照本柱地支 ${pillar.branch} 所得到的階段。`))));
}
