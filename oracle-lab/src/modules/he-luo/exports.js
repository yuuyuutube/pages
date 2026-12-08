import { placeLabel } from '../../core/places.js';
import { saveExport } from '../../core/result-export.js';
import { button } from '../../ui/buttons.js';
import { openDialog } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { checkbox, field } from '../../ui/fields.js';
import { announce } from '../../ui/feedback.js';
import { parameterLabels } from './engine.js';
import { describeHexagram, isYang, lineName } from './hexagrams.js';

/** @typedef {ReturnType<typeof import('./engine.js').calculateHeLuo>} Result */
/** @typedef {Result['data']['candidates'][number]} Chart */
/** @typedef {Chart['periods'][number]['years'][number]} Year */
/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/contracts.js').ExportPrivacy} Privacy */

/** @param {Chart['earlier']} item */
function chartSummary({ fullName, bits, number, origin, reading }) {
  return { name: fullName, number, bits, origin: lineName(bits, origin), originIndex: origin, reading };
}

/** @param {Result} result @param {number} active @param {Year} annual @param {Profile} profile @param {Privacy} privacy */
export function makeHeLuoShare(result, active, annual, profile, privacy) {
  const { original, normalized, data, ...metadata } = result;
  const chart = data.candidates[active];
  const cycle = chart.periods.find(({ years }) => years.some(({ year }) => year === annual.year));
  const year = describeHexagram(annual.bits);
  return { ...metadata, candidate: active + 1, candidateCount: data.candidates.length,
    timeBasis: normalized.timeBasis, zi: normalized.zi, supreme: { enabled: normalized.supreme, applied: chart.supremeApplied },
    parameter: parameterLabels[chart.parameter],
    includedBirthDetails: {
      ...(privacy.includeNickname ? { nickname: profile.nickname } : {}),
      ...(privacy.includeBirthDate ? { date: original.date, solarDate: normalized.solarDate, lunarDate: normalized.lunarDate } : {}),
      ...(privacy.includeBirthTime ? { time: original.time } : {}),
      ...(privacy.includeBirthPlace ? { place: original.place } : {}),
    },
    ...(privacy.includeBirthDate && privacy.includeBirthTime ? { pillars: chart.values.map(({ name }) => name) } : {}),
    earlier: chartSummary(chart.earlier), later: chartSummary(chart.later),
    periods: chart.periods.map(({ stage, line, firstAge, lastAge }) => ({
      stage: stage === 0 ? '先天' : '後天', line: lineName(stage === 0 ? chart.earlier.bits : chart.later.bits, line), firstAge, lastAge,
    })),
    selected: { age: annual.age, stage: cycle?.stage === 0 ? '先天' : '後天', name: year.fullName,
      line: lineName(annual.bits, annual.line), changed: annual.changed !== null, reading: year.reading,
      ...(privacy.includeBirthDate ? { year: annual.year, ganzhi: annual.ganzhi } : {}) },
  };
}

/** @typedef {ReturnType<typeof makeHeLuoShare>} Share */

/** @param {Share} share */
function markdown(share) {
  const { earlier, later, selected, ruleset, includedBirthDetails } = share;
  return ['# 河洛理數', '', `候選 ${share.candidate} / ${share.candidateCount} · ${share.parameter} · ${share.timeBasis}`,
    `排盤規則 ${ruleset.id} ${ruleset.version} · ${share.zi === 'same' ? '午夜換日' : '23:00 換日'}`,
    '', ruleset.calendar, ruleset.numbers,
    share.supreme.applied ? '後天卦採坎、屯、蹇至尊卦月令另法：只反轉元堂爻。' : ruleset.change,
    ...(share.supreme.enabled && !share.supreme.applied ? ['已開啟至尊卦另法，本盤未命中。'] : []), ruleset.cycles,
    '', `- 先天卦 ${earlier.name} · 元堂 ${earlier.origin} · ${earlier.reading}`,
    `- 後天卦 ${later.name} · 元堂 ${later.origin} · ${later.reading}`,
    '', '## 大運', '',
    ...share.periods.map(({ stage, line, firstAge, lastAge }) => `- ${stage} ${line} · 虛歲 ${firstAge}–${lastAge}`),
    '', '## 所選流年', '',
    `虛歲 ${selected.age}${selected.year === undefined ? '' : ' · ' + selected.year + '節年 · ' + selected.ganzhi} · ${selected.name} · ${selected.line} · ${selected.reading}`,
    '', '## 經允許匯出的生辰資料', '', '    ' + JSON.stringify(includedBirthDetails),
    ...(share.pillars ? ['- 四柱 ' + share.pillars.join(' · ')] : []),
    '', ...share.warnings.map(({ message }) => '- ' + message), '', '## 參考資料', '', ...ruleset.sources, '',
  ].join('\n');
}

