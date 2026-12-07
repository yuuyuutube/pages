import { circle } from '../../core/astronomy.js';

export const vargas = /** @type {const} */ ({
  1: ['D1 本命盤', '從整體命盤看性格、生活領域與九曜的落點。'],
  2: ['D2 二分盤', 'Hora。以日、月兩半讀資源和物質支持。'],
  3: ['D3 三分盤', 'Drekkana。傳統用於手足、同輩與採取行動的方式。'],
  4: ['D4 四分盤', 'Chaturthamsha。傳統看居所、資產及安身的條件。'],
  7: ['D7 七分盤', 'Saptamsha。傳統看子女、後輩、照料與傳承。'],
  9: ['D9 九分盤', 'Navamsha。配合 D1 閱讀星曜在分盤的表現，以及伴侶與長期承諾。'],
  10: ['D10 十分盤', 'Dashamsha。傳統看職務、工作表現與對外承擔的角色。'],
  12: ['D12 十二分盤', 'Dwadashamsha。傳統看父母、祖輩與家庭傳承。'],
  16: ['D16 十六分盤', 'Shodashamsha。傳統看移動工具、生活的舒適與便利。'],
  20: ['D20 二十分盤', 'Vimshamsha。傳統看宗教、信念、修習與內在實踐。'],
  24: ['D24 二十四分盤', 'Chaturvimshamsha。傳統看知識、學習和技藝。'],
  27: ['D27 二十七分盤', 'Bhamsha。傳統用來參考能力與支撐。'],
  30: ['D30 三十分盤', 'Trimshamsha。採五個不等長區段，傳統用來辨識阻力與盲點。'],
  40: ['D40 四十分盤', 'Khavedamsha。傳統用來參考較細的家族及經驗脈絡。'],
  45: ['D45 四十五分盤', 'Akshavedamsha。傳統用來參考行事原則與性格細節。'],
  60: ['D60 六十分盤', 'Shashtyamsha。每格只有半度，特別容易受生時誤差影響。'],
});

/** @typedef {keyof typeof vargas} Varga */

const modality = [0, 4, 8];
const trimshamsha = [
  { ends: [5, 10, 18, 25, 30], signs: [0, 10, 8, 2, 6] },
  { ends: [5, 12, 20, 25, 30], signs: [1, 5, 11, 9, 7] },
];

/** @param {number} longitude @param {Varga} division */
export function vargaSign(longitude, division) {
  const normalized = longitude >= 0 && longitude < 360 ? longitude : circle(longitude);
  const sign = Math.floor(normalized / 30);
  const degree = normalized - sign * 30;
  const parity = sign % 2;
  const part = Math.floor(degree * division / 30);
  switch (division) {
    case 1: return sign;
    case 2: return (parity + part) % 2 === 0 ? 4 : 3;
    case 3: return (sign + part * 4) % 12;
    case 4: return (sign + part * 3) % 12;
    case 7: return (sign + parity * 6 + part) % 12;
    case 9: return Math.floor(normalized * 3 / 10) % 12;
    case 10: return (sign + parity * 8 + part) % 12;
    case 12:
    case 60: return (sign + part) % 12;
    case 16:
    case 45: return (modality[sign % 3] + part) % 12;
    case 20: return ([0, 8, 4][sign % 3] + part) % 12;
    case 24: return (4 - parity + part) % 12;
    case 27: return (sign % 4 * 3 + part) % 12;
    case 30: {
      const group = trimshamsha[parity];
      return group.signs[group.ends.findIndex((end) => degree < end)];
    }
    case 40: return (parity * 6 + part) % 12;
  }
}

/** @param {Varga} division */
export function vargaWidth(division) {
  return division === 30 ? '5°、5°、8°、7°、5°（偶數星座反序）' : (30 / division).toFixed(5).replace(/\.?0+$/, '') + '°';
}
