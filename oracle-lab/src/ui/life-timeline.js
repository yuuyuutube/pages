import { el, idFor } from './dom.js';
import { npcTip } from './npc.js';

const svgNs = 'http://www.w3.org/2000/svg';
/** @template {keyof SVGElementTagNameMap} Tag @param {Tag} tag @param {Record<string, string | number>} attrs @param {string} [text] */
function svg(tag, attrs, text) {
  const node = document.createElementNS(svgNs, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
}

/** 生命時間軸的一段。start／end 用同一個數值尺度（年齡或西元年），由呼叫端決定。
 * @typedef {{ key: string; start: number; end: number; label: string; sub?: string; tone?: number; detail?: string }} Segment */
/** 時間軸上的單點標記，例如土星回歸。 @typedef {{ at: number; label: string }} Marker */

/** 共用生命時間軸：分段可點、方向鍵移動、標出「現在」。各體系的分段邊界由各自引擎提供，不在此推算。
 * @param {{ label: string; segments: Segment[]; now?: number | null; nowLabel?: string; unit?: string; markers?: Marker[];
 *   selected?: string; onSelect?: (segment: Segment) => void; signal?: AbortSignal }} options */
export function lifeTimeline({ label, segments, now = null, nowLabel = '現在', unit = '歲', markers = [], selected = '', onSelect, signal }) {
  const ordered = [...segments].sort((a, b) => a.start - b.start);
  const min = Math.min(...ordered.map(({ start }) => start), ...markers.map(({ at }) => at));
  const max = Math.max(...ordered.map(({ end }) => end), ...markers.map(({ at }) => at));
  const width = 720;
  const top = markers.length ? 34 : 18;
  const band = 46;
  const height = top + band + 34;
  const x = (/** @type {number} */ value) => 8 + (value - min) / Math.max(1, max - min) * (width - 16);
  const caption = el('p', { class: 'life-timeline-detail', 'aria-live': 'polite' });
  const graph = svg('svg', { viewBox: `0 0 ${width} ${height}`, class: 'life-timeline-graph', role: 'group', 'aria-label': label });
  /** @type {SVGGElement[]} */
  const nodes = [];
  let current = selected || (now === null ? '' : ordered.find(({ start, end }) => now >= start && now < end)?.key ?? '');

  function describe(/** @type {Segment} */ segment) {
    caption.replaceChildren(el('strong', {}, segment.label), segment.sub ? ` · ${segment.sub}` : '',
      ` · ${formatRange(segment)}`, segment.detail ? el('span', {}, segment.detail) : '');
  }
  const formatRange = (/** @type {Segment} */ { start, end }) => unit === '年' ? `${start}–${end - 1}` : `${start}–${end} ${unit}`;

  function mark() {
    nodes.forEach((node) => node.setAttribute('aria-pressed', String(node.dataset.key === current)));
    const chosen = ordered.find(({ key }) => key === current);
    if (chosen) describe(chosen);
  }

  ordered.forEach((segment, index) => {
    const x0 = x(segment.start);
    const x1 = x(segment.end);
    const group = /** @type {SVGGElement} */ (svg('g', { class: `life-segment tone-${segment.tone ?? index % 4}`, role: 'button', tabindex: 0,
      'data-key': segment.key, 'aria-label': `${segment.label}${segment.sub ? `，${segment.sub}` : ''}，${formatRange(segment)}` }));
    group.dataset.key = segment.key;
    group.append(svg('rect', { x: x0 + 1, y: top, width: Math.max(2, x1 - x0 - 2), height: band, rx: 2 }));
    if (x1 - x0 > 26) group.append(svg('text', { x: (x0 + x1) / 2, y: top + band / 2 + 5, class: 'life-segment-label' }, segment.label));
    const choose = () => {
      current = segment.key;
      mark();
      onSelect?.(segment);
    };
    group.addEventListener('click', choose);
    group.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (step) {
        event.preventDefault();
        const next = nodes[Math.min(nodes.length - 1, Math.max(0, index + step))];
        next.focus();
        next.dispatchEvent(new MouseEvent('click'));
        return;
      }
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        choose();
      }
    });
    nodes.push(group);
    graph.append(group);
  });

  // 刻度：只在分段邊界標數字，避免自行假設年齡換算。
  const ticks = [...new Set(ordered.flatMap(({ start, end }) => [start, end]))];
  const step = Math.ceil(ticks.length / 12);
  // 標籤太近時略過，避免相鄰年份疊字（最後一個刻度優先保留）。
  const candidates = ticks.filter((_, i) => i % step === 0 || i === ticks.length - 1);
  /** @type {number[]} */
  const shown = [];
  candidates.forEach((value, i) => {
    const isLast = i === candidates.length - 1;
    if (shown.length && x(value) - x(shown[shown.length - 1]) < 34) {
      if (!isLast) return;
      if (shown.length > 1) shown.pop(); else return;
    }
    shown.push(value);
  });
  shown.forEach((value) => {
    graph.append(svg('line', { x1: x(value), x2: x(value), y1: top + band, y2: top + band + 5, class: 'life-tick' }),
      svg('text', { x: x(value), y: top + band + 18, class: 'life-tick-label' }, String(value)));
  });
  markers.forEach(({ at, label: text }) => {
    graph.append(svg('line', { x1: x(at), x2: x(at), y1: top - 10, y2: top + band, class: 'life-marker' }),
      svg('text', { x: x(at), y: top - 14, class: 'life-marker-label' }, text));
  });
  if (now !== null && now >= min && now <= max) {
    const nx = x(now);
    graph.append(svg('line', { x1: nx, x2: nx, y1: top - 4, y2: top + band + 4, class: 'life-now' }),
      svg('path', { d: `M${nx - 5} ${top + band + 26}h10l-5 -7z`, class: 'life-now-mark' }),
      svg('text', { x: nx, y: height - 1, class: 'life-now-label' }, nowLabel));
  }
  const scroller = el('div', { class: 'life-timeline-scroll' }, graph);
  const heading = el('h3', { id: idFor('timeline') }, label);
  const node = el('section', { class: 'life-timeline', 'aria-labelledby': heading.id }, heading, scroller, caption,
    npcTip('life-timeline', '啾！（小鳥說：點一段就能看那段的細節，選中之後也可以用方向鍵左右移動。）', { speaker: 'bird' }));
  mark();
  // 窄螢幕自動捲到「現在」所在段落。
  requestAnimationFrame(() => {
    if (signal?.aborted || now === null || scroller.scrollWidth <= scroller.clientWidth) return;
    scroller.scrollLeft = Math.max(0, x(now) / width * scroller.scrollWidth - scroller.clientWidth / 2);
  });
  return { node, select(/** @type {string} */ key) { current = key; mark(); } };
}
