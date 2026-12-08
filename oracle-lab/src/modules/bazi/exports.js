import { placeLabel } from '../../core/places.js';
import { saveExport } from '../../core/result-export.js';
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

/** 依寬度斷行，不壓縮文字。 @param {CanvasRenderingContext2D} ctx @param {string} text @param {number} width */
function wrapText(ctx, text, width) {
  /** @type {string[]} */
  const lines = [];
  let line = '';
  for (const char of text) {
    if (line && ctx.measureText(line + char).width > width) {
      lines.push(line);
      line = '';
    }
    line += char;
  }
  if (line) lines.push(line);
  return lines;
}

const elementColors = /** @type {Record<string, string>} */ ({ 木: '#3f7a4f', 火: '#b4473a', 土: '#9a6b2f', 金: '#7c7468', 水: '#2f5f8f' });

/** 分享卡：四柱、五行、關係、大運流年與候選分析；生辰欄位只在使用者允許時列出。 @param {ShareData} share */
async function png(share) {
  const width = 720;
  const { data, flowYear: year } = share;
  const birth = share.includedBirthDetails;
  const permitted = [
    'nickname' in birth ? birth.nickname : null,
    'solarDate' in birth ? birth.solarDate : null,
    'time' in birth && birth.time?.precision !== 'unknown' ? birth.time?.value : null,
    'place' in birth ? placeLabel(birth.place) || null : null,
  ].filter(Boolean).join('  /  ');
  const relations = [
    ...data.relations.map(({ kind, chars }) => `${kind} ${chars}`),
    ...data.stars.map(({ kind, branch }) => `${kind} ${branch}`),
  ].join('、') || '四柱之間沒有列出的關係';
  const analysis = [
    data.analysis.strength ? `旺衰候選 ${data.analysis.strength.verdict}（生扶 ${data.analysis.strength.score}%）` : '',
    data.analysis.pattern ? `格局候選 ${data.analysis.pattern.name}` : '',
    data.analysis.climate ? `調候 ${data.analysis.climate.stems.join('、')}` : '',
    data.analysis.useful ? `扶抑候選 ${data.analysis.useful.support.map((item) => item.element).join('、') || '中和'}` : '',
  ].filter(Boolean).join('・');
  const cycles = data.cycles.map(({ ganzhi }) => ganzhi).join(' → ') || '交運未確定';
  const measure = document.createElement('canvas').getContext('2d');
  if (!measure) throw new Error('這個瀏覽器無法產生分享圖片。');
  /** @type {{ title: string; lines: string[] }[]} */
  const sections = [
    ['關係與神煞', relations],
    ['大運（' + (data.direction ?? '交運未確定') + '）', cycles],
    [`${year.year} 立春年`, `${year.ganzhi}・重疊大運 ${year.cycles.join('、') || '未列入'}`],
    ['旺衰、格局與調候（候選）', analysis || '資料不足，未列候選'],
  ].map(([title, body]) => {
    measure.font = '16px sans-serif';
    return { title, lines: wrapText(measure, body, width - 96) };
  });
  const height = 392 + sections.reduce((sum, { lines }) => sum + 34 + lines.length * 24 + 12, 0) + 48;
  const canvas = document.createElement('canvas');
  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('這個瀏覽器無法產生分享圖片。');
  ctx.scale(2, 2);
  ctx.fillStyle = '#e8e4dc';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#fbfaf6';
  ctx.fillRect(16, 16, width - 32, height - 32);
  ctx.fillStyle = '#0078bf';
  ctx.fillRect(16, 16, 6, height - 32);
  ctx.fillStyle = '#24221f';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('八字探索', 48, 66);
  ctx.textAlign = 'right';
  ctx.font = '14px sans-serif';
  ctx.fillText('ORACLE LAB', width - 48, 64);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#6b6760';
  ctx.font = '15px sans-serif';
  ctx.fillText(permitted || `日主 ${data.dayMaster ?? '未確定'}・${share.completeness === 'complete' ? '四柱齊全' : '時柱未定，列候選'}`, 48, 94);
  data.pillars.forEach((pillar, i) => {
    const x = 48 + i * 158;
    ctx.fillStyle = i === 2 ? '#d4e7ed' : '#f2eee6';
    ctx.fillRect(x, 112, 148, 150);
    ctx.fillStyle = '#6b6760';
    ctx.font = '14px sans-serif';
    ctx.fillText(positions[i] + (i === 2 ? '・日主' : ''), x + 14, 136);
    ctx.fillStyle = '#24221f';
    if (pillar) {
      ctx.font = 'bold 34px sans-serif';
      ctx.fillStyle = elementColors[pillar.stemElement] ?? '#24221f';
      ctx.fillText(pillar.ganzhi[0], x + 14, 180);
      ctx.fillStyle = elementColors[pillar.branchElement] ?? '#24221f';
      ctx.fillText(pillar.ganzhi[1], x + 54, 180);
      ctx.fillStyle = '#24221f';
      ctx.font = '13px sans-serif';
      ctx.fillText(`${pillar.tenGod ?? '日元'}・${pillar.nayin}`, x + 14, 206, 124);
      ctx.fillStyle = '#6b6760';
      ctx.fillText('藏 ' + pillar.hidden.map((h) => h.stem).join(''), x + 14, 228, 124);
      if (pillar.phase) ctx.fillText(pillar.phase, x + 14, 248, 124);
    } else {
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('未確定', x + 14, 180);
      ctx.font = '13px sans-serif';
      ctx.fillStyle = '#6b6760';
      ctx.fillText(`候選 ${data.candidates[i].length} 個`, x + 14, 206);
    }
  });
  ctx.font = 'bold 18px sans-serif';
  ctx.fillStyle = '#0078bf';
  ctx.fillText('五行', 48, 302);
  data.counts.forEach(({ element, count }, i) => {
    const x = 48 + i * 126;
    ctx.fillStyle = '#f2eee6';
    ctx.fillRect(x, 318, 116, 46);
    ctx.fillStyle = elementColors[element] ?? '#24221f';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(element, x + 14, 348);
    ctx.fillStyle = '#24221f';
    ctx.font = '20px sans-serif';
    ctx.fillText(String(count), x + 82, 348);
  });
  let y = 392;
  for (const { title, lines } of sections) {
    ctx.fillStyle = '#0078bf';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(title, 48, y + 18);
    y += 34;
    ctx.fillStyle = '#24221f';
    ctx.font = '16px sans-serif';
    for (const line of lines) {
      ctx.fillText(line, 48, y + 16);
      y += 24;
    }
    y += 12;
  }
  ctx.fillStyle = '#6b6760';
  ctx.font = '13px sans-serif';
  ctx.fillText(`${share.ruleset.id} ${share.ruleset.version}・${share.calendar.dataVersion}`, 48, height - 40, width - 96);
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
        await saveExport(payload, `oracle-lab-bazi.${format}`);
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
