import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultCategories, groupHabits, migrateCategories } from './categories.js';

test('groups matching categories and keeps uncategorized habits together', () => {
  const habits = [
    { id: 1, categoryId: 'health' },
    { id: 2, categoryId: 'personal' },
    { id: 3, categoryId: 'health' },
    { id: 4, categoryId: 'personal' },
    { id: 5, categoryId: 'work' },
  ];
  const groups = groupHabits(habits, [...defaultCategories, { id: 'personal', name: 'رشد شخصی' }]);
  assert.deepEqual(groups.find(group => group.category.id === 'health').habits.map(habit => habit.id), [1, 3]);
  assert.deepEqual(groups.find(group => group.category.id === 'personal').habits.map(habit => habit.id), [2, 4]);
  assert.equal(groups.length, 3);
});

test('category migration updates unmodified defaults and preserves customizations and existing data', () => {
  const original = { categories: [
    { id: 'health', name: 'سلامتی', icon: 'HeartPulse', color: '#e56b73' },
    { id: 'fitness', name: 'تمرین من', icon: 'Dumbbell', color: '#ef8d61' },
    { id: 'personal', name: 'رشد شخصی', icon: 'Sparkles', color: '#76a9a7' },
    { id: 'custom', name: 'دلخواه', icon: 'Star', color: '#112233' },
  ], habits: [{ categoryId: 'personal' }], checks: { today: { example: true } } };
  const migrated = migrateCategories(original);
  assert.deepEqual(migrated.categories.find(category => category.id === 'health'), defaultCategories.find(category => category.id === 'health'));
  assert.deepEqual(migrated.categories.find(category => category.id === 'fitness'), original.categories[1]);
  assert.ok(migrated.categories.some(category => category.id === 'personal'));
  assert.ok(migrated.categories.some(category => category.id === 'custom'));
  assert.ok(migrated.categories.some(category => category.id === 'nutrition'));
  assert.equal(migrated.categories.some(category => category.id === 'work'), false);
  assert.deepEqual(migrated.habits, original.habits);
  assert.deepEqual(migrated.checks, original.checks);
  assert.equal(migrateCategories(migrated), migrated);
});

test('new defaults cover the fourteen categories in the reference', () => {
  assert.deepEqual(defaultCategories.map(category => category.id), ['quit', 'creativity', 'mindfulness', 'learning', 'fitness', 'entertainment', 'relationships', 'finance', 'health', 'work', 'nutrition', 'home', 'outdoor', 'other']);
});
