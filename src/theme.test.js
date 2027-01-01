import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveTheme } from './theme.js';

test('system preference follows the device and defaults to light when unavailable', () => {
  assert.equal(resolveTheme('system', 'dark'), 'dark');
  assert.equal(resolveTheme('system', 'light'), 'light');
  assert.equal(resolveTheme('system', null), 'light');
  assert.equal(resolveTheme('invalid', 'dark'), 'dark');
});

test('explicit preferences override the device theme', () => {
  assert.equal(resolveTheme('light', 'dark'), 'light');
  assert.equal(resolveTheme('dark', 'light'), 'dark');
});
