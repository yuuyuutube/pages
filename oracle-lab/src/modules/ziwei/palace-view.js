import { el, idFor } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { branchOrder, extraGroups, threeSidesAndOpposite } from './engine.js';
import { extraGroupReadings, glossary, knowledgeSource, palaceLabel, palaces, stars, transformationReadings } from './knowledge.js';

/** @typedef {import('./engine.js').ZiweiResult} ZiweiResult */
/** @typedef {ZiweiResult['data']['palaces'][number]} Palace */
/** @typedef {{type: string; star: string; branch: string | null}[]} Transformations */
/** @typedef {{label: string; anchorBranch: string; byBranch: {branch: string; name: string}[]; transformations: Transformations; stars?: {branch: string; names: string[]}[]}} Layer */
/** @typedef {{ extras?: boolean; selfMarks?: boolean; flights?: boolean }} ViewOptions */
/** @typedef {ZiweiResult['data']['flights'][number]} Flight */

const grid = [[4,3], [4,2], [4,1], [3,1], [2,1], [1,1], [1,2], [1,3], [1,4], [2,4], [3,4], [4,4]];

/** @param {string} name @param {...HTMLElement} content */
export function explanation(name, ...content) {
  return el('details', { class: 'term zi-term' }, el('summary', {}, name), ...content);
}

/** @param {string} branch */
function point(branch) {
  const [row, column] = grid[branchOrder.indexOf(branch)];
  return [14 + (column - 1) * 37, 12 + (row - 1) * 27];
}

/** @param {string} branch */
function relationMap(branch) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const { trines, opposite } = threeSidesAndOpposite(branch);
  svg.setAttribute('viewBox', '0 0 140 105');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `${branch}宮三合${trines.join('、')}，對宮${opposite}`);
  const triangle = document.createElementNS(ns, 'path');
  const points = [branch, ...trines].map((item) => point(item).join(' '));
  triangle.setAttribute('d', `M${points.join('L')}Z`);
  triangle.setAttribute('class', 'zi-trine-line');
  const axis = document.createElementNS(ns, 'path');
  axis.setAttribute('d', `M${point(branch).join(' ')}L${point(opposite).join(' ')}`);
  axis.setAttribute('class', 'zi-opposite-line');
  svg.append(triangle, axis);
  for (const item of branchOrder) {
    const [x, y] = point(item);
    const dot = document.createElementNS(ns, 'circle');
    dot.setAttribute('cx', String(x));
    dot.setAttribute('cy', String(y));
    dot.setAttribute('r', item === branch ? '5' : '3.4');
    dot.setAttribute('class', item === branch ? 'zi-node-active' : trines.includes(item) ? 'zi-node-related' : item === opposite ? 'zi-node-opposite' : 'zi-node');
    svg.append(dot);
  }
  return svg;
}

/** @param {string} value */
function transformation(value) {
  return el('span', { class: 'zi-transform', 'data-transform': value }, value);
}

/** @param {'outward' | 'inward'} direction @param {string} type */
function selfMark(direction, type) {
  const name = `${direction === 'outward' ? '離心' : '向心'}自化${type.slice(1)}`;
  return el('span', { class: 'zi-self', 'data-transform': type.slice(1), 'aria-label': name, title: name },
    icon(direction === 'outward' ? 'export' : 'import'), type.slice(1));
}

/** @param {ZiweiResult} result @param {Flight} flight @param {(branch: string) => void} select */
function flightDetails(result, flight, select) {
  const nameOf = (/** @type {string} */ branch) => result.data.palaces.find((item) => item.branch === branch)?.name ?? branch;
  return el('div', { class: 'zi-flights' },
    el('h4', {}, `宮干飛化 · ${flight.stem}干`),
    el('ul', {}, ...flight.flows.map(({ type, star, target }) => {
      const go = el('button', { type: 'button', class: 'zi-flight-target', disabled: !target,
        'aria-label': `${type}${star}${target ? `飛入本命${palaceLabel(nameOf(target))}${target}` : '未安入盤面'}` },
      transformation(type), el('strong', {}, star), el('span', { 'aria-hidden': 'true' }, '→'),
      el('small', {}, target ? `${palaceLabel(nameOf(target))} ${target}` : '未安入盤面'));
      go.addEventListener('click', () => { if (target) select(target); });
      return el('li', {}, go);
    })),
    flight.outward.length || flight.inward.length ? el('p', { class: 'zi-small' },
      flight.outward.length ? `離心自化：本宮${flight.stem}干化出本宮的${flight.outward.map(({ type, star }) => `${star}${type}`).join('、')}。` : '',
      flight.inward.length ? `向心自化：對宮${flight.inward[0].from}的${result.data.flights.find(({ branch }) => branch === flight.inward[0].from)?.stem}干化入本宮的${flight.inward.map(({ type, star }) => `${star}${type}`).join('、')}。` : '')
      : el('p', { class: 'zi-small' }, '本宮沒有自化。'));
}

