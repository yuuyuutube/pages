import { download } from '../../core/result-export.js';
import { button } from '../../ui/buttons.js';
import { openDialog } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { checkbox } from '../../ui/fields.js';
import { announce } from '../../ui/feedback.js';
import { glossary } from './knowledge.js';
import { flowMonths } from './periods.js';
import { solarTimeComparison } from './solar-time.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/contracts.js').ExportPrivacy} ExportPrivacy */
/** @typedef {import('./engine.js').BaziResult} BaziResult */
/** @typedef {ReturnType<import('./engine.js').flowYear>} Flow */
export const positions = /** @type {const} */ (['年柱', '月柱', '日柱', '時柱']);

/** @param {BaziResult} result @param {Profile} profile @param {ExportPrivacy} flags @param {Flow} year */
export function shareData(result, profile, flags, year) {
  const { original, normalized, ...record } = result;
  const details = {
    ...(flags.includeNickname && { nickname: profile.nickname }),
    ...(flags.includeBirthDate && { date: original.date, solarDate: normalized.solarDate, lunarDate: normalized.lunarDate }),
    ...(flags.includeBirthTime && { time: original.time }),
    ...(flags.includeBirthPlace && { place: original.place }),
    ...(flags.includeBirthTime && flags.includeBirthDate && flags.includeBirthPlace && { utcCandidates: normalized.utcCandidates }),
  };
  const zi = record.ruleset.id.endsWith('next-day') ? 'next' : 'same';
  // 小運的公曆年份和出生年一一對應，只在允許出生日期時保留。
  const minorCycles = record.data.minorCycles.map(({ year: minorYear, ...rest }) => flags.includeBirthDate ? { year: minorYear, ...rest } : rest);
  const solarTime = flags.includeBirthDate && flags.includeBirthTime && flags.includeBirthPlace
    ? solarTimeComparison(result, original.place.longitude, zi) : null;
  return {
    ...record, data: { ...record.data, minorCycles }, includedBirthDetails: details, flowYear: year,
    flowMonths: flowMonths(year.year, result).map(({ term, ganzhi, startBeijing, pillar, contacts }) => ({ term, ganzhi, startBeijing, tenGod: pillar.tenGod, contacts })),
    solarTime, glossary,
  };
}

/** @typedef {ReturnType<typeof shareData>} ShareData */

