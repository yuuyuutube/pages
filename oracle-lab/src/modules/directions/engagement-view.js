import { pickChartHighlights } from '../../core/rarity.js';
import { directions } from '../../core/directions.js';
import { iconButton } from '../../ui/buttons.js';
import { el } from '../../ui/dom.js';
import { headlineCard, highlightSection, rarityFootnote } from '../../ui/highlights.js';
import { parameterLabels } from './engine.js';
import { analyticShares, detectors, highlightVersion } from './highlights.js';
import { relations, toneLabels } from './knowledge.js';
import { rarityTable } from './rarity.js';

/** @typedef {import('./highlights.js').DirectionChart} DirectionChart */
/** @typedef {import('../../core/directions.js').DirectionId} DirectionId */

/** 分數寫法：兩個九分之一合併成九分之二。 @param {number} ninths */
const ninthText = (ninths) => `${ninths}/9（約 ${(ninths / 9 * 100).toFixed(1)}%）`;

/** 骨架卡：命卦、東西四命、四組傳統分類與命卦比例。
 * @param {DirectionChart} chart @param {(id: DirectionId) => void} show */
export function directionsHeadline(chart, show) {
  const { home, sectors, parameter } = chart;
  const list = (/** @type {'support' | 'caution'} */ tone) => sectors.filter(({ relation }) => relation.tone === tone)
    .map(({ label, relation }) => `${label} ${relation.name}`).join('、');
  const share = analyticShares(parameter).find(({ trigram }) => trigram === home.trigram);
  return headlineCard({
    title: '命卦骨架',
    lead: `命卦落在${home.label}方，八方游年以這一方為伏位起算。`,
    facts: [
      { label: '命卦', value: `${home.glyph} ${home.trigram}卦`, note: `洛書 ${home.number} · 五行${home.element}`, basis: 'tradition', primary: true, action: () => show(home.id) },
      { label: '東西四命', value: home.group, note: home.group === '東四命' ? '坎、離、震、巽' : '乾、坤、艮、兌', basis: 'tradition' },
      { label: toneLabels.support, value: list('support'), note: '生氣、天醫、延年、伏位所在', basis: 'tradition' },
      { label: toneLabels.caution, value: list('caution'), note: '絕命、五鬼、六煞、禍害所在', basis: 'tradition' },
      { label: `${parameterLabels[parameter]}得${home.trigram}卦的比例`, value: share ? ninthText(share.ninths) : '—',
        note: '由九年一輪的排法推得，不是抽樣', basis: 'calc' },
    ],
  });
}

/** @param {DirectionChart} chart @param {(id: DirectionId) => void} show */
export function directionsHighlights(chart, show) {
  const picked = pickChartHighlights(chart, detectors, rarityTable, highlightVersion);
  return highlightSection({
    title: '命卦亮點',
    items: picked.map(({ detector, found, rarity }) => ({
      name: detector.name, title: found.title, rarity,
      onShow: found.target ? () => show(/** @type {DirectionId} */ (found.target)) : undefined,
    })),
    empty: '這張命卦沒有抽樣比例低於 35% 的結構。',
    footnote: rarityFootnote(highlightVersion, rarityTable.pairs, rarityTable.note) + ' 理論上男女混合時，坤、艮各約 1/6，其餘六卦各約 1/9。',
  });
}

/** 命卦比例：同一排盤參數下八卦各占幾分之九。純由排法推算。 @param {DirectionChart} chart */
export function shareTable(chart) {
  const shares = analyticShares(chart.parameter);
  const lodged = chart.parameter === 'male' ? '坤' : '艮';
  return el('details', { class: 'paper directions-share' }, el('summary', {}, `${parameterLabels[chart.parameter]}八卦的命卦比例`),
    el('p', { class: 'directions-meta' }, `洛書數每九年一輪，一到九各占一年；五在中宮，${parameterLabels[chart.parameter]}五寄${lodged}，所以${lodged}卦占兩份。以下是長期平均的理論比例，與抽樣無關。`),
    el('ul', { class: 'directions-share-bars' }, ...shares.map(({ trigram, ninths }) => el('li', { 'data-mine': trigram === chart.home.trigram ? '' : null },
      el('span', {}, `${trigram}卦`),
      el('span', { class: 'directions-share-meter', 'aria-hidden': 'true' }, el('i', { style: `inline-size: ${ninths / 2 * 100}%` })),
      el('span', { class: 'data-text' }, ninthText(ninths))))));
}

/** 翻卦次序：依序變上、中、下、中、上、中、下、中爻，八步得出八種游年。 */
const flipOrder = /** @type {const} */ ([[4, '上爻'], [2, '中爻'], [1, '下爻'], [2, '中爻'], [4, '上爻'], [2, '中爻'], [1, '下爻'], [2, '中爻']]);

