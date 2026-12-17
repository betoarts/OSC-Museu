// Fire on initial contact: Android may cancel click after a long press.
export function bindPlayInput(button, activate) {
    button.addEventListener('pointerdown', (event) => {
        if (!event.isPrimary || event.button !== 0) return;
        event.preventDefault();
        activate();
    });
    button.addEventListener('click', (event) => {
        // Keep keyboard/accessibility activation, but ignore pointer-generated clicks.
        if (event.detail === 0) activate();
    });
    button.addEventListener('contextmenu', (event) => event.preventDefault());
}
