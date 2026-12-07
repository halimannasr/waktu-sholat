import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getPrayerTimes, getMonthlySchedule, findCity, METHODS } from '../src/index.js';

const toMin = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

// Official schedule for Jakarta, January 2026 (Bimas Islam, Kemenag RI).
// Order: imsak, subuh, dhuha, dzuhur, ashar, maghrib, isya
const KEMENAG_JAKARTA = {
  '2026-01-01': ['04:09', '04:19', '06:08', '12:00', '15:26', '18:14', '19:29'],
  '2026-01-15': ['04:17', '04:27', '06:14', '12:05', '15:30', '18:18', '19:33'],
  '2026-01-31': ['04:26', '04:36', '06:20', '12:10', '15:29', '18:21', '19:33'],
};

test('Jakarta matches the official Kemenag schedule within 1 minute', () => {
  const jakarta = findCity('Jakarta');
  for (const [date, expected] of Object.entries(KEMENAG_JAKARTA)) {
    const { times } = getPrayerTimes(date, jakarta);
    const got = [times.imsak, times.subuh, times.dhuha, times.dzuhur, times.ashar, times.maghrib, times.isya];
    got.forEach((t, i) => {
      const diff = Math.abs(toMin(t) - toMin(expected[i]));
      assert.ok(diff <= 1, `${date} #${i}: got ${t}, expected ${expected[i]}`);
    });
  }
});

test('times are in chronological order', () => {
  for (const city of ['Banda Aceh', 'Jakarta', 'Makassar', 'Jayapura', 'Kupang']) {
    const { minutes } = getPrayerTimes('2026-06-21', findCity(city));
    const order = ['imsak', 'subuh', 'terbit', 'dhuha', 'dzuhur', 'ashar', 'maghrib', 'isya'];
    for (let i = 1; i < order.length; i++) {
      assert.ok(minutes[order[i]] > minutes[order[i - 1]], `${city}: ${order[i - 1]} < ${order[i]}`);
    }
  }
});

test('imsak is 10 minutes before subuh', () => {
  const { minutes } = getPrayerTimes('2026-03-01', findCity('Bandung'));
  assert.equal(minutes.subuh - minutes.imsak, 10);
});

test('Hanafi asr is later than standard asr', () => {
  const loc = findCity('Surabaya');
  const std = getPrayerTimes('2026-03-01', loc).minutes.ashar;
  const hanafi = getPrayerTimes('2026-03-01', loc, { asr: 'hanafi' }).minutes.ashar;
  assert.ok(hanafi - std > 30);
});

test('Muhammadiyah (-18°) subuh is later than Kemenag (-20°)', () => {
  const loc = findCity('Yogyakarta');
  const k = getPrayerTimes('2026-03-01', loc).minutes.subuh;
  const m = getPrayerTimes('2026-03-01', loc, { method: 'muhammadiyah' }).minutes.subuh;
  assert.ok(m - k >= 7 && m - k <= 10, `difference was ${m - k}`);
});

test('Makkah method: isya 90 minutes after maghrib', () => {
  const { minutes } = getPrayerTimes('2026-03-01', { latitude: 21.4225, longitude: 39.8262, timezone: 3 }, { method: 'makkah' });
  assert.ok(Math.abs(minutes.isya - minutes.maghrib - 90) <= 1);
});

test('accepts Date objects and {year, month, day}', () => {
  const loc = findCity('Medan');
  const a = getPrayerTimes(new Date(2026, 4, 10), loc).times;
  const b = getPrayerTimes({ year: 2026, month: 5, day: 10 }, loc).times;
  const c = getPrayerTimes('2026-05-10', loc).times;
  assert.deepEqual(a, b);
  assert.deepEqual(b, c);
});

test('monthly schedule has one entry per day', () => {
  assert.equal(getMonthlySchedule(2026, 2, findCity('Jakarta')).length, 28);
  assert.equal(getMonthlySchedule(2028, 2, findCity('Jakarta')).length, 29);
});

test('all methods produce valid times', () => {
  for (const method of Object.keys(METHODS)) {
    const { times } = getPrayerTimes('2026-09-01', findCity('Pontianak'), { method });
    for (const v of Object.values(times)) assert.match(v, /^\d{2}:\d{2}$/);
  }
});

test('validation', () => {
  assert.throws(() => getPrayerTimes('2026-01-01', { latitude: 100, longitude: 0, timezone: 7 }), /latitude/);
  assert.throws(() => getPrayerTimes('2026-01-01', { latitude: 0, longitude: 0 }), /timezone/);
  assert.throws(() => getPrayerTimes('01-01-2026', findCity('Jakarta')), /YYYY-MM-DD/);
  assert.throws(() => getPrayerTimes('2026-01-01', findCity('Jakarta'), { method: 'xyz' }), /Unknown method/);
});

test('findCity', () => {
  assert.equal(findCity('jakarta').timezone, 7);
  assert.equal(findCity('Makassar').timezone, 8);
  assert.equal(findCity('Jayapura').timezone, 9);
  assert.equal(findCity('Atlantis'), null);
});
