/**
 * Astronomical prayer-time calculation.
 * Solar position formulas follow the U.S. Naval Observatory approximation
 * (accurate to about 1 arc-minute between 1800 and 2200).
 */

const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const sin = (d) => Math.sin(rad(d));
const cos = (d) => Math.cos(rad(d));
const tan = (d) => Math.tan(rad(d));
const asin = (x) => deg(Math.asin(x));
const acos = (x) => deg(Math.acos(x));
const atan2 = (y, x) => deg(Math.atan2(y, x));
const acot = (x) => deg(Math.atan(1 / x));
const mod = (a, b) => a - b * Math.floor(a / b);

/** Julian Day at 00:00 UT of a Gregorian date. */
export function julianDay(year, month, day) {
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
}

/** Sun declination (degrees) and equation of time (hours). */
export function sunPosition(jd) {
  const D = jd - 2451545.0;
  const g = mod(357.529 + 0.98560028 * D, 360);
  const q = mod(280.459 + 0.98564736 * D, 360);
  const L = mod(q + 1.915 * sin(g) + 0.02 * sin(2 * g), 360);
  const e = 23.439 - 0.00000036 * D;
  const RA = mod(atan2(cos(e) * sin(L), cos(L)) / 15, 24);
  const eqt = mod(q / 15 - RA + 12, 24) - 12;
  return { declination: asin(sin(e) * sin(L)), equationOfTime: eqt };
}

export const METHODS = Object.freeze({
  kemenag: {
    name: 'Kementerian Agama RI',
    fajr: 20, isha: 18, ihtiyat: 2, ihtiyatDzuhur: 3, imsak: 10, dhuha: 4.5,
  },
  muhammadiyah: {
    name: 'Muhammadiyah (Majelis Tarjih, Subuh -18°)',
    fajr: 18, isha: 18, ihtiyat: 2, imsak: 10, dhuha: 4.5,
  },
  jakim: {
    name: 'JAKIM Malaysia',
    fajr: 20, isha: 18, ihtiyat: 2, imsak: 10, dhuha: 4.5,
  },
  mwl: {
    name: 'Muslim World League',
    fajr: 18, isha: 17, ihtiyat: 0, imsak: 10, dhuha: 4.5,
  },
  isna: {
    name: 'Islamic Society of North America',
    fajr: 15, isha: 15, ihtiyat: 0, imsak: 10, dhuha: 4.5,
  },
  egypt: {
    name: 'Egyptian General Authority of Survey',
    fajr: 19.5, isha: 17.5, ihtiyat: 0, imsak: 10, dhuha: 4.5,
  },
  makkah: {
    name: 'Umm al-Qura, Makkah',
    fajr: 18.5, isha: '90 min', ihtiyat: 0, imsak: 10, dhuha: 4.5,
  },
});

export const PRAYER_NAMES = Object.freeze(['imsak', 'subuh', 'terbit', 'dhuha', 'dzuhur', 'ashar', 'maghrib', 'isya']);

function parseDate(date) {
  if (date instanceof Date) {
    if (Number.isNaN(date.getTime())) throw new Error('Invalid date');
    return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
  }
  if (typeof date === 'string') {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (!m) throw new Error('Date string must be in YYYY-MM-DD format');
    return { year: +m[1], month: +m[2], day: +m[3] };
  }
  if (date && typeof date === 'object' && 'year' in date) return date;
  throw new Error('date must be a Date, a "YYYY-MM-DD" string or { year, month, day }');
}

function checkLocation(loc) {
  if (!loc || typeof loc !== 'object') throw new Error('location is required: { latitude, longitude, timezone }');
  const { latitude, longitude, timezone } = loc;
  if (!(Math.abs(latitude) <= 90)) throw new Error('latitude must be between -90 and 90');
  if (!(Math.abs(longitude) <= 180)) throw new Error('longitude must be between -180 and 180');
  if (typeof timezone !== 'number' || Math.abs(timezone) > 14) {
    throw new Error('timezone must be a UTC offset in hours, e.g. 7 for WIB');
  }
}

