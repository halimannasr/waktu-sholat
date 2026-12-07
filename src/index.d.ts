export type PrayerName = 'imsak' | 'subuh' | 'terbit' | 'dhuha' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya';
export type MethodKey = 'kemenag' | 'muhammadiyah' | 'jakim' | 'mwl' | 'isna' | 'egypt' | 'makkah';
export type DateInput = Date | string | { year: number; month: number; day: number };

export interface Location {
  latitude: number;
  longitude: number;
  /** UTC offset in hours: 7 (WIB), 8 (WITA), 9 (WIT). */
  timezone: number;
  /** Metres above sea level. Default 0. */
  elevation?: number;
}

export interface Method {
  name: string;
  /** Sun depression angle for Subuh (degrees). */
  fajr: number;
  /** Sun depression angle for Isya (degrees), or minutes after Maghrib as "90 min". */
  isha: number | string;
  /** Safety margin in minutes (ihtiyat). */
  ihtiyat: number;
  ihtiyatDzuhur?: number;
  /** Minutes between Imsak and Subuh. */
  imsak: number;
  /** Sun altitude for Dhuha (degrees). */
  dhuha: number;
}

export interface PrayerOptions extends Partial<Omit<Method, 'name'>> {
  method?: MethodKey;
  asr?: 'standard' | 'hanafi';
}

export interface PrayerTimes {
  date: string;
  method: MethodKey;
  /** Local times as "HH:MM". */
  times: Record<PrayerName, string | null>;
  /** Local times as minutes after midnight. */
  minutes: Record<PrayerName, number | null>;
}

export function getPrayerTimes(date: DateInput, location: Location, options?: PrayerOptions): PrayerTimes;
export function getMonthlySchedule(year: number, month: number, location: Location, options?: PrayerOptions): PrayerTimes[];
export function formatTime(minutes: number): string | null;
export function sunPosition(jd: number): { declination: number; equationOfTime: number };
export function julianDay(year: number, month: number, day: number): number;
export const METHODS: Readonly<Record<MethodKey, Method>>;
export const PRAYER_NAMES: readonly PrayerName[];

export interface HijriDate {
  year: number;
  month: number;
  day: number;
  monthName: string;
  monthNameAr: string;
  formatted: string;
}
export function toHijri(date: DateInput, options?: { adjust?: number }): HijriDate;
export function toGregorian(year: number, month: number, day: number, options?: { adjust?: number }): {
  year: number; month: number; day: number; iso: string;
};
export function isHijriLeapYear(year: number): boolean;
export function daysInHijriMonth(year: number, month: number): number;
export const HIJRI_MONTHS: readonly string[];
export const HIJRI_MONTHS_AR: readonly string[];

export interface City extends Location {
  name: string;
  province: string;
}
export const CITIES: readonly City[];
export function findCity(name: string): City | null;

export interface Criteria {
  name?: string;
  description?: string;
  minAltitude?: number;
  minElongation?: number;
  minAgeHours?: number;
  elongationOrAge?: boolean;
  wujud?: boolean;
}
export type CriteriaKey = 'mabims' | 'mabimsLama' | 'wujudulHilal';
export const CRITERIA: Readonly<Record<CriteriaKey, Criteria>>;

export interface HilalPosition {
  date: string;
  location: string;
  sunset: string;
  moonset: string | null;
  ijtimak: string;
  ijtimakLocal: string;
  /** Apparent altitude of the Moon's centre with refraction (degrees). */
  altitude: number;
  altitudeGeometric: number;
  altitudeUpperLimb: number;
  /** Geocentric elongation (degrees). */
  elongation: number;
  elongationTopocentric: number;
  azimuthMoon: number;
  azimuthSun: number;
  ageHours: number;
  lagMinutes: number | null;
  illumination: number;
  conjunctionBeforeSunset: boolean;
}

export interface MonthStartPrediction {
  hijriMonth: string;
  criteria: string;
  ijtimak: string;
  ijtimakWIB: string;
  evaluationDate: string;
  meetsCriteria: boolean;
  /** First day of the month, "YYYY-MM-DD". */
  firstDay: string;
  altitudeRange: [number, number];
  elongationRange: [number, number];
  highest: HilalPosition;
  qualifyingLocations: string[];
  details: HilalPosition[];
}

export function getHilal(date: string, location: Location & { name?: string }): HilalPosition;
export function getIjtimak(hijriYear: number, hijriMonth: number): Date;
export function nearestConjunction(date: Date): Date;
export function predictMonthStart(
  hijriYear: number,
  hijriMonth: number,
  options?: { criteria?: CriteriaKey | Criteria; locations?: (Location & { name?: string })[]; timezone?: number }
): MonthStartPrediction;
