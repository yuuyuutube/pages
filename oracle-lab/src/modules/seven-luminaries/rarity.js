// 由 scripts/unit-rarity.mjs seven-luminaries 產生，請勿手改。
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
    "pattern:日月夾命": 82,
    "pattern:日月拱命": 91,
    "pattern:金水輔陽": 5784,
    "pattern:四星聚會": 2916,
    "pattern:五星聚會": 893,
    "pattern:天祿、天貴夾命": 142,
    "pattern:天祿、天貴三合拱命": 113,
    "pattern:天祿、天福夾命": 124,
    "pattern:天祿、天福三合拱命": 142,
    "pattern:命主得位": 2244,
    "narrow-mansion": 20
  },
  "histograms": {
    "in-palace": {
      "0": 3392,
      "1": 4089,
      "2": 1895,
      "3": 519,
      "4": 94,
      "5": 11
    },
    "in-mansion": {
      "0": 3322,
      "1": 4045,
      "2": 2005,
      "3": 573,
      "4": 52,
      "5": 2,
      "6": 1
    }
  }
};
