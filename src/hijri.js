/**
 * Tabular (arithmetic) Hijri calendar, 30-year cycle with leap years
 * 2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29 (the "islamic-civil" calendar).
 *
 * The official Indonesian dates (e.g. start of Ramadan) are set by rukyat and
 * the MABIMS criteria, so they can differ by 1 day. Use `adjust` to correct.
 */
import { julianDay } from './prayer.js';

const EPOCH = 1948439.5; // 1 Muharram 1 AH (civil)

export const HIJRI_MONTHS = Object.freeze([
  'Muharram', 'Safar', "Rabi'ul Awal", "Rabi'ul Akhir", 'Jumadil Awal', 'Jumadil Akhir',
  'Rajab', "Sya'ban", 'Ramadhan', 'Syawal', "Dzulqa'dah", 'Dzulhijjah',
]);

export const HIJRI_MONTHS_AR = Object.freeze([
  'محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
  'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة',
]);

function hijriToJd(year, month, day) {
  return day + Math.ceil(29.5 * (month - 1)) + (year - 1) * 354 + Math.floor((3 + 11 * year) / 30) + EPOCH - 1;
}

function jdToGregorian(jd) {
  const z = Math.floor(jd + 0.5);
  const a = Math.floor((z - 1867216.25) / 36524.25);
  const A = z + 1 + a - Math.floor(a / 4);
  const B = A + 1524;
  const C = Math.floor((B - 122.1) / 365.25);
  const D = Math.floor(365.25 * C);
  const E = Math.floor((B - D) / 30.6001);
  const day = B - D - Math.floor(30.6001 * E);
  const month = E < 14 ? E - 1 : E - 13;
  const year = month > 2 ? C - 4716 : C - 4715;
  return { year, month, day };
}

export function isHijriLeapYear(year) {
  return (11 * year + 14) % 30 < 11;
}

export function daysInHijriMonth(year, month) {
  if (month % 2 === 1) return 30;
  if (month < 12) return 29;
  return isHijriLeapYear(year) ? 30 : 29;
}

/**
 * Convert a Gregorian date to Hijri.
 * @param {Date|string|{year,month,day}} date
 * @param {{adjust?: number}} [options] days to add (e.g. -1 or +1) to match local rukyat.
 */
export function toHijri(date, { adjust = 0 } = {}) {
  let g;
  if (date instanceof Date) g = { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
  else if (typeof date === 'string') {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (!m) throw new Error('Date string must be in YYYY-MM-DD format');
    g = { year: +m[1], month: +m[2], day: +m[3] };
  } else g = date;

  const jd = Math.floor(julianDay(g.year, g.month, g.day) + adjust) + 0.5;
  const year = Math.floor((30 * (jd - EPOCH) + 10646) / 10631);
  const month = Math.min(12, Math.ceil((jd - (29 + hijriToJd(year, 1, 1))) / 29.5) + 1);
  const day = jd - hijriToJd(year, month, 1) + 1;
  return {
    year,
    month,
    day,
    monthName: HIJRI_MONTHS[month - 1],
    monthNameAr: HIJRI_MONTHS_AR[month - 1],
    formatted: `${day} ${HIJRI_MONTHS[month - 1]} ${year} H`,
  };
}

/** Convert a Hijri date to Gregorian. Returns { year, month, day, iso }. */
export function toGregorian(year, month, day, { adjust = 0 } = {}) {
  if (!Number.isInteger(month) || month < 1 || month > 12) throw new Error('Hijri month must be 1-12');
  if (!Number.isInteger(day) || day < 1 || day > daysInHijriMonth(year, month)) throw new Error('Invalid Hijri day');
  const g = jdToGregorian(hijriToJd(year, month, day) - adjust);
  return {
    ...g,
    iso: `${g.year}-${String(g.month).padStart(2, '0')}-${String(g.day).padStart(2, '0')}`,
  };
}
