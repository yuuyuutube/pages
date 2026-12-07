import { starBoard } from './engine.js';

export const stars = [
  { name: '一白水星', element: '水', image: '流水', text: '流水隨地勢轉折，常用來理解觀察、適應及連結。遇到變動時，可以想想自己會先留意哪些線索。' },
  { name: '二黑土星', element: '土', image: '田地', text: '田地承載並養育事物，常用來理解照料、分工及日常累積。重點在長期維持所需的節奏。' },
  { name: '三碧木星', element: '木', image: '春雷', text: '春雷有喚醒和啟動的取象，常讓人聯想到行動、直率和表達。可以觀察自己如何為一件事開頭。' },
  { name: '四綠木星', element: '木', image: '風', text: '風行各處、有傳遞的取象。常用來理解交流、協調及循序擴展的人際往來。' },
  { name: '五黃土星', element: '土', image: '中土', text: '居於九宮中央，常用來理解匯集、承擔和重新整理。可從自己如何在多方需求之間維持秩序來看。' },
  { name: '六白金星', element: '金', image: '天', text: '天有運行、秩序的取象，常用來理解原則、決斷及責任。可以觀察自己如何在行動前訂下準則。' },
  { name: '七赤金星', element: '金', image: '澤', text: '澤有潤養和喜悅的取象，常用來理解對話、分享及相聚的愉快。' },
  { name: '八白土星', element: '土', image: '山', text: '山有界線、停步與地勢高低的取象。常用來理解打好基礎、穩住立場和選擇轉折的時機。' },
  { name: '九紫火星', element: '火', image: '火光', text: '火光使事物顯明，常用來理解辨識、展現和審美。可以想想自己準備讓哪些事更容易被看見。' },
];

const homePalaces = new Map(starBoard(5).map((palace) => [palace.star, palace]));

/** @param {number} number */
export const star = (number) => stars[number - 1];

/** @param {number} number */
export const homeOf = (number) => homePalaces.get(number);

const offset = 9 * 60 * 60 * 1000;
/** @param {number} instant */
export const japanClock = (instant) => new Date(instant + offset).toISOString().slice(0, 19).replace('T', ' ');
