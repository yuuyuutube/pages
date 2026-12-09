// 商品清單（C01 前端暫存版）。C03 起改由後端提供並驗證；前端這份只用於顯示，價格不被信任。

/** @typedef {{ ok: true } | { ok: false; reason: string }} Eligibility */
/** @typedef {{ id: string; unit: string; name: string; summary: string; topics: string[]; scale: string; language: string;
 *   delivery: string; priceTwd: number; testPrice: boolean; enabled: boolean; profiles: number; schema: string;
 *   promptVersion: string; templateVersion: string; check: (result: any) => Eligibility }} Product */

/** @type {Product[]} */
export const products = [
  {
    id: 'bazi-natal', unit: 'bazi', name: '八字本命解盤報告',
    summary: '依你的四柱、十神、五行與大運，整理成一份可以慢慢讀的本命解說。',
    topics: ['日主與命盤結構', '十神與五行分布', '月令格局候選與其依據', '干支關係', '大運的階段主題'],
    scale: '約 15–25 頁 A4（實際頁數依命盤內容而定）',
    language: '繁體中文', delivery: 'PDF 檔，以 Email 寄送',
    priceTwd: 1, testPrice: true, enabled: true, profiles: 1,
    schema: 'bazi-share@1', promptVersion: 'draft', templateVersion: 'draft',
    check(result) {
      const candidates = /** @type {string[][]} */ (result?.data?.candidates ?? []);
      if (candidates.length !== 4 || candidates.some((list) => list.length !== 1)) {
        return { ok: false, reason: '需要四柱都確定才能製作報告。請在生辰卡填寫確切出生時間。' };
      }
      if (!result?.data?.cycles?.length) {
        return { ok: false, reason: '需要大運資料才能製作報告。請在生辰卡選擇傳統排盤參數。' };
      }
      return { ok: true };
    },
  },
];

/** @param {string} id */
export const productById = (id) => products.find((product) => product.id === id) ?? null;

/** @param {number} value */
export const priceLabel = (value) => `NT$ ${value.toLocaleString('en-US')}`;