/** @param {ShareData} share */
export function markdown(share) {
  const { data, flowYear: year, ruleset, engine, calendar, warnings } = share;
  const terms = Object.entries(share.glossary).map(([term, definition]) => `- ${term}：${definition}`);
  const pillars = data.pillars.map((item, i) => {
    if (!item) return `- ${positions[i]}：${data.candidates[i].join('／') || '未確定'}`;
    return `- ${positions[i]}：${item.ganzhi}（${item.stemElement}／${item.branchElement}）；十神 ${item.tenGod ?? '未定'}；藏干 ${item.hidden.map((h) => [h.stem, h.tenGod].filter(Boolean).join(' ')).join('、')}；納音 ${item.nayin}；十二長生 ${item.phase ?? '未定'}`;
  });
  return [
    '# 八字探索', '', `- 引擎：${engine.id} ${engine.version} / Schema ${share.schemaVersion}`,
    `- 規則：${ruleset.id} ${ruleset.version}`, `- 曆法：${calendar.dataVersion}`, `- 完整度：${share.completeness}`,
    `- 年柱：${ruleset.year}；月柱：${ruleset.month}；日柱：${ruleset.day}`,
    `- 時間：${ruleset.clock}`, `- 大運：${ruleset.dayun}`, '',
    '## 經允許匯出的生辰欄位', '', '    ' + JSON.stringify(share.includedBirthDetails), '',
    '## 四柱', '', ...pillars, `- 日主：${data.dayMaster ?? '未確定'}`, '',
    '## 五行', '', data.counts.map(({element, count}) => `${element} ${count}`).join('、'), '',
    '## 關係與神煞', '',
    ...data.relations.map(({kind, positions: indices, chars}) => `- ${kind} ${chars}（${indices.map((i) => positions[i]).join('、')}）`),
    ...data.stars.map(({kind, positions: indices, branch}) => `- ${kind} ${branch}（${indices.map((i) => positions[i]).join('、')}）`), '',
    '## 大運與流年', '', `- 大運：${data.direction ?? '交運未確定'}（時刻為 UTC+8）`,
    ...data.cycles.map(({ ganzhi, startBeijing, endBeijing }) => `- ${ganzhi} ${startBeijing} ～ ${endBeijing}`),
    `- ${year.year} 立春年：${year.ganzhi}，${year.startBeijing} ～ ${year.endBeijing}（UTC+8）`,
    `- 該立春年重疊的大運：${year.cycles.join('、') || '未列入'}`,
    `- 小運：${data.minorCycles.map((item) => `${item.age} 歲 ${item.ganzhi}`).join('、') || '未列入'}`, '',
    '## 流月', '', ...share.flowMonths.map((month) => `- ${month.term}（${month.startBeijing} 起，UTC+8）${month.ganzhi}；十神 ${month.tenGod ?? '未定'}${month.contacts.length ? `；${month.contacts.map((c) => `${c.with}${c.chars}${c.kind}`).join('、')}` : ''}`), '',
    '## 進階神煞', '', ...data.advancedStars.map((star) => `- ${star.name}：${star.labels.join('、')}（${star.lookups.map((l) => `${l.basis}${l.char}查${l.targets.join('')}`).join('；')}）`), '',
    '## 旺衰、格局與調候（候選）', '', `- 口徑：${ruleset.analysis}`,
    ...(data.analysis.strength ? [`- 旺衰候選：${data.analysis.strength.verdict}，生扶 ${data.analysis.strength.score}%`] : []),
    ...(data.analysis.pattern ? [`- 格局候選：${data.analysis.pattern.name}（${data.analysis.pattern.basis}）`] : []),
    ...(data.analysis.climate ? [`- 調候：${data.analysis.climate.stems.join('、')}`] : []),
    ...(data.analysis.useful ? [`- 扶抑候選五行：${data.analysis.useful.support.map((item) => item.element).join('、') || '中和，無明顯偏向'}`] : []),
    ...(share.solarTime ? ['', '## 真太陽時對照', '', `- 鐘錶 ${share.solarTime.clock} → 真太陽時 ${share.solarTime.apparent}；時柱 ${share.solarTime.before.hour} → ${share.solarTime.after.hour}`] : []), '',
    '## 計算警告', '', ...warnings.map(({message}) => `- ${message}`), '', '## 術語', '', ...terms, '',
  ].join('\n');
}

