import { birthGridGraphic } from './birth-grid.js';
import { lineThemes } from './knowledge.js';

/** @typedef {import('./engine.js').NumerologyResult['grid']} Grid */
/** @typedef {import('./exports.js').Share} Share */

const fonts = 'system-ui, sans-serif';
const ink = '#3b302a';
const soft = '#685a51';
const violet = '#584968';

/** @param {CanvasRenderingContext2D} ctx @param {string} text @param {number} width */
function wrap(ctx, text, width) {
  const rows = [];
  let row = '';
  for (const character of text) {
    if (row && ctx.measureText(row + character).width > width) {
      rows.push(row);
      row = '';
    }
    row += character;
  }
  if (row) rows.push(row);
  return rows;
}

/** @param {CanvasRenderingContext2D} ctx @param {Grid} grid */
async function paintGrid(ctx, grid) {
  const { chart } = birthGridGraphic(grid);
  const svg = new XMLSerializer().serializeToString(chart);
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    ctx.drawImage(image, 40, 326, 244, 244);
  } finally {
    URL.revokeObjectURL(url);
  }
  ctx.fillStyle = violet;
  ctx.font = `650 20px ${fonts}`;
  ctx.fillText('九宮命盤', 40, 310);
  ctx.font = `650 16px ${fonts}`;
  ctx.fillText('缺數', 309, 348);
  ctx.fillText('完整連線', 309, 416);
  ctx.fillStyle = ink;
  ctx.font = `16px ${fonts}`;
  ctx.fillText(grid.missing.join('、'), 309, 375);
  if (grid.lines.length) {
    grid.lines.forEach((line, index) => ctx.fillText(`${line.join('–')}  ${lineThemes[line.join('-')].title}`, 309, 443 + index * 24));
  } else {
    ctx.fillText('這張命盤沒有完整連線', 309, 443);
  }
  ctx.fillStyle = soft;
  ctx.font = `13px ${fonts}`;
  ctx.fillText('一層外框代表出現一次。', 40, 590);
}

/** @param {Share} share @param {Grid} [grid] */
export async function numerologySharePng(share, grid) {
  const canvas = document.createElement('canvas');
  const width = 600;
  const scale = 2;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('瀏覽器暫時無法產生分享圖。');
  const { nickname, solar, time, place } = share.includedBirthDetails;
  const details = [nickname, solar, time && time.precision !== 'unknown' ? time.value : '',
    place ? [place.country, place.city].filter(Boolean).join(' ') : ''].filter(Boolean);
  ctx.font = `14px ${fonts}`;
  const detailRows = wrap(ctx, details.join('　/　'), 520);
  const cycleY = grid ? 608 : 292;
  const height = cycleY + 84 + detailRows.length * 21;
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.scale(scale, scale);

  ctx.fillStyle = '#e8e4dc';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#fbfaf6';
  ctx.fillRect(13, 13, width - 26, height - 26);
  ctx.fillStyle = ink;
  ctx.font = `750 29px ${fonts}`;
  ctx.fillText('生命靈數', 40, 63);
  ctx.textAlign = 'right';
  ctx.font = `650 13px ${fonts}`;
  ctx.fillText('ORACLE LAB', 560, 62);
  ctx.textAlign = 'start';

  ctx.fillStyle = '#f3edf4';
  ctx.fillRect(40, 90, 520, 181);
  ctx.strokeStyle = '#ddd2df';
  ctx.beginPath();
  ctx.moveTo(182, 110);
  ctx.lineTo(182, 251);
  ctx.stroke();
  ctx.fillStyle = violet;
  ctx.font = `650 15px ${fonts}`;
  ctx.fillText(share.lifePath.master ? '生命數 · 主數' : '生命數', 60, 125);
  ctx.font = `750 69px ${fonts}`;
  ctx.fillText(String(share.lifePath.value), 57, 197);
  ctx.beginPath();
  ctx.arc(67, 234, 6, 0, Math.PI * 2);
  ctx.fillStyle = share.lifePath.color.hex;
  ctx.fill();
  ctx.strokeStyle = soft;
  ctx.stroke();
  ctx.fillStyle = soft;
  ctx.font = `14px ${fonts}`;
  ctx.fillText(`代表色 ${share.lifePath.color.name}`, 80, 239);
  ctx.fillStyle = violet;
  ctx.font = `700 26px ${fonts}`;
  ctx.fillText(share.lifePath.title, 208, 151);
  ctx.fillStyle = ink;
  ctx.font = `19px ${fonts}`;
  const summary = `${share.lifePath.strengths.split('。')[0]}。`;
  wrap(ctx, summary, 326).forEach((row, i) => ctx.fillText(row, 208, 190 + i * 28));

  if (grid) await paintGrid(ctx, grid);
  ctx.fillStyle = '#eeece1';
  ctx.fillRect(40, cycleY, 520, 49);
  ctx.fillStyle = soft;
  ctx.font = `14px ${fonts}`;
  ctx.fillText(`${share.year} 年 ${share.month} 月`, 53, cycleY + 30);
  ctx.fillStyle = violet;
  ctx.font = `650 17px ${fonts}`;
  ctx.fillText(`個人年 ${share.personalYear.value}`, 284, cycleY + 31);
  ctx.fillText(`個人月 ${share.personalMonth.value}`, 427, cycleY + 31);
  ctx.fillStyle = soft;
  ctx.font = `14px ${fonts}`;
  detailRows.forEach((row, i) => ctx.fillText(row, 40, cycleY + 72 + i * 21));

  return /** @type {Promise<Blob>} */ (new Promise((resolve, reject) =>
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('無法建立分享 PNG。')), 'image/png')));
}
