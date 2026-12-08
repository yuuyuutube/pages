import { centerData, centerIds, channels } from './data.js';

/** @typedef {import('./engine.js').Chart} Chart */
/** @typedef {import('./data.js').CenterId} CenterId */
/** @typedef {import('./data.js').Layer} Layer */
/** @typedef {[x: number, y: number]} Point */
/** @typedef {{ shape: Point[], label: Point, gates: Record<number, Point>, green?: boolean }} CenterLayout */

const width = 440;
const height = 682;
const gateRadius = 8.5;
const warm = { open: '#fffaf1', defined: '#ead9bd', outline: '#a58e75', definedOutline: '#9d7e51' };
const green = { open: '#ecf4e8', defined: '#b9d9b3', outline: '#87a482', definedOutline: '#65865f' };
const tones = { inactive: '#cfc5b7', personality: '#51446f', design: '#a3534b', both: '#946b34' };
const labelColor = '#39312a';
const activeText = '#fffdf8';

/** @param {number} x @param {number} y @param {number} side @param {number} rotation @returns {Point[]} */
function triangle(x, y, side, rotation) {
  const halfHeight = side * Math.sqrt(3) / 4;
  const angle = rotation * Math.PI / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [[0, -halfHeight], [side / 2, halfHeight], [-side / 2, halfHeight]].map(([dx, dy]) =>
    [x + dx * cos - dy * sin, y + dx * sin + dy * cos]);
}

/** @param {number} x @param {number} y @param {number} r @returns {Point[]} */
function square(x, y, r) {
  return [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]];
}

/** @type {Record<CenterId, CenterLayout>} */
const layout = {
  head: { shape: triangle(216, 63, 113, 0), label: [216, 72], green: true,
    gates: { 64: [191, 97], 61: [216, 97], 63: [241, 97] } },
  ajna: { shape: triangle(216, 178, 117, 180), label: [216, 167], green: true,
    gates: { 47: [191, 142], 24: [216, 142], 4: [241, 142], 17: [201, 184], 11: [231, 184], 43: [216, 202] } },
  throat: { shape: square(216, 282, 50), label: [216, 282],
    gates: { 62: [191, 247], 23: [216, 247], 56: [241, 247], 16: [181, 268], 20: [181, 293],
      35: [252, 266], 12: [252, 285], 45: [252, 304], 31: [191, 317], 8: [212, 317], 33: [234, 317] } },
  identity: { shape: [[216, 342], [275, 401], [216, 460], [157, 401]], label: [216, 401],
    gates: { 1: [216, 360], 7: [194, 377], 13: [238, 377], 10: [175, 401], 25: [257, 401],
      15: [195, 422], 46: [237, 422], 2: [216, 439] } },
  heart: { shape: triangle(306, 407, 79, 0), label: [305, 409],
    gates: { 21: [306, 389], 51: [287, 423], 26: [306, 429], 40: [326, 429] } },
  spleen: { shape: triangle(90, 470, 116, 90), label: [58, 464],
    gates: { 48: [54, 439], 57: [82, 449], 44: [111, 470], 50: [82, 481], 28: [54, 481],
      32: [70, 494], 18: [54, 507] } },
  solar: { shape: triangle(358, 480, 116, -90), label: [391, 481],
    gates: { 36: [394, 448], 22: [375, 460], 37: [352, 472], 6: [325, 480], 49: [348, 489],
      55: [369, 503], 30: [393, 516] } },
  sacral: { shape: square(216, 519, 47), label: [216, 519],
    gates: { 5: [190, 487], 14: [216, 487], 29: [242, 487], 34: [182, 509], 59: [251, 511],
      27: [182, 532], 42: [190, 551], 3: [216, 551], 9: [242, 551] } },
  root: { shape: square(216, 622, 47), label: [216, 624],
    gates: { 53: [190, 590], 60: [216, 590], 52: [242, 590], 54: [183, 610], 38: [183, 630], 58: [183, 650],
      19: [249, 610], 39: [249, 630], 41: [249, 650] } },
};

/** @param {Point} a @param {Point} b @param {number} [ratio] @returns {Point} */
function between(a, b, ratio = .5) {
  return [a[0] + (b[0] - a[0]) * ratio, a[1] + (b[1] - a[1]) * ratio];
}

/** @param {Point} p */
const coordinates = (p) => p.map((value) => Number(value.toFixed(2))).join(' ');