/** Format fractional hours as HH:MM. */
export function formatTime(minutes) {
  if (minutes == null || Number.isNaN(minutes)) return null;
  const m = mod(Math.round(minutes), 24 * 60);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/**
 * Calculate prayer times for one day.
 *
 * @param {Date|string|{year:number,month:number,day:number}} date
 * @param {{latitude:number, longitude:number, timezone:number, elevation?:number}} location
 * @param {{method?:string, asr?:'standard'|'hanafi', fajr?:number, isha?:number|string, ihtiyat?:number, imsak?:number, dhuha?:number}} [options]
 */
export function getPrayerTimes(date, location, options = {}) {
  const { year, month, day } = parseDate(date);
  checkLocation(location);
  const methodKey = options.method ?? 'kemenag';
  const method = METHODS[methodKey];
  if (!method) throw new Error(`Unknown method "${methodKey}". Available: ${Object.keys(METHODS).join(', ')}`);
  const p = { ...method, ...options };
  const asrFactor = p.asr === 'hanafi' ? 2 : 1;

  const { latitude: lat, longitude: lng, timezone: tz, elevation = 0 } = location;
  const jd = julianDay(year, month, day) - lng / (15 * 24);
  const riseSet = 0.833 + 0.0347 * Math.sqrt(Math.max(0, elevation));

  const noon = (t) => mod(12 - sunPosition(jd + t / 24).equationOfTime, 24);
  const angleTime = (angle, t, before) => {
    const { declination: d } = sunPosition(jd + t / 24);
    const x = (-sin(angle) - sin(d) * sin(lat)) / (cos(d) * cos(lat));
    if (x < -1 || x > 1) return NaN;
    const T = acos(x) / 15;
    return noon(t) + (before ? -T : T);
  };
  const asrTime = (t) => {
    const { declination: d } = sunPosition(jd + t / 24);
    return angleTime(-acot(asrFactor + tan(Math.abs(lat - d))), t, false);
  };

  // Iterate so each time uses the sun position at that time of day.
  let t = { subuh: 5, terbit: 6, dhuha: 6.5, dzuhur: 12, ashar: 15, maghrib: 18, isya: 19 };
  for (let i = 0; i < 3; i++) {
    t = {
      subuh: angleTime(p.fajr, t.subuh, true),
      terbit: angleTime(riseSet, t.terbit, true),
      dhuha: angleTime(-p.dhuha, t.dhuha, true),
      dzuhur: noon(t.dzuhur),
      ashar: asrTime(t.ashar),
      maghrib: angleTime(riseSet, t.maghrib, false),
      isya: typeof p.isha === 'number' ? angleTime(p.isha, t.isya, false) : t.isya,
    };
  }
  if (typeof p.isha === 'string') t.isya = t.maghrib + parseFloat(p.isha) / 60;

  // Local clock minutes, with ihtiyat (safety margin) and rounding.
  const toLocal = (h) => (h + tz - lng / 15) * 60;
  const ih = p.ihtiyat;
  const after = (h) => Math.ceil(toLocal(h) + ih); // round later for start of prayer
  const minutes = {
    subuh: after(t.subuh),
    terbit: Math.floor(toLocal(t.terbit) - ih), // round earlier for end of Subuh
    dhuha: after(t.dhuha),
    dzuhur: Math.ceil(toLocal(t.dzuhur) + (p.ihtiyatDzuhur ?? ih)),
    ashar: after(t.ashar),
    maghrib: after(t.maghrib),
    isya: after(t.isya),
  };
  minutes.imsak = minutes.subuh - p.imsak;

  const times = {};
  for (const k of PRAYER_NAMES) times[k] = formatTime(minutes[k]);
  return {
    date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    method: methodKey,
    times,
    minutes: Object.fromEntries(PRAYER_NAMES.map((k) => [k, Number.isNaN(minutes[k]) ? null : minutes[k]])),
  };
}

/** Prayer times for every day of a month (month is 1-12). */
export function getMonthlySchedule(year, month, location, options) {
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return Array.from({ length: days }, (_, i) => getPrayerTimes({ year, month, day: i + 1 }, location, options));
}
