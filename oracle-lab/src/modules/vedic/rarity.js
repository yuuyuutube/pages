// 由 scripts/unit-rarity.mjs vedic 產生，請勿手改。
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
    "yoga:raja": 9730,
    "yoga:dhana": 8302,
    "yoga:gajakesari": 3344,
    "yoga:budha": 5086,
    "yoga:chandra": 835,
    "yoga:yogakaraka": 5015,
    "yoga:viparita": 4119,
    "yoga:neecha": 2778,
    "yoga:kemadruma": 151,
    "yoga:Mars": 699,
    "yoga:Mercury": 567,
    "yoga:Jupiter": 843,
    "yoga:Venus": 907,
    "yoga:Saturn": 881,
    "rising-vargottama": 1027
  },
  "histograms": {
    "yoga-count": {
      "0": 4,
      "1": 81,
      "2": 680,
      "3": 1923,
      "4": 2911,
      "5": 2617,
      "6": 1266,
      "7": 427,
      "8": 86,
      "9": 5
    },
    "vargottama": {
      "0": 3897,
      "1": 3456,
      "2": 1734,
      "3": 695,
      "4": 183,
      "5": 31,
      "6": 4
    },
    "dignity:入旺": {
      "0": 5460,
      "1": 3395,
      "2": 965,
      "3": 150,
      "4": 27,
      "5": 3
    },
    "dignity:落陷": {
      "0": 5416,
      "1": 3541,
      "2": 889,
      "3": 141,
      "4": 13
    },
    "dignity:自守": {
      "0": 3320,
      "1": 4160,
      "2": 1941,
      "3": 466,
      "4": 100,
      "5": 13
    }
  }
};
