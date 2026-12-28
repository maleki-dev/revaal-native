import test from 'node:test';
import assert from 'node:assert/strict';
import { groupHabits } from './categories.js';

test('groups matching categories and keeps uncategorized habits together', () => {
  const habits = [
    { id: 1, categoryId: 'health' },
    { id: 2, categoryId: 'personal' },
    { id: 3, categoryId: 'health' },
    { id: 4, categoryId: 'personal' },
    { id: 5, categoryId: 'work' },
  ];
  const groups = groupHabits(habits);
  assert.deepEqual(groups.find(group => group.category.id === 'health').habits.map(habit => habit.id), [1, 3]);
  assert.deepEqual(groups.find(group => group.category.id === 'personal').habits.map(habit => habit.id), [2, 4]);
  assert.equal(groups.length, 3);
});
