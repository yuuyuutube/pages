// 由 scripts/unit-rarity.mjs directions 產生，請勿手改。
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
    "gua:坎": 1165,
    "gua:艮": 1525,
    "gua:震": 1183,
    "gua:巽": 1133,
    "gua:離": 1099,
    "gua:坤": 1774,
    "gua:兌": 1016,
    "gua:乾": 1105,
    "five-lodged": 1164,
    "group:east": 4580,
    "group:west": 5420
  },
  "histograms": {}
};
