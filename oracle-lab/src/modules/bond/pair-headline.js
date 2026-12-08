import { headlineCard } from '../../ui/highlights.js';

/** @typedef {import('../../ui/highlights.js').Fact} Fact */

/** 緣分篇各應用的一句話抬頭：結果最上方的一張卡，只陳述事實（傳統定義、計數或抽樣比例），不下判詞。
 * @param {{ lead: string | Node; facts?: Fact[]; className?: string }} options */
export function pairHeadline({ lead, facts = [], className = '' }) {
  return headlineCard({ title: '這對組合', lead, facts, className: `pair-headline ${className}`.trim() });
}
