/**
 * Crescent (hilal) position and Hijri month-start prediction.
 * Sun and Moon positions come from astronomy-engine (VSOP87 / truncated ELP),
 * accurate to well under an arc-minute, which is far finer than the criteria need.
 */
import * as A from 'astronomy-engine';
import { CITIES } from './cities.js';
import { toGregorian, HIJRI_MONTHS } from './hijri.js';

const AU_KM = 149597870.7;
const MOON_RADIUS_KM = 1737.4;
const DAY = 86400e3;

export const CRITERIA = Object.freeze({
  mabims: {
    name: 'MABIMS baru (Kemenag RI sejak 2022)',
    description: 'Tinggi hilal minimal 3° dan elongasi minimal 6,4°.',
    minAltitude: 3,
    minElongation: 6.4,
  },
  mabimsLama: {
    name: 'MABIMS lama (2-3-8, dipakai sampai 2021)',
    description: 'Tinggi hilal minimal 2°, elongasi minimal 3° atau umur bulan minimal 8 jam.',
    minAltitude: 2,
    minElongation: 3,
    minAgeHours: 8,
    elongationOrAge: true,
  },
  wujudulHilal: {
    name: 'Wujudul hilal',
    description: 'Ijtimak terjadi sebelum matahari terbenam dan bulan terbenam setelah matahari.',
    wujud: true,
  },
});

const pad = (n) => String(n).padStart(2, '0');
const round = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d;

