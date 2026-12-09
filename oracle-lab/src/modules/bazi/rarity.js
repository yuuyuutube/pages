// 由 scripts/unit-rarity.mjs bazi 產生，請勿手改。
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
    "pattern:建祿格": 808,
    "pattern:月刃格": 465,
    "pattern:月令比劫": 565,
    "pattern:正官格": 1060,
    "pattern:七殺格": 1127,
    "pattern:正財格": 1090,
    "pattern:偏財格": 964,
    "pattern:正印格": 1030,
    "pattern:偏印格": 891,
    "pattern:食神格": 923,
    "pattern:傷官格": 1077,
    "relation:triad": 466,
    "relation:punish3": 244,
    "relation:stem-combo": 4638,
    "day:kuigang": 692,
    "day:blade": 454
  },
  "histograms": {
    "missing-elements": {
      "0": 3058,
      "1": 5207,
      "2": 1653,
      "3": 80,
      "4": 2
    },
    "shensha-count": {
      "0": 5,
      "1": 32,
      "2": 136,
      "3": 390,
      "4": 811,
      "5": 1216,
      "6": 1645,
      "7": 1710,
      "8": 1565,
      "9": 1170,
      "10": 786,
      "11": 357,
      "12": 131,
      "13": 35,
      "14": 8,
      "15": 3
    }
  }
};
