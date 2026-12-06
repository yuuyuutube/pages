import { copy } from '../../app/copy.js';
import { profileTags } from '../../core/profile-tags.js';
import { validateBirth } from '../../core/profiles-model.js';
import { button, iconButton } from '../../ui/buttons.js';
import { dateField, timeField } from '../../ui/calendar-fields.js';
import { openDialog } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { checkbox, field, picker, segments } from '../../ui/fields.js';
import { announce } from '../../ui/feedback.js';
import { speech } from '../../ui/npc.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/profiles-store.js').ProfileStore} ProfileStore */

/** @param {ProfileStore} store @param {AbortSignal} signal @param {Profile} [profile] @param {HTMLElement | (() => HTMLElement | null)} [returnFocus] */
export function editProfile(store, signal, profile, returnFocus) {
  const setup = new AbortController();
  const birth = profile?.birth;
  const savedLunar = birth?.date.calendar === 'lunar' ? birth.date : null;
  let calendar = birth?.date.calendar ?? 'gregorian';
  let precision = birth?.time.precision ?? 'exact';
  let traditionalParameter = birth?.traditionalParameter ?? '';
  let leap = savedLunar?.leap ?? false;

  const tags = new Set(profile?.tags);
  const tagGroup = el('div', { class: 'profile-tag-options', role: 'group', 'aria-label': '人物標籤' });
  for (const { value, label } of profileTags) {
    const toggle = iconButton(value, label, () => {
      if (tags.has(value)) tags.delete(value);
      else tags.add(value);
      toggle.setAttribute('aria-pressed', String(tags.has(value)));
    });
    toggle.setAttribute('aria-pressed', String(tags.has(value)));
    tagGroup.append(toggle);
  }

  const nickname = field('暱稱', { type: 'text', name: 'nickname', required: true, maxlength: 36, value: profile?.nickname });
  const date = dateField('出生日期', { signal: setup.signal, value: birth?.date.calendar === 'gregorian' ? birth.date.date : '' });
  const lunarYear = field('農曆年', { type: 'number', name: 'lunarYear', min: 1, max: 9999, inputmode: 'numeric', value: savedLunar?.year });
  const lunarMonth = field('月', { type: 'number', name: 'lunarMonth', min: 1, max: 12, inputmode: 'numeric', value: savedLunar?.month });
  const lunarDay = field('日', { type: 'number', name: 'lunarDay', min: 1, max: 30, inputmode: 'numeric', value: savedLunar?.day });
  const lunarFields = [lunarYear.input, lunarMonth.input, lunarDay.input];
  const lunar = el('div', { class: 'lunar-fields' },
    el('div', { class: 'form-grid thirds' }, lunarYear.node, lunarMonth.node, lunarDay.node),
    checkbox('閏月', leap, (next) => { leap = next; }), speech(copy.inaccurateLunar));
  const time = timeField('出生時間', { signal: setup.signal, value: birth?.time && birth.time.precision !== 'unknown' ? birth.time.value : '' });

  /** @param {string} next */
  function updateCalendar(next) {
    calendar = next === 'lunar' ? 'lunar' : 'gregorian';
    date.node.hidden = calendar === 'lunar';
    date.node.disabled = date.node.hidden;
    lunar.hidden = calendar !== 'lunar';
    for (const input of lunarFields) {
      input.disabled = lunar.hidden;
      input.required = !lunar.hidden;
    }
  }

  /** @param {string} next */
  function updatePrecision(next) {
    precision = next === 'exact' || next === 'approximate' ? next : 'unknown';
    time.node.hidden = precision === 'unknown';
    time.node.disabled = time.node.hidden;
  }

  const dateType = segments('曆別', [{ value: 'gregorian', label: '公曆' }, { value: 'lunar', label: '農曆' }], calendar, updateCalendar);
  const clockType = segments('時間精確度', [
    { value: 'unknown', label: '不知道' }, { value: 'approximate', label: '約略' }, { value: 'exact', label: '確切' },
  ], precision, updatePrecision);
  updateCalendar(calendar);
  updatePrecision(precision);

  // 台北市政府公布的地理中心（內湖區西康里），以十進位表示。
  const taipei = { city: '臺北市', longitude: 121.555556, latitude: 25.087222 };
  let region = birth ? (['台灣', '臺灣'].includes(birth.place.country) ? 'tw' : (birth.place.country || birth.place.city) ? 'other' : '') : 'tw';
  let county = birth ? birth.place.city : taipei.city;
  const isTaipei = () => region === 'tw' && ['臺北市', '台北市', '臺北', '台北'].includes(county);
  const preset = isTaipei() && birth?.place.longitude == null && birth?.place.latitude == null ? taipei : null;
  const otherCountry = field('自訂國家／地區', { type: 'text', maxlength: 80, value: birth?.place.country });
  const otherCity = field('城市', { type: 'text', maxlength: 80, value: birth?.place.city });
  const zone = field('時區（IANA）', { type: 'text', name: 'timeZone', placeholder: 'Asia/Taipei', maxlength: 100,
    spellcheck: 'false', autocapitalize: 'off', value: birth?.place.timeZone || (region === 'tw' ? 'Asia/Taipei' : '') });
  const longitude = field('經度', { type: 'number', name: 'longitude', min: -180, max: 180, step: 'any',
    value: birth?.place.longitude ?? preset?.longitude });
  const latitude = field('緯度', { type: 'number', name: 'latitude', min: -90, max: 90, step: 'any',
    value: birth?.place.latitude ?? preset?.latitude });
  const counties = '臺北市 新北市 基隆市 桃園市 新竹市 新竹縣 苗栗縣 臺中市 彰化縣 南投縣 雲林縣 嘉義市 嘉義縣 臺南市 高雄市 屏東縣 宜蘭縣 花蓮縣 臺東縣 澎湖縣 金門縣 連江縣'.split(' ');
  if (county && region === 'tw' && !counties.includes(county)) counties.unshift(county);
  const city = picker('縣市', [{ value: '', label: '未指定' },
    ...counties.map((name) => ({ value: name, label: name }))], county, (value) => {
    if (county === value) return;
    county = value;
    updateCoordinates();
  }, setup.signal);
  const country = picker('國家／地區', [
    { value: 'tw', label: '台灣' }, { value: 'other', label: '其他地區' }, { value: '', label: '未指定' },
  ], region, (value) => {
    if (region === value) return;
    const previous = region;
    region = value;
    if (region === 'tw') zone.input.value = 'Asia/Taipei';
    else if (previous === 'tw') zone.input.value = '';
    updateCoordinates();
    updatePlace();
  }, setup.signal);
  function updateCoordinates() {
    longitude.input.value = isTaipei() ? String(taipei.longitude) : '';
    latitude.input.value = isTaipei() ? String(taipei.latitude) : '';
  }
  function updatePlace() {
    city.node.hidden = region !== 'tw';
    otherCountry.node.hidden = region !== 'other';
    otherCity.node.hidden = region !== 'other';
  }
  updatePlace();
  const parameter = picker('傳統排盤參數', [
    { value: '', label: '未指定' }, { value: 'male', label: '男命' }, { value: 'female', label: '女命' },
  ], traditionalParameter, (value) => {
    traditionalParameter = value === 'male' || value === 'female' ? value : '';
  }, setup.signal);
  const paramHelp = el('div', { hidden: true }, speech(copy.traditionalParameter));
  const info = iconButton('info', '傳統排盤參數說明', () => {
    paramHelp.hidden = !paramHelp.hidden;
    info.setAttribute('aria-expanded', String(!paramHelp.hidden));
  }, 'tool-button field-info');
  info.setAttribute('aria-expanded', 'false');
  const place = el('details', { class: 'place-details', open: Boolean(birth?.place.timeZone || birth?.place.city || birth?.place.country
    || birth?.place.latitude != null || birth?.place.longitude != null || traditionalParameter) },
    el('summary', {}, '出生地與排盤參數', el('span', {}, '選填')),
    el('div', { class: 'details-inner' }, el('div', { class: 'form-grid' }, country.node, city.node, otherCountry.node, otherCity.node), zone.node,
      el('div', { class: 'form-grid' }, longitude.node, latitude.node),
      el('div', { class: 'field-row' }, parameter.node, info), paramHelp));
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const save = el('button', { class: 'button primary', type: 'submit' }, '儲存');
  const cancel = button('取消', 'outline', () => dialog.close());
  const form = el('form', { class: 'dialog-body profile-form' }, nickname.node, tagGroup, dateType, date.node, lunar,
    clockType, time.node, place, error, el('div', { class: 'dialog-actions' }, cancel, save));

  const dialog = openDialog({ title: profile ? '編輯生辰卡' : '新增生辰卡', content: form, wide: true, signal, returnFocus });
  dialog.addEventListener('close', () => setup.abort(), { once: true });
  nickname.input.focus();
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (save.disabled) return;
    save.disabled = true;
    error.hidden = true;
    try {
      if (calendar === 'gregorian' && !date.value) throw new Error('請先選擇出生年月日。');
      if (precision !== 'unknown' && !time.value) throw new Error('請先選擇出生時分。');
      const input = validateBirth({
        date: calendar === 'gregorian' ? { calendar, date: date.value } :
          { calendar, year: lunarYear.input.valueAsNumber, month: lunarMonth.input.valueAsNumber, day: lunarDay.input.valueAsNumber, leap },
        time: precision === 'unknown' ? { precision } : { precision, value: time.value },
        place: {
          country: region === 'tw' ? (birth?.place.country === '臺灣' ? '臺灣' : '台灣') : region === 'other' ? otherCountry.input.value.trim() : '',
          city: region === 'tw' ? county : region === 'other' ? otherCity.input.value.trim() : '', timeZone: zone.input.value.trim(),
          longitude: longitude.input.value ? longitude.input.valueAsNumber : null,
          latitude: latitude.input.value ? latitude.input.valueAsNumber : null,
        },
        traditionalParameter: traditionalParameter || null,
      });
      await store.save(nickname.input.value, input, profile?.id, profile?.updatedAt, [...tags]);
      announce(copy.save);
      if (dialog.open) dialog.close();
    } catch (cause) {
      error.textContent = cause instanceof Error ? cause.message : '這張卡沒有存好，請再試一次。';
      error.hidden = false;
      error.scrollIntoView({ block: 'nearest' });
    } finally {
      save.disabled = false;
    }
  });
  return dialog;
}
