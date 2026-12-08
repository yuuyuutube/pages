// 由 scripts/unit-rarity.mjs numerology 產生，請勿手改。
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
    "master": 1088,
    "no-lines": 3926
  },
  "histograms": {
    "many-lines": {
      "0": 9579,
      "3": 375,
      "4": 38,
      "5": 8
    },
    "many-missing": {
      "0": 5139,
      "5": 3442,
      "6": 1261,
      "7": 158
    },
    "repeat": {
      "0": 6826,
      "3": 2623,
      "4": 485,
      "5": 63,
      "6": 3
    }
  }
};
