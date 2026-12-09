import { copy } from '../../app/copy.js';
import { library } from '../../core/chinese-calendar.js';
import { profileTags } from '../../core/profile-tags.js';
import { cityByName, countries, countryById, countryByName, countryZone } from '../../core/places.js';
import { validateBirth } from '../../core/profiles-model.js';
import { button, iconButton } from '../../ui/buttons.js';
import { padded } from '../../ui/calendar-fields.js';
import { datePicker, timePicker } from '../../ui/date-time-picker.js';
import { openDialog } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { checkbox, field, picker, segments } from '../../ui/fields.js';
import { announce } from '../../ui/feedback.js';
import { speech } from '../../ui/npc.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/profiles-store.js').ProfileStore} ProfileStore */
/** @typedef {import('../../core/places.js').PresetCountry} PresetCountry */

/** @param {ProfileStore} store @param {AbortSignal} signal @param {Profile} [profile] @param {HTMLElement | (() => HTMLElement | null)} [returnFocus] */
export function editProfile(store, signal, profile, returnFocus) {
  const setup = new AbortController();
  const birth = profile?.birth;
  const savedLunar = birth?.date.calendar === 'lunar' ? birth.date : null;
  let calendar = birth?.date.calendar ?? 'gregorian';
  let precision = birth?.time.precision ?? 'exact';
  let dst = birth?.time.precision !== 'unknown' && birth?.time.dst === 'clock' ? 'clock' : 'standard';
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
  // 生日不會在未來：年份只列到今年。
  const thisYear = new Date().getFullYear();
  const date = datePicker('出生日期', { signal: setup.signal, maxYear: thisYear, value: birth?.date.calendar === 'gregorian' ? birth.date.date : '' });
  /** @param {number} year @param {number} month */
  const lunarMonthLength = (year, month) => library.LunarYear.fromYear(year).getMonth(leap ? -month : month)?.getDayCount() ?? 0;
  const lunarDate = datePicker('農曆出生日期', { signal: setup.signal, lunarMonthLength, maxYear: thisYear, value: savedLunar
    ? `${padded(savedLunar.year, 4)}-${padded(savedLunar.month)}-${padded(savedLunar.day)}` : '' });
  const leapMonth = checkbox('閏月', leap, (next) => {
    leap = next;
    if (lunarDate.value) {
      const [year, month, day] = lunarDate.value.split('-').map(Number);
      if (day > lunarMonthLength(year, month)) lunarDate.value = '';
    }
  });
  const lunar = el('div', { class: 'lunar-fields' }, el('div', { class: 'form-grid' }, lunarDate.node, leapMonth), speech(copy.inaccurateLunar));
  const time = timePicker('出生時間', { signal: setup.signal,
    value: birth?.time && birth.time.precision !== 'unknown' ? birth.time.value : '' });

  /** @param {string} next */
  function updateCalendar(next) {
    calendar = next === 'lunar' ? 'lunar' : 'gregorian';
    date.node.hidden = calendar === 'lunar';
    lunar.hidden = calendar !== 'lunar';
  }

  /** @param {string} next */
  function updatePrecision(next) {
    precision = next === 'exact' || next === 'approximate' ? next : 'unknown';
    time.node.hidden = precision === 'unknown';
    dstField.hidden = precision === 'unknown';
  }

  const dstField = el('div', { class: 'dst-field' },
    segments('夏令時間', [{ value: 'standard', label: '扣回標準時間' }, { value: 'clock', label: '依鐘錶時間' }], dst,
      (next) => { dst = next === 'clock' ? 'clock' : 'standard'; }),
    el('p', { class: 'field-hint' }, '出生在夏令時間時，八字、紫微、河洛、奇門預設扣回標準時間再取日柱與時辰，這是中文命理排盤的通行作法。不在夏令時間出生則沒有差別。'));
  const dateType = segments('曆別', [{ value: 'gregorian', label: '公曆' }, { value: 'lunar', label: '農曆' }], calendar, updateCalendar);
  const clockType = segments('時間精確度', [
    { value: 'unknown', label: '不知道' }, { value: 'approximate', label: '約略' }, { value: 'exact', label: '確切' },
  ], precision, updatePrecision);
  updateCalendar(calendar);
  updatePrecision(precision);

  // region：預設國家的 id、'other'（自行填寫）或 ''（未指定）。選到預設城市就自動帶入經緯度與時區。
  const customCity = '__custom';
  const savedCountry = birth ? countryByName(birth.place.country) : countryById('tw');
  let region = birth ? savedCountry?.id ?? ((birth.place.country || birth.place.city) ? 'other' : '') : 'tw';
  const savedCity = savedCountry && birth?.place.city ? cityByName(savedCountry, birth.place.city) : undefined;
  /** @type {string} */
  let cityValue = !birth ? '臺北市' : !savedCountry || !birth.place.city ? ''
    : savedCity ? savedCity.name : savedCountry.id === 'tw' ? birth.place.city : customCity;
  const presetCity = !birth ? cityByName(/** @type {PresetCountry} */ (savedCountry), cityValue)
    : savedCity && birth.place.longitude == null && birth.place.latitude == null ? savedCity : undefined;
  const otherCountry = field('自訂國家', { type: 'text', maxlength: 80, value: region === 'other' ? birth?.place.country : '' });
  const otherCity = field('城市', { type: 'text', maxlength: 80,
    value: region === 'other' || cityValue === customCity ? birth?.place.city : '' });
  const zone = field('時區（IANA）', { type: 'text', name: 'timeZone', placeholder: 'Asia/Taipei', maxlength: 100,
    spellcheck: 'false', autocapitalize: 'off',
    value: birth?.place.timeZone || (savedCity ?? presetCity)?.timeZone || (savedCountry ? countryZone(savedCountry) : '') });
  const longitude = field('經度', { type: 'number', name: 'longitude', min: -180, max: 180, step: 'any',
    value: birth?.place.longitude ?? presetCity?.longitude });
  const latitude = field('緯度', { type: 'number', name: 'latitude', min: -90, max: 90, step: 'any',
    value: birth?.place.latitude ?? presetCity?.latitude });
  function cityOptions() {
    const preset = countryById(region);
    if (!preset) return [];
    const options = [{ value: '', label: '未指定' }, ...preset.cities.map(({ name }) => ({ value: name, label: name }))];
    // 舊資料裡不在清單上的台灣縣市名稱，保留成一個選項，免得編輯時被洗掉。
    if (preset.id === 'tw' && cityValue && !cityByName(preset, cityValue)) options.splice(1, 0, { value: cityValue, label: cityValue });
    if (preset.id !== 'tw') options.push({ value: customCity, label: '其他城市（自行填寫）' });
    return options;
  }
  const city = picker('城市', cityOptions(), cityValue, (value) => {
    if (cityValue === value) return;
    cityValue = value;
    applyCity();
    updatePlace();
  }, setup.signal);
  const country = picker('國家', [
    ...countries.map(({ id, name }) => ({ value: id, label: name })),
    { value: 'other', label: '其他國家（自行填寫）' }, { value: '', label: '未指定' },
  ], region, (value) => {
    if (region === value) return;
    const previous = countryById(region);
    region = value;
    const preset = countryById(region);
    cityValue = preset?.cities.length === 1 ? preset.cities[0].name : '';
    city.setOptions(cityOptions());
    city.setValue(cityValue);
    if (preset) zone.input.value = countryZone(preset);
    else if (previous) zone.input.value = '';
    applyCity();
    updatePlace();
  }, setup.signal);
  function applyCity() {
    const preset = countryById(region);
    const match = preset && cityValue !== customCity ? cityByName(preset, cityValue) : undefined;
    longitude.input.value = match ? String(match.longitude) : '';
    latitude.input.value = match ? String(match.latitude) : '';
    if (match) zone.input.value = match.timeZone;
    else if (preset && countryZone(preset)) zone.input.value = countryZone(preset);
  }
  const cityCaption = /** @type {HTMLElement} */ (city.node.querySelector('.field-label'));
  function updatePlace() {
    const preset = countryById(region);
    city.node.hidden = !preset;
    cityCaption.textContent = preset?.cityLabel ?? '城市';
    otherCountry.node.hidden = region !== 'other';
    otherCity.node.hidden = !(region === 'other' || (preset && cityValue === customCity));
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
    clockType, time.node, dstField, place, error, el('div', { class: 'dialog-actions' }, cancel, save));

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
      if (calendar === 'lunar' && !lunarDate.value) throw new Error('請先選擇農曆出生年月日。');
      if (precision !== 'unknown' && !time.value) throw new Error('請先選擇出生時分。');
      const [year, month, day] = lunarDate.value.split('-').map(Number);
      const preset = countryById(region);
      const input = validateBirth({
        date: calendar === 'gregorian' ? { calendar, date: date.value } : { calendar, year, month, day, leap },
        time: precision === 'unknown' ? { precision } : { precision, value: time.value, ...(dst === 'clock' ? { dst } : {}) },
        place: {
          country: preset ? (preset.id === 'tw' && birth?.place.country === '臺灣' ? '臺灣' : preset.name)
            : region === 'other' ? otherCountry.input.value.trim() : '',
          city: preset ? (cityValue === customCity ? otherCity.input.value.trim() : cityValue)
            : region === 'other' ? otherCity.input.value.trim() : '',
          timeZone: zone.input.value.trim(),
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