/** @param {Point[]} corners @param {number} trim */
function roundedPolygon(corners, trim) {
  const rounded = corners.map((corner, i) => {
    const previous = corners[(i + corners.length - 1) % corners.length];
    const next = corners[(i + 1) % corners.length];
    return { from: between(corner, previous, trim / Math.hypot(previous[0] - corner[0], previous[1] - corner[1])),
      corner, to: between(corner, next, trim / Math.hypot(next[0] - corner[0], next[1] - corner[1])) };
  });
  return `M${coordinates(rounded[rounded.length - 1].to)} ${rounded.map(({ from, corner, to }) =>
    `L${coordinates(from)} Q${coordinates(corner)} ${coordinates(to)}`).join(' ')} Z`;
}

const centers = centerIds.map((id) => ({
  id, name: centerData[id].short, label: layout[id].label,
  outline: roundedPolygon(layout[id].shape, id === 'heart' ? 12 : 17), palette: layout[id].green ? green : warm,
  gates: centerData[id].gates.map((gate) => ({ gate, position: layout[id].gates[gate] })),
}));

// Route the longer channels around intervening centers. Short channels run directly between their gates.
/** @type {Record<string, [Point, Point]>} */
const bends = {
  '10–20': [[140, 374], [152, 316]],
  '10–34': [[148, 444], [165, 479]],
  '10–57': [[129, 400], [103, 422]],
  '12–22': [[305, 304], [368, 382]],
  '16–48': [[77, 274], [29, 348]],
  '18–58': [[38, 598], [106, 650]],
  '19–49': [[310, 598], [325, 537]],
  '20–57': [[112, 313], [96, 388]],
  '26–44': [[276, 476], [175, 464]],
  '27–50': [[142, 529], [117, 492]],
  '28–38': [[82, 554], [126, 627]],
  '30–41': [[389, 602], [326, 651]],
  '32–54': [[96, 538], [133, 591]],
  '34–57': [[135, 483], [105, 466]],
  '35–36': [[363, 280], [419, 354]],
  '37–40': [[355, 455], [343, 432]],
  '39–55': [[323, 622], [362, 572]],
};

const curves = channels.map((channel) => {
  const [start, end] = channel.centers.map((id, i) => layout[id].gates[channel.gates[i]]);
  const [lead, tail] = bends[channel.key] ?? [between(start, end, 1 / 3), between(start, end, 2 / 3)];
  const a = between(start, lead);
  const b = between(lead, tail);
  const c = between(tail, end);
  const leftControl = between(a, b);
  const rightControl = between(b, c);
  const middle = between(leftControl, rightControl);
  const left = `M${coordinates(start)} C${coordinates(a)} ${coordinates(leftControl)} ${coordinates(middle)}`;
  const right = `M${coordinates(middle)} C${coordinates(rightControl)} ${coordinates(c)} ${coordinates(end)}`;
  const base = `M${coordinates(start)} C${coordinates(lead)} ${coordinates(tail)} ${coordinates(end)}`;
  return { ...channel, base, left, right };
});

/** 九中心與通道的幾何，供緣分篇合圖沿用同一張版面（不另畫一套位置）。 */
export const graphLayout = { width, height, gateRadius, centers, curves };

/** @param {Pick<Chart, 'personality'|'design'>} chart @param {Layer} layer */
export function layerGates(chart, layer) {
  const personal = new Set(chart.personality.map(({ gate }) => gate));
  const design = new Set(chart.design.map(({ gate }) => gate));
  /** @param {number} gate */
  return function tone(gate) {
    const p = layer !== 'design' && personal.has(gate);
    const d = layer !== 'personality' && design.has(gate);
    return p && d ? 'both' : p ? 'personality' : d ? 'design' : 'inactive';
  };
}

/** @param {Record<string, number | string>} attrs @param {string} tag */
function element(attrs, tag) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

/** @param {Point} position @param {string | number} value @param {string} className */
function svgLabel([x, y], value, className) {
  const label = element({ x, y, 'dominant-baseline': 'central', 'text-anchor': 'middle', class: className }, 'text');
  label.textContent = String(value);
  return label;
}