/** @param {Share} share */
function png(share) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 920;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('這個瀏覽器無法產生圖片。');
  ctx.fillStyle = '#e5e0d8';
  ctx.fillRect(0, 0, 1200, 920);
  ctx.fillStyle = '#f9f7f0';
  ctx.fillRect(27, 27, 1146, 866);
  ctx.fillStyle = '#253a3a';
  ctx.font = 'bold 61px sans-serif';
  ctx.fillText('河洛理數', 78, 118);
  ctx.font = 'bold 25px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('ORACLE LAB', 1120, 106);
  ctx.textAlign = 'start';
  [share.earlier, share.later].forEach(({ name, bits, origin, originIndex }, index) => {
    const x = 78 + index * 528;
    ctx.fillStyle = index === 0 ? '#dfebe6' : '#eee3d7';
    ctx.fillRect(x, 170, 516, 510);
    ctx.fillStyle = '#253a3a';
    ctx.font = '27px sans-serif';
    ctx.fillText(index === 0 ? '先天卦' : '後天卦', x + 34, 227);
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText(name, x + 34, 292);
    for (let line = 5; line >= 0; line--) {
      const y = 333 + (5 - line) * 42;
      ctx.fillStyle = line === originIndex ? '#905a3e' : '#355151';
      if (isYang(bits, line)) ctx.fillRect(x + 34, y, 301, 12);
      else {
        ctx.fillRect(x + 34, y, 134, 12);
        ctx.fillRect(x + 201, y, 134, 12);
      }
      ctx.font = '24px sans-serif';
      ctx.fillText(lineName(bits, line), x + 365, y + 14);
    }
    ctx.fillStyle = '#5c4c40';
    ctx.font = '26px sans-serif';
    ctx.fillText('元堂 ' + origin, x + 34, 636);
  });
  const { selected, includedBirthDetails: details } = share;
  ctx.fillStyle = '#253a3a';
  ctx.font = '32px sans-serif';
  ctx.fillText(`流年 · 虛歲 ${selected.age} · ${selected.name} ${selected.line}${selected.year === undefined ? '' : ' · ' + selected.year + ' 節年'}`, 78, 751, 1040);
  ctx.font = '23px sans-serif';
  ctx.fillText(selected.reading, 78, 792, 1040);
  const parts = [details.nickname, details.solarDate, details.time?.precision === 'unknown' ? '時間不詳' : details.time?.value,
    placeLabel(details.place)].filter(Boolean);
  ctx.fillText(parts.join('　·　') || '陽爻九年 · 陰爻六年', 78, 854, 1040);
  return /** @type {Promise<Blob>} */ (new Promise((resolve, reject) =>
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('分享圖片產生失敗。')), 'image/png')));
}

/** @param {Result} result @param {number} active @param {Year} annual @param {Profile} person @param {AbortSignal} signal */
export function openHeLuoExport(result, active, annual, person, signal) {
  const privacy = { includeNickname: false, includeBirthDate: false, includeBirthTime: false, includeBirthPlace: false };
  const choices = /** @type {const} */ ([
    ['includeNickname', '包含暱稱'], ['includeBirthDate', '包含出生日期'], ['includeBirthTime', '包含出生時間'], ['includeBirthPlace', '包含出生地'],
  ]);
  const formats = /** @type {const} */ ([
    ['png', '分享圖 PNG'], ['md', 'Markdown'], ['json', 'JSON'], ['ai', '複製 AI 解盤資料'],
  ]);
  const topic = field('想問的問題', { type: 'text', maxlength: 120 });
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const actions = formats.map(([format, label]) => {
    const control = button(label, 'outline', async () => {
      error.hidden = true;
      control.disabled = true;
      try {
        const share = makeHeLuoShare(result, active, annual, person, privacy);
        if (format === 'ai') {
          const question = topic.input.value.trim();
          await navigator.clipboard.writeText('請依下方河洛理數排盤說明先天卦、後天卦、元堂和所選流年的傳統取象，保留所用排法及候選條件。'
            + (question ? '\n我的問題：' + question : '') + '\n\n' + markdown(share));
        } else {
          const payload = format === 'png' ? await png(share) : new Blob(
            [format === 'md' ? markdown(share) : JSON.stringify(share, null, 2)],
            { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'application/json' });
          if (signal.aborted || !dialog.open) return;
          await saveExport(payload, `oracle-lab-he-luo.${format}`);
        }
        if (!dialog.open) return;
        dialog.close();
        announce(format === 'ai' ? '河洛解盤資料已複製。' : '河洛理數資料已匯出。');
      } catch (issue) {
        if (!dialog.open) return;
        error.textContent = issue instanceof Error ? issue.message : '匯出未完成，請再試一次。';
        error.hidden = false;
      } finally {
        control.disabled = false;
      }
    });
    return control;
  });
  const dialog = openDialog({ title: '匯出河洛理數', signal, content: el('div', { class: 'dialog-body heluo-export' },
    ...choices.map(([key, label]) => checkbox(label, false, (checked) => { privacy[key] = checked; })),
    topic.node, error, el('div', { class: 'inline-tools' }, ...actions)) });
}
