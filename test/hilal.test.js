import { test } from 'node:test';
import assert from 'node:assert/strict';
import { predictMonthStart, getHilal, getIjtimak, findCity, CRITERIA } from '../src/index.js';

// Start dates set by the Indonesian government (sidang isbat), 2023-2026.
const ISBAT = [
  [1444, 9, '2023-03-23'],
  [1444, 10, '2023-04-22'],
  [1445, 9, '2024-03-12'],
  [1445, 10, '2024-04-10'],
  [1445, 12, '2024-06-08'],
  [1446, 9, '2025-03-01'], // borderline: elongation exactly 6.4° in Aceh
  [1446, 10, '2025-03-31'],
  [1446, 12, '2025-05-28'],
  [1447, 9, '2026-02-19'],
  [1447, 10, '2026-03-21'],
];

for (const [y, m, expected] of ISBAT) {
  test(`MABIMS matches sidang isbat: ${m}/${y} H -> ${expected}`, () => {
    assert.equal(predictMonthStart(y, m).firstDay, expected);
  });
}

test('Ramadhan 1447: matches Kemenag hisab data', () => {
  // Kemenag: ijtimak 17 Feb 2026 19:01 WIB, elongation 0.94°-1.89°,
  // altitude -2.41° to -0.93° (Kemenag uses a larger set of points).
  const r = predictMonthStart(1447, 9);
  assert.equal(r.ijtimakWIB, '2026-02-17 19:01');
  assert.deepEqual(r.elongationRange, [0.94, 1.89]);
  assert.ok(Math.abs(r.altitudeRange[1] - -0.93) <= 0.1, `max altitude ${r.altitudeRange[1]}`);
  assert.equal(r.meetsCriteria, false);
});

test('wujudul hilal gives the earlier dates where Muhammadiyah differed', () => {
  assert.equal(predictMonthStart(1444, 10, { criteria: 'wujudulHilal' }).firstDay, '2023-04-21');
  assert.equal(predictMonthStart(1445, 9, { criteria: 'wujudulHilal' }).firstDay, '2024-03-11');
});

test('getHilal returns a consistent snapshot', () => {
  const h = getHilal('2025-02-28', findCity('Banda Aceh'));
  assert.equal(h.conjunctionBeforeSunset, true);
  assert.ok(h.altitude > 3 && h.altitude < 6);
  assert.ok(h.lagMinutes > 0);
  assert.ok(h.ageHours > 10 && h.ageHours < 14);
  assert.match(h.sunset, /^18:\d\d$/);
});

test('getIjtimak lands near the start of the Hijri month', () => {
  const t = new Date(getIjtimak(1447, 9));
  assert.equal(t.toISOString().slice(0, 10), '2026-02-17');
});

test('custom criteria object', () => {
  const loose = { name: 'test', minAltitude: 0, minElongation: 0 };
  assert.equal(predictMonthStart(1447, 10, { criteria: loose }).firstDay, '2026-03-20');
  assert.throws(() => predictMonthStart(1447, 10, { criteria: 'xyz' }), /Unknown criteria/);
  assert.ok(CRITERIA.mabims.minElongation === 6.4);
});
