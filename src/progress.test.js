import test from 'node:test';
import assert from 'node:assert/strict';
import { progressDone, timeSeconds } from './progress.js';

test('numeric goals evaluate values including zero and any value', () => {
  assert.equal(progressDone({ evaluator: 'numeric', operator: 'atLeast', goal: '3' }, '3'), true);
  assert.equal(progressDone({ evaluator: 'numeric', operator: 'lessThan', goal: '3' }, '3'), false);
  assert.equal(progressDone({ evaluator: 'numeric', operator: 'exactly', goal: '0' }, '0'), true);
  assert.equal(progressDone({ evaluator: 'numeric', operator: 'any' }, ''), false);
  assert.equal(progressDone({ evaluator: 'numeric', operator: 'any' }, '0'), true);
});

test('timer values and checklist items determine completion', () => {
  assert.equal(timeSeconds('12:59'), 779);
  assert.equal(timeSeconds('12:60'), null);
  assert.equal(progressDone({ evaluator: 'timer', operator: 'lessThan', goal: '02:00' }, '01:59'), true);
  assert.equal(progressDone({ evaluator: 'checklist', items: ['a', 'b'] }, [0]), false);
  assert.equal(progressDone({ evaluator: 'checklist', items: ['a', 'b'] }, [0, 1]), true);
});
