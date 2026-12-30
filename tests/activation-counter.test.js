import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readActivationCount, recordActivation } from '../src/activation-counter.js';

test('counter persists across instances and increments accepted activations', () => {
    const data = new Map();
    const storage = { getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
    assert.equal(readActivationCount(storage), 0);
    assert.equal(recordActivation(storage), 1);
    assert.equal(recordActivation(storage), 2);
    assert.equal(readActivationCount(storage), 2);
});

test('invalid stored values do not silently reset the count', () => {
    const storage = { getItem: () => 'invalid', setItem: () => assert.fail('must not overwrite') };
    assert.throws(() => recordActivation(storage));
});
