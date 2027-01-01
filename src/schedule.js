export const weekDays = [
  { value: 6, label: 'شنبه', short: 'ش' },
  { value: 0, label: 'یکشنبه', short: 'ی' },
  { value: 1, label: 'دوشنبه', short: 'د' },
  { value: 2, label: 'سه‌شنبه', short: 'س' },
  { value: 3, label: 'چهارشنبه', short: 'چ' },
  { value: 4, label: 'پنجشنبه', short: 'پ' },
  { value: 5, label: 'جمعه', short: 'ج' },
];

import { toJalaali } from 'jalaali-js';
export const persianDay = date => toJalaali(date).jd;
export const defaultSchedule = () => ({ type: 'daily', days: [] });

export function isScheduled(habit, date) {
  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  if ((habit.startDate && key < habit.startDate) || (habit.endDate && key > habit.endDate)) return false;
  if (habit.kind === 'task') return key === habit.startDate;
  const schedule = habit.schedule;
  if (!schedule || schedule.type === 'daily') return true;
  if (schedule.type === 'weekly') {
    if (!schedule.days?.length) return true;
    const occurrence = Math.ceil(persianDay(date) / 7);
    return Boolean(schedule.days?.includes(date.getDay()) && (!schedule.occurrences?.length || schedule.occurrences.includes(occurrence)));
  }
  if (schedule.type === 'monthly') return !schedule.days?.length || schedule.days.includes(persianDay(date));
  return true;
}

export function calculateStreak(habits, checks, today, dateKey, addDays) {
  const datesWithChecks = Object.keys(checks).filter(key => key <= dateKey(today) && habits.some(habit => checks[key]?.[habit.id]));
  if (!datesWithChecks.length) return 0;
  const earliest = datesWithChecks.sort()[0];
  let cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let streak = 0;
  let foundPreviousDue = false;
  while (dateKey(cursor) >= earliest) {
    const due = habits.filter(habit => isScheduled(habit, cursor));
    if (due.length) {
      const completed = due.some(habit => checks[dateKey(cursor)]?.[habit.id]);
      if (completed) { streak++; foundPreviousDue = true; }
      else if (dateKey(cursor) !== dateKey(today) || foundPreviousDue) break;
    }
    cursor = addDays(cursor, -1);
  }
  return streak;
}
