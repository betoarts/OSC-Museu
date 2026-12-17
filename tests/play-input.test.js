import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bindPlayInput } from '../src/play-input.js';

function setup() {
    const button = new EventTarget();
    let sends = 0;
    bindPlayInput(button, () => sends++);
    const fire = (type, properties = {}) => {
        const event = new Event(type, { cancelable: true });
        Object.assign(event, properties);
        button.dispatchEvent(event);
        return event;
    };
    return { fire, count: () => sends };
}

test('long press starts before release and does not send twice', () => {
    const { fire, count } = setup();
    const down = fire('pointerdown', { isPrimary: true, button: 0 });
    assert.equal(count(), 1);
    assert.equal(down.defaultPrevented, true);
    assert.equal(fire('contextmenu').defaultPrevented, true);
    fire('pointercancel');
    fire('pointerup');
    fire('click', { detail: 1 });
    assert.equal(count(), 1);
});

test('quick touch sends once; secondary pointers and right click are ignored', () => {
    const { fire, count } = setup();
    fire('pointerdown', { isPrimary: false, button: 0 });
    fire('pointerdown', { isPrimary: true, button: 2 });
    assert.equal(count(), 0);
    fire('pointerdown', { isPrimary: true, button: 0 });
    fire('click', { detail: 1 });
    assert.equal(count(), 1);
});

test('keyboard and accessibility clicks still activate', () => {
    const { fire, count } = setup();
    fire('click', { detail: 0 });
    assert.equal(count(), 1);
});
