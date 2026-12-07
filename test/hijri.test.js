import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toHijri, toGregorian, isHijriLeapYear, daysInHijriMonth } from '../src/index.js';

// Compare against the built-in Intl "islamic-civil" calendar (same tabular rules).
const intl = new Intl.DateTimeFormat('en-u-ca-islamic-civil-nu-latn', {
  timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric',
});
const intlHijri = (y, m, d) => {
  const parts = Object.fromEntries(intl.formatToParts(new Date(Date.UTC(y, m - 1, d))).map((p) => [p.type, p.value]));
  return { year: parseInt(parts.year, 10), month: +parts.month, day: +parts.day };
};

test('matches Intl islamic-civil for every day 2000-2040', () => {
  const start = Date.UTC(2000, 0, 1);
  const end = Date.UTC(2040, 11, 31);
  for (let t = start; t <= end; t += 86400000) {
    const d = new Date(t);
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth() + 1;
    const day = d.getUTCDate();
    const ours = toHijri({ year: y, month: m, day });
    const ref = intlHijri(y, m, day);
    assert.deepEqual([ours.year, ours.month, ours.day], [ref.year, ref.month, ref.day], `${y}-${m}-${day}`);
  }
});

test('round trip Hijri -> Gregorian -> Hijri', () => {
  for (let y = 1440; y <= 1460; y++) {
    for (let m = 1; m <= 12; m++) {
      for (const d of [1, 15, daysInHijriMonth(y, m)]) {
        const g = toGregorian(y, m, d);
        const h = toHijri(g);
        assert.deepEqual([h.year, h.month, h.day], [y, m, d]);
      }
    }
  }
});

test('adjust shifts the date', () => {
  const base = toHijri('2026-02-18');
  const plus = toHijri('2026-02-18', { adjust: 1 });
  const g = toGregorian(base.year, base.month, base.day);
  assert.equal(g.iso, '2026-02-18');
  assert.notDeepEqual([base.day, base.month], [plus.day, plus.month]);
  assert.equal(toGregorian(plus.year, plus.month, plus.day, { adjust: 1 }).iso, '2026-02-18');
});

test('formatted output and month names', () => {
  const h = toHijri(toGregorian(1447, 9, 1).iso);
  assert.equal(h.formatted, '1 Ramadhan 1447 H');
  assert.equal(h.monthNameAr, 'رمضان');
});

test('leap years and month lengths', () => {
  assert.equal(isHijriLeapYear(2), true);
  assert.equal(isHijriLeapYear(3), false);
  assert.equal(daysInHijriMonth(1447, 1), 30);
  assert.equal(daysInHijriMonth(1447, 2), 29);
  assert.throws(() => toGregorian(1447, 2, 30), /Invalid Hijri day/);
});