/** @param {number} lines */
function trigramGlyph(lines) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 60 52');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'directions-flip-glyph');
  // 由上而下畫上、中、下爻；陽爻實線，陰爻中斷。
  [4, 2, 1].forEach((mask, row) => {
    const y = 8 + row * 18;
    const parts = lines & mask ? [[4, 56]] : [[4, 25], [35, 56]];
    for (const [x1, x2] of parts) {
      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', String(x1));
      line.setAttribute('x2', String(x2));
      line.setAttribute('y1', String(y));
      line.setAttribute('y2', String(y));
      svg.append(line);
    }
  });
  return svg;
}

/**
 * 爻變動畫：從命卦逐步翻爻，每一步得到的卦所在方位就是該游年。
 * @param {DirectionChart} chart @param {AbortSignal} signal @param {(id: DirectionId) => void} show
 */
export function flipSteps(chart, signal, show) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let lines = chart.home.lines;
  const steps = [{ lines, change: '', relation: relations[0] }, ...flipOrder.map(([mask, change]) => {
    lines ^= mask;
    return { lines, change, relation: relations[chart.home.lines ^ lines] };
  })];
  const stage = el('div', { class: 'directions-flip-stage', 'aria-live': 'polite' });
  let current = 0;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;
  const buttons = steps.map((step, index) => {
    const gua = directions.find(({ lines: value }) => value === step.lines);
    const key = el('button', { type: 'button', class: 'directions-flip-step', 'aria-pressed': 'false', tabindex: -1,
      'aria-label': index ? `第 ${index} 步，變${step.change}得${gua?.trigram}卦，游年${step.relation.name}` : `起點，命卦${gua?.trigram}` },
    el('strong', {}, step.relation.name), el('small', {}, index ? `變${step.change}` : '本卦'));
    key.addEventListener('click', () => { stop(); pick(index); });
    key.addEventListener('keydown', (event) => {
      const offset = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
      if (!offset) return;
      event.preventDefault();
      stop();
      const next = (index + offset + steps.length) % steps.length;
      pick(next);
      buttons[next].focus();
    });
    return key;
  });
  /** @param {number} index */
  function pick(index) {
    current = index;
    const step = steps[index];
    const gua = directions.find(({ lines: value }) => value === step.lines);
    buttons.forEach((key, i) => {
      key.setAttribute('aria-pressed', String(i === index));
      key.tabIndex = i === index ? 0 : -1;
    });
    const go = el('button', { type: 'button', class: 'button outline' }, `在羅盤上看${gua?.label ?? ''}方`);
    go.addEventListener('click', () => { if (gua) show(gua.id); });
    stage.replaceChildren(trigramGlyph(step.lines),
      el('div', {}, el('p', {}, el('strong', {}, `${gua?.trigram}卦 · ${gua?.label}方 · ${step.relation.name}`)),
        el('p', { class: 'directions-meta' }, index
          ? `上一卦變${step.change}，得${gua?.trigram}卦；和命卦${chart.home.trigram}相比${step.relation.change}，所以${gua?.label}方稱${step.relation.name}（${step.relation.star}）。`
          : `從命卦${chart.home.trigram}本身起，與自己三爻皆同，稱伏位。`), go));
  }
  function stop() {
    clearTimeout(timer);
    timer = undefined;
    skip.disabled = true;
  }
  function advance() {
    if (current >= steps.length - 1) { stop(); return; }
    pick(current + 1);
    timer = setTimeout(advance, 900);
  }
  const play = iconButton('play', '播放翻爻', () => {
    stop();
    // 減少動態時不逐步播放，直接停在最後一步。
    if (reduced.matches) { pick(steps.length - 1); return; }
    pick(0);
    skip.disabled = false;
    timer = setTimeout(advance, 900);
  });
  const skip = iconButton('skip', '跳過翻爻', () => { stop(); pick(steps.length - 1); });
  skip.disabled = true;
  signal.addEventListener('abort', stop, { once: true });
  pick(0);
  return el('details', { class: 'paper directions-flip' }, el('summary', {}, '游年怎麼從爻變而來'),
    el('p', { class: 'directions-meta' }, '翻卦法：從命卦起依序變上、中、下、中、上、中、下、中爻，每變一次得一卦，該卦所在方位依次是生氣、五鬼、延年、六煞、禍害、天醫、絕命，最後回到伏位。'),
    el('div', { class: 'inline-tools directions-motion' }, play, skip),
    el('div', { class: 'directions-flip-steps', role: 'group', 'aria-label': '翻卦步驟' }, ...buttons),
    stage);
}

export const toneFootnote = '「傳統吉方」「傳統凶方」是八宅對兩組游年的傳統分類名稱。本頁用中性色區分兩組，不代表方位或住宅的好壞。';