/** @param {Pick<Chart, 'personality'|'design'>} chart @param {(id: CenterId, gate?: number) => void} select */
export function bodygraph(chart, select) {
  const svg = element({ viewBox: `0 0 ${width} ${height}`, class: 'hd-graph', role: 'img', 'aria-label': '人類圖九中心與通道' }, 'svg');
  const lines = element({}, 'g');
  const activations = element({}, 'g');
  const nodes = element({}, 'g');
  const labels = element({ 'aria-hidden': 'true' }, 'g');
  svg.append(lines, activations, nodes, labels);
  const paths = curves.map(({ base, left, right, gates, centers }) => {
    const first = element({ d: left, class: 'hd-channel-tone' }, 'path');
    const second = element({ d: right, class: 'hd-channel-tone' }, 'path');
    lines.append(element({ d: base, class: 'hd-channel-base', 'data-channel': gates.join('–') }, 'path'));
    activations.append(first, second);
    return { segments: [first, second], gates, centers };
  });

  const displays = centers.map(({ id, name, label, gates, outline, palette }) => {
    const box = element({ d: outline, class: 'hd-center-box', 'data-center': id,
      style: `--center-open:${palette.open};--center-defined:${palette.defined};--center-outline:${palette.outline};--center-defined-outline:${palette.definedOutline}` }, 'path');
    const title = svgLabel(label, name, 'hd-center-label');
    box.addEventListener('click', () => select(id));
    title.addEventListener('click', () => select(id));
    nodes.append(box);
    labels.append(title);
    const markers = gates.map(({ gate, position: [x, y] }) => {
      const mark = element({ class: 'hd-gate-mark', 'data-gate': gate }, 'g');
      mark.append(element({ cx: x, cy: y, r: gateRadius }, 'circle'), svgLabel([x, y], gate, 'hd-gate-number'));
      mark.addEventListener('click', () => select(id, gate));
      labels.append(mark);
      return { gate, mark };
    });
    return { id, box, markers };
  });

  /** @param {Layer} layer @param {CenterId} selected @param {number} chosenGate */
  function display(layer, selected, chosenGate) {
    const tone = layerGates(chart, layer);
    /** @type {Set<CenterId>} */
    const defined = new Set();
    for (const { segments, gates, centers } of paths) {
      const first = tone(gates[0]);
      const second = tone(gates[1]);
      segments[0].setAttribute('data-tone', first);
      segments[1].setAttribute('data-tone', second);
      if (first !== 'inactive' && second !== 'inactive') centers.forEach((id) => defined.add(id));
    }
    for (const { id, box, markers } of displays) {
      box.classList.toggle('is-defined', defined.has(id));
      box.classList.toggle('is-selected', id === selected);
      for (const { gate, mark } of markers) {
        mark.setAttribute('data-tone', tone(gate));
        mark.classList.toggle('is-selected', gate === chosenGate);
      }
    }
  }

  return { node: svg, layers: [lines, activations, nodes, labels], display };
}

/** @param {CanvasRenderingContext2D} ctx @param {Chart} chart */
export function paintBodygraph(ctx, chart) {
  const tone = layerGates(chart, 'both');
  ctx.lineCap = 'round';
  for (const { base } of curves) {
    ctx.strokeStyle = tones.inactive;
    ctx.lineWidth = 2.4;
    ctx.stroke(new Path2D(base));
  }
  for (const { left, right, gates } of curves) {
    ctx.lineWidth = 3.5;
    for (const [index, path] of [left, right].entries()) {
      const value = tone(gates[index]);
      if (value === 'inactive') continue;
      ctx.strokeStyle = tones[value];
      ctx.stroke(new Path2D(path));
    }
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const { id, name, label, outline, palette, gates } of centers) {
    const defined = chart.definedCenters.includes(id);
    const path = new Path2D(outline);
    ctx.fillStyle = defined ? palette.defined : palette.open;
    ctx.fill(path);
    ctx.strokeStyle = defined ? palette.definedOutline : palette.outline;
    ctx.lineWidth = 1.5;
    ctx.stroke(path);
    ctx.font = 'bold 15px sans-serif';
    ctx.fillStyle = labelColor;
    ctx.fillText(name, ...label);
    ctx.font = '600 10px sans-serif';
    for (const { gate, position: [x, y] } of gates) {
      const value = tone(gate);
      if (value !== 'inactive') {
        ctx.beginPath();
        ctx.arc(x, y, gateRadius, 0, 2 * Math.PI);
        ctx.fillStyle = tones[value];
        ctx.fill();
      }
      ctx.fillStyle = value === 'inactive' ? labelColor : activeText;
      ctx.fillText(String(gate), x, y);
    }
  }
}
