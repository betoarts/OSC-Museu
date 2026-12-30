const COUNTER_KEY = 'osc-museu-activation-count-v1';

export function readActivationCount(storage) {
    const value = storage.getItem(COUNTER_KEY);
    if (value === null) return 0;
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) {
        throw new Error('Contador inválido');
    }
    return Number(value);
}

export function recordActivation(storage) {
    const count = readActivationCount(storage);
    if (count === Number.MAX_SAFE_INTEGER) throw new Error('Limite do contador atingido');
    storage.setItem(COUNTER_KEY, String(count + 1));
    return count + 1;
}
