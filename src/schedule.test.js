import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateStreak, isScheduled } from './schedule.js';

const dateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const addDays = (date, amount) => { const next = new Date(date); next.setDate(next.getDate() + amount); return next; };

test('legacy habits remain daily and weekly habits use selected weekdays', () => {
  const friday = new Date(2025, 2, 21);
  assert.equal(isScheduled({}, friday), true);
  assert.equal(isScheduled({ schedule: { type: 'weekly', days: [5] } }, friday), true);
  assert.equal(isScheduled({ schedule: { type: 'weekly', days: [6] } }, friday), false);
});

test('start and end dates are inclusive and single tasks occur only on their date', () => {
  const habit = { startDate: '2025-03-21', endDate: '2025-03-22' };
  assert.equal(isScheduled(habit, new Date(2025, 2, 20)), false);
  assert.equal(isScheduled(habit, new Date(2025, 2, 21)), true);
  assert.equal(isScheduled(habit, new Date(2025, 2, 22)), true);
  assert.equal(isScheduled(habit, new Date(2025, 2, 23)), false);
  assert.equal(isScheduled({ kind: 'task', startDate: '2025-03-21' }, new Date(2025, 2, 22)), false);
});

test('monthly schedules follow the Persian calendar and skip missing dates', () => {
  const habit = { schedule: { type: 'monthly', days: [1, 31] } };
  assert.equal(isScheduled(habit, new Date(2025, 2, 21)), true);
  assert.equal(isScheduled(habit, new Date(2025, 3, 20)), true);
  assert.equal(isScheduled(habit, new Date(2025, 9, 22)), false);
});

test('monthly dates are optional and an empty selection means every day', () => {
  const habit = { schedule: { type: 'monthly', days: [] } };
  assert.equal(isScheduled(habit, new Date(2025, 2, 21)), true);
  assert.equal(isScheduled(habit, new Date(2025, 2, 22)), true);
});

test('an empty weekly selection is daily even when old occurrence filters exist', () => {
  const habit = { schedule: { type: 'weekly', days: [], occurrences: [1] } };
  assert.equal(isScheduled(habit, new Date(2025, 2, 21)), true);
  assert.equal(isScheduled(habit, new Date(2025, 2, 29)), true);
});

test('selected weekday occurrences repeat in each Persian month', () => {
  const habit = { schedule: { type: 'weekly', days: [6], occurrences: [1, 3] } };
  assert.equal(isScheduled(habit, new Date(2025, 2, 22)), true);
  assert.equal(isScheduled(habit, new Date(2025, 2, 29)), false);
  assert.equal(isScheduled(habit, new Date(2025, 3, 5)), true);
  assert.equal(isScheduled(habit, new Date(2025, 3, 12)), false);
  assert.equal(isScheduled(habit, new Date(2025, 3, 26)), true);
  assert.equal(isScheduled(habit, new Date(2025, 2, 23)), false);
  assert.equal(isScheduled({ schedule: { type: 'weekly', days: [6], occurrences: [] } }, new Date(2025, 2, 29)), true);
});

test('streak skips unscheduled days but stops on a missed scheduled day', () => {
  const habit = { id: 'weekly', schedule: { type: 'weekly', days: [1, 5] } };
  const today = new Date(2025, 2, 24);
  const checks = { '2025-03-17': { weekly: true }, '2025-03-21': { weekly: true }, '2025-03-24': { weekly: true } };
  assert.equal(calculateStreak([habit], checks, today, dateKey, addDays), 3);
  delete checks['2025-03-21'];
  assert.equal(calculateStreak([habit], checks, today, dateKey, addDays), 1);
});

test('an unfinished current day preserves the previous streak', () => {
  const habit = { id: 'daily' };
  const checks = { '2025-03-22': { daily: true }, '2025-03-23': { daily: true } };
  assert.equal(calculateStreak([habit], checks, new Date(2025, 2, 24), dateKey, addDays), 2);
});
