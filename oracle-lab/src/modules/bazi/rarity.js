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
    "pattern:建祿格": 809,
    "pattern:月刃格": 463,
    "pattern:月令比劫": 568,
    "pattern:正官格": 1067,
    "pattern:七殺格": 1118,
    "pattern:正財格": 1090,
    "pattern:偏財格": 968,
    "pattern:正印格": 1027,
    "pattern:偏印格": 886,
    "pattern:食神格": 923,
    "pattern:傷官格": 1081,
    "relation:triad": 471,
    "relation:punish3": 243,
    "relation:stem-combo": 4652,
    "day:kuigang": 694,
    "day:blade": 458
  },
  "histograms": {
    "missing-elements": {
      "0": 3065,
      "1": 5189,
      "2": 1660,
      "3": 84,
      "4": 2
    },
    "shensha-count": {
      "0": 5,
      "1": 34,
      "2": 136,
      "3": 400,
      "4": 814,
      "5": 1199,
      "6": 1638,
      "7": 1706,
      "8": 1579,
      "9": 1167,
      "10": 789,
      "11": 352,
      "12": 135,
      "13": 35,
      "14": 8,
      "15": 3
    }
  }
};