/** @param {ShareData} share */
async function png(share) {
  const logicalWidth = 720;
  const lines = markdown(share).split('\n').slice(2, -Object.keys(glossary).length - 3);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('這個瀏覽器無法產生分享圖片。');
  canvas.width = logicalWidth * 2;
  ctx.font = '16px sans-serif';
  /** @type {{line:string, kind:number}[]} */
  const wrapped = [];
  for (const text of lines) {
    const kind = text.startsWith('# ') ? 2 : text.startsWith('## ') ? 1 : 0;
    let line = '';
    for (const char of text.replace(/^#{1,2} /, '')) {
      if (ctx.measureText(line + char).width > logicalWidth - 100) {
        wrapped.push({ line, kind });
        line = '';
      }
      line += char;
    }
    wrapped.push({ line, kind });
  }
  canvas.height = (248 + wrapped.length * 26) * 2;
  ctx.scale(2, 2);
  ctx.fillStyle = '#e8e4dc';
  ctx.fillRect(0, 0, logicalWidth, canvas.height / 2);
  ctx.fillStyle = '#fbfaf6';
  ctx.fillRect(16, 16, logicalWidth - 32, canvas.height / 2 - 32);
  ctx.fillStyle = '#0078bf';
  ctx.fillRect(16, 16, 6, canvas.height / 2 - 32);
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('八字探索', 48, 66);
  ctx.textAlign = 'right';
  ctx.font = '14px sans-serif';
  ctx.fillText('ORACLE LAB', logicalWidth - 48, 64);
  ctx.textAlign = 'left';
  share.data.pillars.forEach((pillar, i) => {
    const x = 48 + i * 158;
    ctx.fillStyle = i === 2 ? '#d4e7ed' : '#f7f4ee';
    ctx.fillRect(x, 91, 148, 94);
    ctx.fillStyle = '#6b6760';
    ctx.font = '14px sans-serif';
    ctx.fillText(positions[i], x + 14, 115);
    ctx.fillStyle = '#24221f';
    ctx.font = 'bold 25px sans-serif';
    ctx.fillText(pillar?.ganzhi ?? '未確定', x + 14, 151);
    if (pillar?.tenGod) {
      ctx.font = '12px sans-serif';
      ctx.fillText(pillar.tenGod, x + 14, 171);
    }
  });
  for (const [i, { line, kind }] of wrapped.entries()) {
    ctx.fillStyle = kind ? '#0078bf' : '#24221f';
    ctx.font = kind === 2 ? 'bold 26px sans-serif' : kind === 1 ? 'bold 18px sans-serif' : '16px sans-serif';
    ctx.fillText(line, 48, 222 + i * 26);
  }
  return await /** @type {Promise<Blob>} */ (new Promise((resolve, reject) =>
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('分享圖片產生失敗。')), 'image/png')));
}

/** @param {BaziResult} result @param {Profile} profile @param {Flow} year @param {AbortSignal} signal */
export function openExports(result, profile, year, signal) {
  const privacy = { includeNickname: false, includeBirthDate: false, includeBirthTime: false, includeBirthPlace: false };
  const flags = /** @type {const} */ ([
    ['includeNickname', '包含暱稱'], ['includeBirthDate', '包含出生日期'], ['includeBirthTime', '包含出生時間'], ['includeBirthPlace', '包含出生地'],
  ]);
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const topic = el('input', { type: 'text', maxlength: 120, placeholder: '想問的問題（選填）', 'aria-label': '想問的問題' });
  /** @type {Record<string, [string, string]>} */
  const formats = { png: ['PNG', '分享圖 PNG'], md: ['Markdown', 'Markdown'], json: ['JSON', 'JSON'], ai: ['複製 AI', '複製 AI 解盤資料'] };
  const tools = Object.entries(formats).map(([format, [label, name]]) => {
    const action = button(label, 'outline', async () => {
      const share = shareData(result, profile, privacy, year);
      error.hidden = true;
      try {
        if (format === 'ai') {
          const question = topic.value.trim();
          await navigator.clipboard.writeText(`請依下方既有排盤資料說明傳統八字規則，保留警告與未確定欄位，不要重算或編造命盤。區分規則與詮釋，勿作確定預言。\n${question ? '我的問題：' + question + '\n' : ''}\n${markdown(share)}`);
          announce('八字資料已複製。');
          dialog.close();
          return;
        }
        const payload = format === 'png' ? await png(share) : new Blob([format === 'md' ? markdown(share) : JSON.stringify(share, null, 2)],
          { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'application/json' });
        if (signal.aborted || !dialog.open) return;
        download(payload, `oracle-lab-bazi.${format}`);
        dialog.close();
        announce('八字資料打包好囉。');
      } catch (problem) {
        if (!dialog.open) return;
        error.textContent = problem instanceof Error ? problem.message : '這次匯出沒有完成。';
        error.hidden = false;
      }
    });
    action.setAttribute('aria-label', name);
    return action;
  });
  const dialog = openDialog({ title: '匯出八字', signal, content: el('div', { class: 'dialog-body bazi-export' },
    ...flags.map(([key, label]) => checkbox(label, false, (checked) => { privacy[key] = checked; })),
    el('label', { class: 'field' }, topic), error, el('div', { class: 'inline-tools' }, ...tools)) });
}
