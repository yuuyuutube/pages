/** 生命靈數亮點：只列可計數的結構，罕見度來自 scripts/unit-rarity.mjs 的抽樣。
 * 出生年代會改變數字分布，抽樣範圍見 core/rarity.js 的 samplingRange。 */
import { calculateNumerology } from './engine.js';
import { gridSummary } from './cycles.js';

/** @typedef {import('./engine.js').NumerologyResult} NumerologyResult */
/** @typedef {import('../../core/rarity.js').Detector<NumerologyResult>} Detector */

export const highlightVersion = '1.0.0';

/** @type {Detector[]} */
export const detectors = [
  { id: 'master', name: '生命數為主數', mode: 'flag', find: ({ lifePath }) =>
    lifePath.master ? { title: `生命數 ${lifePath.value}，歸約途中保留主數`, value: lifePath.value } : null },
  { id: 'no-lines', name: '九宮格沒有連線', mode: 'flag', find: ({ grid }) =>
    grid.lines.length ? null : { title: '八組橫、直、斜線都沒有湊齊三格', value: 0 } },
  { id: 'many-lines', name: '九宮格連線 3 條以上', mode: 'at-least', find: ({ grid }) =>
    grid.lines.length >= 3 ? { title: `完整連線 ${grid.lines.length} 條`, value: grid.lines.length } : null },
  { id: 'many-missing', name: '缺數 5 個以上', mode: 'at-least', find: ({ grid }) =>
    grid.missing.length >= 5 ? { title: `缺 ${grid.missing.join('、')}，共 ${grid.missing.length} 個`, value: grid.missing.length } : null },
  { id: 'repeat', name: '同一數字出現 3 次以上', mode: 'at-least', find: ({ grid }) => {
    const { most, mostDigits } = gridSummary(grid);
    return most >= 3 ? { title: `${mostDigits.join('、')} 出現 ${most} 次`, value: most } : null;
  } },
];

/** 抽樣用：只依公曆生日計算，查詢年月不影響偵測結果。 @param {import('../../core/contracts.js').Profile} profile */
export const sampleChart = (profile) => calculateNumerology(profile.birth.date, 2026, 1);
