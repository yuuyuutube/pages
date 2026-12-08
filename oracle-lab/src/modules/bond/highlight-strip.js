import { highlightCeiling, rarityOf } from '../../core/rarity.js';
import { highlightSection, rarityFootnote } from '../../ui/highlights.js';
import { detectors, highlightVersion } from './red-thread/highlights.js';
import { rarityTable } from './red-thread/rarity.js';

/** @typedef {import('../../core/contracts.js').RelationshipResult} RelationshipResult */

/** 單一合盤頁的亮點條：沿用紅線研究所的偵測器與抽樣表，同一體系可列多則。
 * 抽樣只在各體系的預設口徑進行；目前設定不是預設口徑時，傳入 isDefault=false，只說明不顯示罕見度。
 * @param {{ systemId: string; result: RelationshipResult | null; isDefault: boolean; onShow?: (signalId: string) => void; limit?: number }} options */
export function pairHighlightStrip({ systemId, result, isDefault, onShow, limit = 3 }) {
  const footnote = rarityFootnote(highlightVersion, rarityTable.pairs, rarityTable.note, '對');
  if (!isDefault) {
    return highlightSection({ title: '這對組合的亮點', items: [], footnote,
      empty: '罕見度只依預設口徑抽樣。目前切換到其他口徑，暫不顯示罕見度。', className: 'pair-highlights' });
  }
  const study = /** @type {any} */ ({ systems: [{ id: systemId, variants: [{ name: '', result }] }] });
  const items = rarityTable.version !== highlightVersion || !result ? [] : detectors
    .filter((detector) => detector.systemId === systemId)
    .flatMap((detector) => {
      const hit = detector.find(study);
      return hit ? [{ detector, hit, rarity: rarityOf(detector, hit, rarityTable) }] : [];
    })
    .filter(({ rarity }) => rarity.rate <= highlightCeiling)
    .sort((x, y) => x.rarity.rate - y.rarity.rate)
    .slice(0, limit)
    .map(({ detector, hit, rarity }) => ({ name: detector.name, title: hit.title, rarity,
      onShow: onShow ? () => onShow(hit.signalId) : undefined }));
  return highlightSection({ title: '這對組合的亮點', items, footnote, unit: '對', className: 'pair-highlights',
    empty: '這對組合沒有抽樣比例低於 35% 的結構。' });
}
