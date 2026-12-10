export const BOOKING_TIME_ZONE =
  process.env.NEXT_PUBLIC_BOOKING_TIME_ZONE || 'Asia/Ho_Chi_Minh';
export function clinicToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: BOOKING_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const part = (name: string) =>
    parts.find((item) => item.type === name)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}
/** Calendar dates are labels, not instants; construct local midnight for display without a UTC shift. */
export function calendarDate(input: string) {
  const day = input.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error('Ngày không hợp lệ');
  const date = new Date(day + 'T00:00:00');
  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== Number(day.slice(0, 4)) ||
    date.getMonth() + 1 !== Number(day.slice(5, 7)) ||
    date.getDate() !== Number(day.slice(8, 10))
  )
    throw new Error('Ngày không hợp lệ');
  return date;
}
