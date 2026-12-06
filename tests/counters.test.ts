import assert from 'node:assert/strict';
import test from 'node:test';
import { formatCount, nextLikeDelta, shouldCount } from '../src/lib/counters.ts';

function memory(): Pick<Storage, 'getItem' | 'setItem'> {
  const data = new Map<string, string>();
  return { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => { data.set(key, value); } };
}

test('view counts once per device per slug', () => {
  const storage = memory();
  assert.equal(shouldCount('view', 'a', storage), true);
  assert.equal(shouldCount('view', 'a', storage), false);
  assert.equal(shouldCount('view', 'b', storage), true);
});

test('like delta alternates 1, -1', () => {
  const storage = memory();
  assert.equal(nextLikeDelta('a', storage), 1);
  assert.equal(nextLikeDelta('a', storage), -1);
  assert.equal(nextLikeDelta('a', storage), 1);
  assert.equal(nextLikeDelta('b', storage), 1);
});

test('storage failure never throws', () => {
  const broken = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); } };
  assert.equal(shouldCount('view', 'a', broken), true);
  assert.equal(nextLikeDelta('a', broken), 1);
});

test('formatCount', () => {
  assert.equal(formatCount(3), 'Mới');
  assert.equal(formatCount(3, 'en'), 'New');
  assert.equal(formatCount(128), '128');
  assert.equal(formatCount(1200), '1,2k');
  assert.equal(formatCount(1200, 'en'), '1.2k');
});
