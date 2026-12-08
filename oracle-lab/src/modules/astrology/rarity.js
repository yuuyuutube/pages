// 由 scripts/unit-rarity.mjs astrology 產生，請勿手改。
/** @type {import('../../core/rarity.js').RarityTable} */
export const rarityTable = {
  "version": "1.0.0",
  "pairs": 10000,
  "seed": 20261208,
  "range": [
    "1950-01-01",
    "2009-12-31"
  ],
  "note": "1950-01-01～2009-12-31 均勻抽取生日，出生時間在一天內均勻抽取，地點固定臺北，傳統排盤參數隨機。只統計確定的結果。",
  "counts": {
    "grand-trine": 725,
    "t-square": 2832,
    "grand-cross": 89,
    "element-missing": 2149,
    "mode-missing": 466,
    "rising-sun": 941
  },
  "histograms": {
    "stellium": {
      "0": 3179,
      "3": 4705,
      "4": 1729,
      "5": 331,
      "6": 50,
      "7": 6
    },
    "retrograde": {
      "0": 5610,
      "3": 2168,
      "4": 1513,
      "5": 566,
      "6": 141,
      "7": 2
    }
  }
};
