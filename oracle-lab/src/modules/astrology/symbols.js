// Monoline SVG paths in a 24 × 24 view box, shared by the wheel and PNG rendering.
export const zodiacPaths = [
  'M12 21v-8C12 7 9 3 6 4C2 4 2 9 5 11m7 2c0-6 3-10 6-9 4 0 4 5 1 7',
  'M5 4c1 1 2 5 7 5s6-4 7-5M18 15a6 6 0 1 0-12 0 6 6 0 1 0 12 0Z',
  'M4 4q8 6 16 0M4 20q8-6 16 0M8 6v12m8-12v12',
  'M3 7c4-3 8-3 13-1m-5 3a3.5 3.5 0 1 0-7 0 3.5 3.5 0 1 0 7 0ZM21 17c-4 3-8 3-13 1m5-3a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0Z',
  'M9 16a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Zm0 0c0-5-3-6-3-9 0-4 8-5 10 0 2 4-5 11-1 13 2 2 5 0 7-3',
  'M3 5q3 0 3 4v11M6 9q3-7 6-1v12m0-11q4-7 6-1v8q0 4 4 5M16 22c4-2 7-7 5-11-1-2-3-1-3 1',
  'M3 15h5a5 5 0 1 1 8 0h5M3 20h18',
  'M3 5q3 0 3 4v11M6 9q3-7 6-1v12m0-11q4-7 6-1v8q0 4 4 4m-3-3 3 3-3 2',
  'm4 20 16-16m-7 0h7v7M7 11l6 6',
  'M3 5c2 0 3 4 4 7L10 5c4-3 5 2 5 6v4c0 4-2 6-4 6m4-5c0-5 6-6 7-1 1 5-4 7-7 4',
  'm2 10 5-5 4 5 5-5 6 5M2 19l5-5 4 5 5-5 6 5',
  'M5 3c6 5 6 13 0 18M19 3c-6 5-6 13 0 18M3 12h18',
];

export const planetPaths = {
  Sun: 'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-8 0h.01',
  Moon: 'M15 3a9 9 0 1 0 6 15A9 9 0 0 1 15 3Z',
  Mercury: 'M7 2c0 3 2 4 5 4s5-1 5-4m0 9a5 5 0 1 1-10 0 5 5 0 1 1 10 0Zm-5 5v6m-3-3h6',
  Venus: 'M18 9a6 6 0 1 1-12 0 6 6 0 1 1 12 0Zm-6 6v7m-4-3h8',
  Mars: 'M15 14a6 6 0 1 1-12 0 6 6 0 1 1 12 0Zm-2-4 7-7m-6 0h6v6',
  Jupiter: 'M4 7c1-5 8-5 8 0 0 4-5 7-8 10h16m-4-13v18',
  Saturn: 'M8 2v15M4 6h8m-4 7c4-6 10-3 9 2-1 4-4 7 1 7',
  Uranus: 'M12 3v13m-7-8h14M5 4v8m14-8v8m-4 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  Neptune: 'M5 4v4c0 4 3 6 7 6s7-2 7-6V4m-17 3 3-3 3 3m8 0 3-3 3 3M12 3v19m-4-4h8',
  Pluto: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm-11 4q2 6 7 6t7-6m-7 6v5m-4-2h8',
};

/** @param {CanvasRenderingContext2D} ctx @param {string} path @param {number} x @param {number} y @param {number} size */
export function strokeSymbol(ctx, path, x, y, size) {
  ctx.save();
  ctx.translate(x - size / 2, y - size / 2);
  ctx.scale(size / 24, size / 24);
  ctx.strokeStyle = '#3d324b';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(path));
  ctx.restore();
}

/** 以 SVG 線條呈現星座或星體符號，避免 Unicode 字形在部分平台被畫成彩色 emoji。
 * @param {string} path @param {number} [size] */
export function symbolIcon(path, size = 18) {
  const ns = 'http://www.w3.org/2000/svg';
  const node = document.createElementNS(ns, 'svg');
  for (const [key, value] of Object.entries({ viewBox: '0 0 24 24', width: size, height: size, class: 'astro-symbol', 'aria-hidden': 'true' })) node.setAttribute(key, String(value));
  const line = document.createElementNS(ns, 'path');
  line.setAttribute('d', path);
  node.append(line);
  return node;
}
