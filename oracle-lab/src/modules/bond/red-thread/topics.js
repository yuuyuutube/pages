/** @typedef {import('../../../core/contracts.js').RelationshipSignal} RelationshipSignal */

export const mappingVersion = '1.0.0';
export const topics = [
  { id: 'expression', label: '自我表達' },
  { id: 'communication', label: '溝通' },
  { id: 'affection', label: '情感' },
  { id: 'cooperation', label: '合作' },
  { id: 'difference', label: '差異' },
  { id: 'complement', label: '互補' },
  { id: 'autonomy', label: '自主與互動' },
  { id: 'challenge', label: '象徵性挑戰' },
  { id: 'cycles', label: '時間週期' },
];
const sharedLimit = '此映射只用於主題索引，不將不同體系的概念或解讀視為等價。';

/** @type {{ system: string; concept: string; topic: string; reason: string; matches: (signal: RelationshipSignal) => boolean }[]} */
const mappings = [
  { system: '西洋占星', concept: '太陽接觸', topic: 'expression',
    reason: '沿用星體知識庫的太陽主題，從核心認同與表達的角度閱讀這筆星位互動。',
    matches: (signal) => signal.elements.some(({ key }) => key === 'point.Sun') },
  { system: '紫微斗數', concept: '命宮地支與宮位落點', topic: 'expression',
    reason: '命宮以自我特質為觀察入口，地支與落點只提供盤面對照。',
    matches: ({ id }) => id === 'ziwei:soul-position' || id.endsWith(':soul') },
  { system: '西洋占星', concept: '水星接觸', topic: 'communication',
    reason: '水星在原體系的知識描述涉及思考與傳遞資訊。',
    matches: ({ topics }) => topics.includes('communication') },
  { system: '西洋占星', concept: '月亮、金星或火星接觸', topic: 'affection',
    reason: '把感受、價值偏好與行動力相關的星體集中，保留星體各自的象徵。',
    matches: ({ topics }) => topics.includes('affection') },
  { system: '紫微斗數', concept: '夫妻宮同主星', topic: 'affection',
    reason: '夫妻宮提供傳統親密關係的觀察入口，同主星只描述星曜重合。',
    matches: ({ id, topics }) => id.startsWith('ziwei:shared:') && topics.includes('affection') },
  { system: '印度占星', concept: 'Ashtakoota 婚配查表', topic: 'affection',
    reason: '八項月宿／月座查表源於傳統婚配，保留項目原分與文化限制。',
    matches: ({ id }) => id.startsWith('vedic:') },
  { system: 'Dreamspell', concept: '類比圖騰的支持', topic: 'cooperation',
    reason: '沿用五方神諭對支持圖騰的原意，提供協力主題的象徵入口。',
    matches: ({ topics }) => topics.includes('cooperation') },
  { system: '人類圖', concept: '陪伴通道', topic: 'cooperation',
    reason: '兩方各自有完整的同一通道，可並列與其他體系不同的共同結構。',
    matches: ({ id }) => /:companionship(?::|$)/.test(id) },
  { system: '生命靈數', concept: '核心數字相異與九宮格共有', topic: 'difference',
    reason: '把數字是否重合獨立列為數值比較，可核對兩人的相同與差異。',
    matches: ({ id, direction }) => id === 'numerology:grid:shared' || (id === 'numerology:life-path' && direction === 'none') },
  { system: '八字', concept: '日主五行及雙向十神', topic: 'autonomy',
    reason: '兩個日主各為自己的參照，重視交換觀察者後的十神方向。',
    matches: ({ id }) => id === 'bazi:day-masters' || id.startsWith('bazi:ten-god:') },
  { system: '宿曜', concept: '三九的個別角色', topic: 'autonomy',
    reason: '相性分類相同時，兩人從各自本命宿順數仍可能得到不同角色。',
    matches: ({ direction }) => direction === 'a-to-b' || direction === 'b-to-a' },
  { system: '人類圖', concept: '電磁通道及合圖中心', topic: 'complement',
    reason: '兩邊閘門接成通道，或者合圖新增中心定義，屬盤面互補。',
    matches: ({ id }) => /:electromagnetic(?::|$)/.test(id) || id.startsWith('human-design:center:') },
  { system: '生命靈數', concept: '九宮格數字補位', topic: 'complement',
    reason: '一方有另一方缺少的數字，只表示九宮格存在方向性的補位。',
    matches: ({ id }) => id.startsWith('numerology:grid:fills:') },
  ...['生肖', '八字'].map((system) => ({
    system, concept: '干支沖刑害破', topic: 'challenge',
    reason: '引擎依地支組合判定沖、刑、害、破，保留各規則與成局限制。',
    matches: (/** @type {RelationshipSignal} */ { knowledge }) => knowledge.some((key) => /\.(clash|punishment|self-punishment|harm|break)$/.test(key)),
  })),
  { system: 'Dreamspell', concept: '對立圖騰', topic: 'challenge',
    reason: '挑戰是五方神諭中特定對立圖騰的名稱，原義留在證據中。',
    matches: ({ topics }) => topics.includes('friction') },
  { system: '生命靈數', concept: '個人年、個人月', topic: 'cycles',
    reason: '以同一研究日期比較雙方各自的歸約週期，保留固定差。',
    matches: ({ id }) => id === 'numerology:personal-year' || id === 'numerology:personal-month' },
  { system: 'Dreamspell', concept: '個人年 Kin', topic: 'cycles',
    reason: '以同一研究日期比較兩人的個人年與合盤 Kin，沿用 Dreamspell 的位移規則。',
    matches: ({ id }) => id === 'galactic:annual' },
];

/** @param {RelationshipSignal} signal @param {string[]} sources */
export function mapSignal(signal, sources) {
  return mappings.filter(({ system, matches }) => signal.system === system && matches(signal))
    .map(({ system, concept, topic, reason }) => ({
      system, concept, topic, reason, sources, knowledge: signal.knowledge,
      limits: [sharedLimit, ...signal.limitations],
    }));
}
