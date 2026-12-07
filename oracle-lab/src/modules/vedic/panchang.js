import astronomy from '../../../vendor/astronomy/astronomy.js';
import { circle, eclipticPosition } from '../../core/astronomy.js';
import { resolveCivilDate } from '../../core/chinese-calendar.js';
import { siderealFrame, zodiacPlacement } from './engine.js';

const dayMs = 86_400_000;
const tithis = 'Pratipad Dvitiya Tritiya Chaturthi Panchami Shashthi Saptami Ashtami Navami Dashami Ekadashi Dvadashi Trayodashi Chaturdashi'.split(' ');
const yogas = 'Vishkambha Priti Ayushman Saubhagya Shobhana Atiganda Sukarma Dhriti Shula Ganda Vriddhi Dhruva Vyaghata Harshana Vajra Siddhi Vyatipata Variyana Parigha Shiva Siddha Sadhya Shubha Shukla Brahma Indra Vaidhriti'.split(' ');
const repeating = 'Bava Balava Kaulava Taitila Gara Vanija Vishti'.split(' ');
const final = 'Shakuni Chatushpada Naga'.split(' ');
const weekdays = ['星期日・太陽', '星期一・月亮', '星期二・火星', '星期三・水星', '星期四・木星', '星期五・金星', '星期六・土星'];

/** @param {number} sun @param {number} moon Sidereal ecliptic longitudes in degrees. */
export function panchangAngles(sun, moon) {
  const phase = circle(moon - sun);
  const halfDay = Math.floor(phase / 6);
  const tithi = Math.floor(halfDay / 2);
  const half = tithi < 15 ? '白分' : '黑分';
  const tithiName = tithi === 14 ? 'Purnima 滿月' : tithi === 29 ? 'Amavasya 朔月' : tithis[tithi % 15];
  const yoga = Math.floor(circle(sun + moon) * 3 / 40);
  const karana = halfDay === 0 ? 'Kimstughna' : halfDay >= 57 ? final[halfDay - 57] : repeating[(halfDay - 1) % 7];
  return { tithi, tithiName, half, yoga, yogaName: yogas[yoga], karana, halfDay, mansion: zodiacPlacement(moon) };
}

/** @param {number} instant @param {string} civilDate @param {import('../../core/contracts.js').BirthInput['place']} place */
export function panchangAt(instant, civilDate, place) {
  const frame = siderealFrame(instant);
  const angles = panchangAngles(circle(eclipticPosition('Sun', instant).longitude - frame.ayanamsa),
    circle(eclipticPosition('Moon', instant).longitude - frame.ayanamsa));
  const noonUtc = Date.parse(civilDate);
  let weekday = new Date(noonUtc).getUTCDay();
  let sunrise = null;
  let anchor = '民用日';
  if (place.latitude != null && place.longitude != null && place.timeZone) {
    const [begin, finish] = resolveCivilDate(civilDate, place.timeZone).endpoints();
    if (begin != null && finish != null) {
      const observer = new astronomy.Observer(place.latitude, place.longitude, 0);
      const search = astronomy.SearchRiseSet(astronomy.Body.Sun, observer, 1, new Date(begin), (finish - begin + 1000) / dayMs);
      sunrise = search?.date.getTime() ?? null;
      if (sunrise != null) {
        anchor = '當地日出';
        if (instant < sunrise) weekday = (weekday + 6) % 7;
      }
    }
  }
  return { ...angles, weekday: weekdays[weekday], sunrise, anchor };
}
