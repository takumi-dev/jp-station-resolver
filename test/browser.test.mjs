import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as browser from '../docs/browser.mjs';
import * as npm from '../dist/index.js';

test('browser CDN module exposes the same public exports and station results', () => {
  assert.deepEqual(Object.keys(browser).sort(), Object.keys(npm).sort());
  assert.deepEqual(browser.resolveStation('府中駅'), npm.resolveStation('府中駅'));
});