function localDateString(date, tz) {
  const d = new Date(date.getTime() + tz * 3600e3);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

function localTimeString(date, tz) {
  if (!date) return null;
  const d = new Date(date.getTime() + tz * 3600e3);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

function addDays(iso, n) {
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

/** Time of the new moon (ijtimak / konjungsi) nearest to the given Date. */
export function nearestConjunction(date) {
  const start = new Date(date.getTime() - 15 * DAY);
  return A.SearchMoonPhase(0, start, 30).date;
}

/** Ijtimak that begins the given Hijri month. Returns a Date (UTC instant). */
export function getIjtimak(hijriYear, hijriMonth) {
  const { year, month, day } = toGregorian(hijriYear, hijriMonth, 1);
  return nearestConjunction(new Date(Date.UTC(year, month - 1, day)));
}

/**
 * Position of the crescent at sunset on a local date.
 * @param {string} date "YYYY-MM-DD" (local date at the location)
 * @param {{latitude:number, longitude:number, timezone:number, elevation?:number, name?:string}} location
 */
export function getHilal(date, location) {
  const [y, m, d] = date.split('-').map(Number);
  const tz = location.timezone;
  const observer = new A.Observer(location.latitude, location.longitude, location.elevation ?? 0);
  const localMidnight = new Date(Date.UTC(y, m - 1, d) - tz * 3600e3);

  const sunsetT = A.SearchRiseSet(A.Body.Sun, observer, -1, localMidnight, 1);
  if (!sunsetT) throw new Error('No sunset on this date at this location');
  const sunset = sunsetT.date;

  const moonEq = A.Equator(A.Body.Moon, sunset, observer, true, true);
  const sunEq = A.Equator(A.Body.Sun, sunset, observer, true, true);
  const moonHor = A.Horizon(sunset, observer, moonEq.ra, moonEq.dec, '');
  const sunHor = A.Horizon(sunset, observer, sunEq.ra, sunEq.dec, '');
  const apparent = moonHor.altitude + A.Refraction('normal', moonHor.altitude);
  const semidiameter = (Math.asin(MOON_RADIUS_KM / (moonEq.dist * AU_KM)) * 180) / Math.PI;

  const elongationTopo = A.AngleBetween(moonEq.vec, sunEq.vec);
  const elongationGeo = A.AngleFromSun(A.Body.Moon, sunset);

  const moonsetT = A.SearchRiseSet(A.Body.Moon, observer, -1, new Date(sunset.getTime() - 0.5 * DAY), 1);
  const moonset = moonsetT ? moonsetT.date : null;

  const conj = nearestConjunction(sunset);
  const ageHours = (sunset - conj) / 3600e3;

  return {
    date,
    location: location.name ?? `${location.latitude}, ${location.longitude}`,
    sunset: localTimeString(sunset, tz),
    moonset: localTimeString(moonset, tz),
    ijtimak: conj.toISOString(),
    ijtimakLocal: `${localDateString(conj, tz)} ${localTimeString(conj, tz)}`,
    /** Apparent altitude of the Moon's centre, with atmospheric refraction (degrees). Used for MABIMS. */
    altitude: round(apparent),
    /** Geometric (airless) topocentric altitude of the Moon's centre. */
    altitudeGeometric: round(moonHor.altitude),
    /** Geometric altitude of the Moon's upper limb. Used for wujudul hilal. */
    altitudeUpperLimb: round(moonHor.altitude + semidiameter),
    /** Geocentric elongation, Moon to Sun (degrees). Used for MABIMS, as in Kemenag's hisab. */
    elongation: round(elongationGeo),
    elongationTopocentric: round(elongationTopo),
    azimuthMoon: round(moonHor.azimuth),
    azimuthSun: round(sunHor.azimuth),
    ageHours: round(ageHours),
    lagMinutes: moonset ? Math.round((moonset - sunset) / 60e3) : null,
    illumination: round(A.Illumination(A.Body.Moon, sunset).phase_fraction * 100),
    conjunctionBeforeSunset: conj < sunset,
  };
}

function meets(h, criteria) {
  if (!h.conjunctionBeforeSunset) return false;
  if (criteria.wujud) return h.altitudeUpperLimb > 0;
  const altOk = h.altitude >= criteria.minAltitude;
  if (criteria.elongationOrAge) {
    return altOk && (h.elongation >= criteria.minElongation || h.ageHours >= criteria.minAgeHours);
  }
  return altOk && h.elongation >= criteria.minElongation;
}

/**
 * Predict the first day of a Hijri month by hisab with a visibility criterion.
 *
 * The crescent is checked at sunset on the local day of the ijtimak, at every
 * location given (default: the cities in CITIES, i.e. all of Indonesia as one
 * wilayatul hukmi). If any location meets the criterion, the month starts the
 * next day; otherwise the previous month is completed to 30 days (istikmal).
 *
 * @param {number} hijriYear
 * @param {number} hijriMonth 1-12
 * @param {{criteria?: string|object, locations?: object[], timezone?: number}} [options]
 */
export function predictMonthStart(hijriYear, hijriMonth, options = {}) {
  const criteria = typeof options.criteria === 'object'
    ? options.criteria
    : CRITERIA[options.criteria ?? 'mabims'];
  if (!criteria) throw new Error(`Unknown criteria "${options.criteria}". Available: ${Object.keys(CRITERIA).join(', ')}`);
  const locations = options.locations ?? CITIES;
  const refTz = options.timezone ?? 7; // date of ijtimak as seen in WIB

  const ijtimak = getIjtimak(hijriYear, hijriMonth);
  const evalDate = localDateString(ijtimak, refTz);
  const results = locations.map((loc) => getHilal(evalDate, loc));

  const byAltitude = [...results].sort((a, b) => b.altitude - a.altitude);
  const byElongation = [...results].sort((a, b) => b.elongation - a.elongation);
  const qualifying = results.filter((h) => meets(h, criteria));
  const visible = qualifying.length > 0;

  return {
    hijriMonth: `${HIJRI_MONTHS[hijriMonth - 1]} ${hijriYear} H`,
    criteria: criteria.name ?? 'custom',
    ijtimak: ijtimak.toISOString(),
    ijtimakWIB: `${localDateString(ijtimak, 7)} ${localTimeString(ijtimak, 7)}`,
    evaluationDate: evalDate,
    meetsCriteria: visible,
    firstDay: addDays(evalDate, visible ? 1 : 2),
    altitudeRange: [byAltitude.at(-1).altitude, byAltitude[0].altitude],
    elongationRange: [byElongation.at(-1).elongation, byElongation[0].elongation],
    highest: byAltitude[0],
    qualifyingLocations: qualifying.map((h) => h.location),
    details: results,
  };
}
