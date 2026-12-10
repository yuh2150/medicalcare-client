import { expect, it } from 'vitest';
import { calendarDate, clinicToday } from '../src/lib/calendar';
it('M01/M02 preserves calendar dates and derives today in the clinic timezone', () => {
  expect(clinicToday(new Date('2026-12-31T18:00:00Z'))).toBe('2027-01-01');
  for (const zone of ['UTC', 'Asia/Ho_Chi_Minh', 'America/New_York']) {
    const previous = process.env.TZ;
    process.env.TZ = zone;
    try {
      const date = calendarDate('2027-01-01T00:00:00Z');
      expect([date.getFullYear(), date.getMonth() + 1, date.getDate()]).toEqual(
        [2027, 1, 1],
      );
    } finally {
      if (previous === undefined) delete process.env.TZ;
      else process.env.TZ = previous;
    }
  }
  expect(() => calendarDate('2027-02-30')).toThrow();
});