/** @param {Palace} palace @param {Layer} layer @param {ZiweiResult} result @param {(branch: string) => void} select */
function palaceDetails(palace, layer, result, select) {
  const label = layer.byBranch.find(({ branch }) => branch === palace.branch)?.name ?? palace.name;
  const reading = palaces[/** @type {keyof typeof palaces} */ (label)];
  const notes = el('div', { class: 'zi-palace-reading' },
    el('h3', {}, `${layer.label}${palaceLabel(label)} · ${palace.stem}${palace.branch}`),
    el('p', {}, reading),
    el('p', { class: 'zi-small' },
      layer.label === '本命' ? `本命宮干支 ${palace.stem}${palace.branch}` : `此地支對應本命${palaceLabel(palace.name)}。`,
      palace.isSoul ? ' 這裡是本命命宮。' : '', palace.isBody ? ' 這裡也是本命身宮。' : ''));
  const major = palace.stars.some(({ category }) => category === '主星');
  const list = palace.stars.map((star) => {
    const marks = layer.transformations.filter(({ star: name, branch }) => name === star.name && branch === palace.branch);
    const name = el('span', { class: 'zi-star-name' }, star.name, el('small', {}, star.brightness ?? star.category));
    const head = el('summary', {}, name, ...marks.map(({ type }) => transformation(type)));
    const reading = stars[/** @type {keyof typeof stars} */ (star.name)];
    return el('details', { class: 'term zi-star' }, head,
      el('p', {}, reading),
      star.brightness ? el('p', {}, `落入 ${palace.branch}，亮度標記為「${star.brightness}」。${glossary.亮度}`) : null,
      ...marks.map(({ type }) => el('p', {}, `${type}。${transformationReadings[/** @type {keyof typeof transformationReadings} */ (type)]}`)));
  });
  const flows = layer.stars?.find(({ branch }) => branch === palace.branch)?.names ?? [];
  const flight = result.data.flights.find(({ branch }) => branch === palace.branch);
  return el('div', { class: 'zi-selected-detail' },
    notes,
    !major ? el('p', { class: 'zi-small zi-empty-palace' }, glossary.空宮) : null,
    el('div', { class: 'zi-stars' }, ...list),
    flows.length ? el('p', { class: 'zi-flow-line' }, el('strong', {}, `${layer.label}流曜`), ' ', flows.join('・')) : null,
    explanation('更多星曜', el('dl', { class: 'zi-extra-list' }, ...extraGroups.flatMap((group) => {
      const names = palace.extras.filter((star) => star.group === group).map(({ name }) => name);
      return [el('dt', {}, group), el('dd', {}, names.length ? names.join('・') : '—')];
    })), el('p', { class: 'zi-small' }, ...extraGroups.map((group) => `${group}：${extraGroupReadings[group]}`).join(' '))),
    flight ? flightDetails(result, flight, select) : null);
}

