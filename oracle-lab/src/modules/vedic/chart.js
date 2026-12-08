import { wholeSignHouse } from './engine.js';
import { vargaSign, vargas } from './vargas.js';
import { grahas, signs } from './knowledge.js';

/** @typedef {import('./engine.js').VedicChart} VedicChart */

// South Indian chart positions, with Aries through Pisces going clockwise.
const cells = [[1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0]];
const cellSize = 112;

/** @param {string} tag @param {Record<string, string | number>} attributes */
function graphic(tag, attributes) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  return node;
}

/** @param {string} value @param {number} x @param {number} y @param {string} className */
function text(value, x, y, className) {
  const node = graphic('text', { x, y, class: className });
  node.textContent = value;
  return node;
}

/** 南印度盤某星座格的中心座標（449 × 449 盤面）。 @param {number} sign */
export const cellCenter = (sign) => ({ x: cells[sign][0] * cellSize + 56.5, y: cells[sign][1] * cellSize + 56.5 });

/** @param {Pick<VedicChart, 'ascendant' | 'positions'>} chart @param {'sign' | 'navamsa' | import('./vargas.js').Varga} mode
 * @param {{ label?: string; heat?: number[] }} [options] heat：各星座的點數，畫成格子底色深淺 */
export function southChart({ ascendant, positions }, mode, options = {}) {
  const division = mode === 'sign' ? 1 : mode === 'navamsa' ? 9 : mode;
  const title = vargas[division][0];
  const node = graphic('svg', { viewBox: '0 0 449 449', class: 'vedic-map', role: 'img', 'aria-label': options.label ?? title });
  const heat = options.heat;
  const low = heat ? Math.min(...heat) : 0;
  const high = heat ? Math.max(...heat) : 1;
  const background = graphic('g', {});
  const labels = graphic('g', {});
  const planets = graphic('g', {});
  const rising = ascendant ? vargaSign(ascendant.longitude, division) : null;
  const described = cells.map(([column, row], sign) => {
    const x = column * cellSize + 0.5;
    const y = row * cellSize + 0.5;
    const house = rising == null ? null : wholeSignHouse(sign, rising);
    const isRising = sign === rising;
    const entries = positions.filter((body) => vargaSign(body.longitude, division) === sign);
    const names = entries.map(({ id }) => grahas[id].name);
    background.append(graphic('rect', { x, y, width: cellSize, height: cellSize,
      class: isRising ? 'vedic-map-cell vedic-map-rising' : 'vedic-map-cell' }));
    if (heat) {
      // 深淺只依點數在本盤的相對多寡，不套用好壞分界。
      background.append(graphic('rect', { x: x + 1, y: y + 1, width: cellSize - 2, height: cellSize - 2, class: 'west-heat-cell',
        'fill-opacity': (0.08 + 0.62 * (heat[sign] - low) / Math.max(1, high - low)).toFixed(2) }));
      labels.append(text(String(heat[sign]), x + 84, y + 102, 'west-heat-value'));
    }
    labels.append(text(signs[sign], x + 8, y + 21, 'vedic-map-sign'));
    if (house != null) labels.append(text(String(house), x + 92, y + 21, 'vedic-map-house'));
    const glyphs = [...(isRising ? ['升'] : []), ...entries.map(({ id }) => grahas[id].short)];
    glyphs.forEach((glyph, index) => {
      const gx = x + 9 + index % 4 * 25;
      const gy = y + 30 + Math.floor(index / 4) * 23;
      planets.append(graphic('rect', { x: gx, y: gy, width: 22, height: 20, rx: 3, class: 'vedic-map-chip' }),
        text(glyph, gx + 4, gy + 15, 'vedic-map-body'));
    });
    return `${signs[sign]}${house == null ? '' : `第 ${house} 宮`}${names.length ? `，${names.join('、')}` : ''}${heat ? `，${heat[sign]} 點` : ''}`;
  });
  background.append(graphic('rect', { x: 112.5, y: 112.5, width: 224, height: 224, class: 'vedic-map-center' }));
  labels.append(text(title, 224, 218, 'vedic-map-title'),
    text(rising == null ? '恆星黃道' : `上升 ${signs[rising]}`, 224, 245, 'vedic-map-caption'));
  node.setAttribute('aria-description', described.join('；'));
  node.append(background, labels, planets);
  return { node, layers: [background, labels, planets] };
}