const svgNs = 'http://www.w3.org/2000/svg';
/** @param {string} tag @param {Record<string, string | number>} attrs */
function svgNode(tag, attrs) {
  const node = document.createElementNS(svgNs, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}
/** 四化類別：顏色之外再用虛線樣式區分，色弱也分得出。 */
export const flightStyles = /** @type {const} */ ({
  化祿: { tone: 'lu', dash: '' }, 化權: { tone: 'quan', dash: '7 4' }, 化科: { tone: 'ke', dash: '1.5 4' }, 化忌: { tone: 'ji', dash: '8 3 1.5 3' },
});

/** 盤面疊圖：選宮的三方四正連線、本宮宮干飛化箭頭、本層四化由中宮拉出的線。只作視覺輔助，文字資料在右側面板。
 * @param {HTMLElement} chart @param {Map<string, HTMLElement>} buttons @param {HTMLElement} center */
function flightLayer(chart, buttons, center) {
  const layer = svgNode('svg', { class: 'zi-flight-layer', 'aria-hidden': 'true', focusable: 'false' });
  const defs = svgNode('defs', {});
  /** @type {Record<string, string>} */
  const markers = {};
  for (const [type, { tone }] of Object.entries(flightStyles)) {
    const id = idFor(`zi-arrow-${tone}`);
    markers[type] = id;
    const marker = svgNode('marker', { id, viewBox: '0 0 8 8', refX: 7, refY: 4, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
    marker.append(svgNode('path', { d: 'M0 0L8 4L0 8z', class: `zi-flight-head zi-tone-${tone}` }));
    defs.append(marker);
  }
  /** @type {null | (() => void)} */
  let last = null;
  /** @param {{ branch: string; flows: { type: string; target: string | null }[]; natal: { type: string; branch: string | null }[]; flights: boolean }} state */
  function draw({ branch, flows, natal, flights }) {
    last = () => draw({ branch, flows, natal, flights });
    const box = chart.getBoundingClientRect();
    layer.replaceChildren(defs);
    if (!box.width || !box.height) return;
    layer.setAttribute('viewBox', `0 0 ${box.width.toFixed(1)} ${box.height.toFixed(1)}`);
    /** 宮位中心往盤心收一點，線條少壓到星名。 @param {string} key */
    const at = (key) => {
      const rect = buttons.get(key)?.getBoundingClientRect();
      if (!rect) return [box.width / 2, box.height / 2];
      const x = rect.left - box.left + rect.width / 2;
      const y = rect.top - box.top + rect.height / 2;
      return [x + (box.width / 2 - x) * .22, y + (box.height / 2 - y) * .22];
    };
    const hub = center.getBoundingClientRect();
    const middle = [hub.left - box.left + hub.width / 2, hub.top - box.top + hub.height / 2];
    const { trines, opposite } = threeSidesAndOpposite(branch);
    const [sx, sy] = at(branch);
    const square = svgNode('g', { class: 'zi-square-lines' });
    square.append(svgNode('path', { d: `M${[branch, ...trines].map((key) => at(key).map((v) => v.toFixed(1)).join(' ')).join('L')}Z`, class: 'zi-square-trine' }),
      svgNode('path', { d: `M${sx.toFixed(1)} ${sy.toFixed(1)}L${at(opposite).map((v) => v.toFixed(1)).join(' ')}`, class: 'zi-square-opposite' }));
    layer.append(square);
    if (!flights) return;
    // 本層四化：由中宮拉到星曜所在宮，線尾一個圓點。
    const marks = svgNode('g', { class: 'zi-natal-lines' });
    natal.forEach(({ type, branch: target }) => {
      if (!target) return;
      const style = flightStyles[/** @type {keyof typeof flightStyles} */ (type)];
      if (!style) return;
      const [tx, ty] = at(target);
      // 從中宮邊緣出發，不壓到中宮的文字與小圖。
      const scale = Math.min(Math.abs(hub.width / 2 / ((tx - middle[0]) || 1e-6)), Math.abs(hub.height / 2 / ((ty - middle[1]) || 1e-6)), 1);
      const [ox, oy] = [middle[0] + (tx - middle[0]) * scale, middle[1] + (ty - middle[1]) * scale];
      marks.append(svgNode('path', { d: `M${ox.toFixed(1)} ${oy.toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}`, class: `zi-natal-line zi-tone-${style.tone}`, 'stroke-dasharray': style.dash }),
        svgNode('circle', { cx: tx.toFixed(1), cy: ty.toFixed(1), r: 3.5, class: `zi-natal-dot zi-tone-${style.tone}` }));
    });
    layer.append(marks);
    // 宮干飛化：由選定宮彎向落點宮；同宮自化畫成小圈。
    const arrows = svgNode('g', { class: 'zi-flight-arrows' });
    flows.forEach(({ type, target }, slot) => {
      const style = flightStyles[/** @type {keyof typeof flightStyles} */ (type)];
      if (!target || !style) return;
      if (target === branch) {
        const r = 9 + slot * 3;
        arrows.append(svgNode('circle', { cx: sx.toFixed(1), cy: (sy - r).toFixed(1), r, class: `zi-flight-loop zi-tone-${style.tone}`, 'stroke-dasharray': style.dash }));
        return;
      }
      const [tx, ty] = at(target);
      const bend = .18 + slot * .07;
      const cx = (sx + tx) / 2 + (middle[0] - (sx + tx) / 2) * bend * 2 + (ty - sy) * bend * .35;
      const cy = (sy + ty) / 2 + (middle[1] - (sy + ty) / 2) * bend * 2 - (tx - sx) * bend * .35;
      arrows.append(svgNode('path', { d: `M${sx.toFixed(1)} ${sy.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`,
        class: `zi-flight-arrow zi-tone-${style.tone}`, 'stroke-dasharray': style.dash, 'marker-end': `url(#${markers[type]})` }));
    });
    layer.append(arrows);
  }
  // 盤面尺寸改變時重畫；盤面被換掉後停止觀察。
  const observer = new ResizeObserver(() => {
    if (!chart.isConnected) { observer.disconnect(); return; }
    last?.();
  });
  observer.observe(chart);
  return { node: layer, draw };
}

/** 疊圖圖例：說明線型，與盤面對照。 */
export function flightLegend() {
  const swatch = (/** @type {string} */ tone, /** @type {string} */ dash, /** @type {string} */ cls = 'zi-flight-arrow') => {
    const svg = svgNode('svg', { viewBox: '0 0 26 8', class: 'zi-legend-swatch', 'aria-hidden': 'true' });
    svg.append(svgNode('path', { d: 'M1 4H25', class: `${cls} zi-tone-${tone}`, 'stroke-dasharray': dash }));
    return svg;
  };
  return el('ul', { class: 'zi-flight-legend' },
    el('li', {}, swatch('trine', '', 'zi-square-trine'), '三方'),
    el('li', {}, swatch('opposite', '3 2', 'zi-square-opposite'), '對宮'),
    ...Object.entries(flightStyles).map(([type, { tone, dash }]) => el('li', {}, swatch(tone, dash), type)),
    el('li', { class: 'zi-small' }, '箭頭：選定宮的宮干飛化；由中宮拉出的線：本層四化所在宮。'));
}

/** @param {ZiweiResult} result @param {Layer} layer @param {ViewOptions} [options] @param {string} [initial] */
export function palaceView(result, layer, options = {}, initial = layer.anchorBranch) {
  const chart = el('div', { class: 'zi-chart', 'aria-label': `${layer.label}十二宮` });
  const center = el('div', { class: 'zi-center' });
  const details = el('div', { class: 'zi-detail', 'aria-live': 'polite' });
  const circles = el('div', { class: 'zi-current-links' });
  const buttons = new Map();
  for (const branch of branchOrder) {
    const palace = result.data.palaces.find((item) => item.branch === branch);
    if (!palace) throw new Error('命盤缺少地支資料。');
    const [row, column] = grid[branchOrder.indexOf(branch)];
    const name = layer.byBranch.find((item) => item.branch === branch)?.name ?? palace.name;
    const main = palace.stars.filter((star) => star.category === '主星');
    const auxiliaries = palace.stars.filter((star) => star.category !== '主星');
    const marks = layer.transformations.filter((mark) => mark.branch === branch);
    const flows = layer.stars?.find((item) => item.branch === branch)?.names ?? [];
    const flight = result.data.flights.find((item) => item.branch === branch);
    const selfMarks = options.selfMarks && flight
      ? [...flight.outward.map(({ type }) => selfMark('outward', type)), ...flight.inward.map(({ type }) => selfMark('inward', type))] : [];
    const extras = options.extras ? palace.extras.filter(({ group }) => group === '雜曜').map(({ name }) => name) : [];
    const gods = options.extras ? extraGroups.slice(1).map((group) => palace.extras.find((star) => star.group === group)?.name).filter(Boolean) : [];
    const button = el('button', {
      type: 'button', class: 'zi-palace', style: `--row:${row};--column:${column};--reveal:${palace.index}`,
      'aria-label': `${layer.label}${palaceLabel(name)} ${palace.stem}${branch}`, 'aria-pressed': 'false',
      'data-anchor': branch === layer.anchorBranch ? 'true' : undefined,
    },
    el('span', { class: 'zi-palace-head' }, el('strong', {}, name), el('span', { class: 'zi-ganzhi' }, palace.stem + branch)),
    el('span', { class: 'zi-chart-badges' }, branch === layer.anchorBranch ? el('span', {}, '命') : null,
      palace.isBody ? el('span', { class: 'zi-body' }, '身') : null),
    el('span', { class: 'zi-core-stars' }, ...(main.length ? main.map((star) =>
      el('span', { class: star.system === '紫微系' ? 'zi-purple-star' : 'zi-fu-star' }, star.name))
      : [el('span', { class: 'zi-no-star' }, '空宮')])),
    el('span', { class: 'zi-chart-minor' }, auxiliaries.length ? auxiliaries.slice(0, 2).map(({ name }) => name).join('・') : ''),
    extras.length || gods.length ? el('span', { class: 'zi-chart-extra' }, [...extras, ...gods].join('・')) : null,
    flows.length ? el('span', { class: 'zi-chart-flow' }, flows.join('・')) : null,
    el('span', { class: 'zi-chart-chem' }, ...marks.map(({ type }) => transformation(type.slice(1))), ...selfMarks));
    button.addEventListener('click', () => select(branch));
    buttons.set(branch, button);
    chart.append(button);
  }
  chart.append(center);
  const overlay = flightLayer(chart, buttons, center);
  chart.append(overlay.node);
  /** @param {string} branch */
  function select(branch) {
    const target = result.data.palaces.find((palace) => palace.branch === branch);
    if (!target) return;
    const { trines, opposite } = threeSidesAndOpposite(branch);
    for (const [item, button] of buttons) {
      button.setAttribute('aria-pressed', String(item === branch));
      button.toggleAttribute('data-related', trines.includes(item));
      button.toggleAttribute('data-opposite', opposite === item);
    }
    overlay.draw({ branch, flows: result.data.flights.find((item) => item.branch === branch)?.flows ?? [],
      natal: layer.transformations, flights: options.flights !== false });
    const targetName = layer.byBranch.find((item) => item.branch === branch)?.name ?? target.name;
    center.replaceChildren(el('p', { class: 'zi-center-title' }, `${palaceLabel(targetName)}`), relationMap(branch),
      el('p', { class: 'zi-center-label' }, '三方四正'));
    circles.replaceChildren(...[...trines, opposite].map((item, i) => {
      const name = layer.byBranch.find(({ branch: key }) => key === item)?.name ?? item;
      const next = el('button', { class: 'button outline', type: 'button' }, `${i < 2 ? '三合' : '對宮'} · ${name}${item}`);
      next.addEventListener('click', () => {
        select(item);
        buttons.get(item)?.focus();
      });
      return next;
    }));
    details.replaceChildren(palaceDetails(target, layer, result, (next) => {
      select(next);
      buttons.get(next)?.focus();
    }));
  }
  select(initial);
  const marks = layer.transformations.map(({ type, branch, star }) => {
    const name = layer.byBranch.find((palace) => palace.branch === branch)?.name;
    const key = el('button', { type: 'button', class: 'zi-sihua-key', disabled: !branch },
      transformation(type), el('strong', {}, star), el('small', {}, branch ? `${name ?? ''}${branch}` : '未定位'));
    key.addEventListener('click', () => {
      if (branch) select(branch);
    });
    return key;
  });
  const node = el('div', { class: 'zi-explorer' }, el('div', { class: 'zi-chart-wrap' }, chart, flightLegend()), el('div', { class: 'zi-inspector' },
    el('div', { class: 'paper zi-box zi-four' }, el('h2', {}, `${layer.label === '本命' ? '生年' : layer.label}四化`),
      el('div', { class: 'zi-sihua-list' }, ...marks), explanation('四化如何疊入', el('p', {}, glossary.四化))),
    el('div', { class: 'paper zi-box' }, details, circles,
      explanation('三方四正怎麼看', el('p', {}, glossary.三方四正)))));
  return { node, select };
}

export function encyclopedia() {
  const entries = (/** @type {Record<string,string>} */ dictionary) =>
    Object.entries(dictionary).map(([name, description]) => explanation(name, el('p', {}, description)));
  return el('section', { class: 'paper zi-box zi-book' }, el('h2', {}, '紫微小百科'),
    explanation('十二宮', el('div', { class: 'zi-book-terms' }, ...entries(palaces))),
    explanation('星曜', el('div', { class: 'zi-book-terms' }, ...entries(stars))),
    explanation('曆法與排盤術語', el('div', { class: 'zi-book-terms' }, ...entries(glossary))),
    el('a', { href: knowledgeSource, target: '_blank', rel: 'noopener noreferrer' }, '排盤與星曜參考'));
}
