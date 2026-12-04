/** Classes every module dialog carries so it picks up the shared dark theme (set at creation, not in a render hook). */
export const NECRO_DIALOG_CLASSES = ["dialog", "necro-thrall", "necro-dark"];
export const DECK_SIZE_DEFAULTS = { thrall: 56, action: 130, spell: 96 };

export function getDeckUiSizes() {
    let saved = {};
    try {
        saved = game.settings.get("necromancer-thrall-helper", "deckUiSizes") || {};
    } catch { /* not registered yet */ }
    const clamp = (val, min, max, fallback) => {
        const n = Number(val);
        return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
    };
    return {
        thrall: clamp(saved.thrall, 48, 140, DECK_SIZE_DEFAULTS.thrall),
        action: clamp(saved.action, 95, 240, DECK_SIZE_DEFAULTS.action),
        spell: clamp(saved.spell, 72, 200, DECK_SIZE_DEFAULTS.spell)
    };
}

export function applyDeckUiSizes(sizes = getDeckUiSizes(), el = null) {
    const deck = foundry.applications.instances.get("thrall-command-deck");
    const root = el || deck?.element;
    if (!root) return;
    const thrallScale = Math.max(0.85, Math.min(1.45, sizes.thrall / DECK_SIZE_DEFAULTS.thrall));
    const actionScale = Math.max(0.75, Math.min(1.4, sizes.action / DECK_SIZE_DEFAULTS.action));
    const spellScale = Math.max(0.8, Math.min(1.35, sizes.spell / DECK_SIZE_DEFAULTS.spell));

    root.style.setProperty("--necro-tile-size", `${sizes.thrall}px`);
    root.style.setProperty("--necro-tile-scale", thrallScale.toFixed(2));
    root.style.setProperty("--necro-action-size", `${sizes.action}px`);
    root.style.setProperty("--necro-action-scale", actionScale.toFixed(2));
    root.style.setProperty("--necro-spell-size", `${sizes.spell}px`);
    root.style.setProperty("--necro-spell-scale", spellScale.toFixed(2));
    if (!el && deck?.rendered) deck._relayoutSoon?.();
}
/**
 * Re-fit a legacy dialog after its first render. Foundry measures the height before the theme's
 * spacing and fonts apply, which left a few pixels of overflow and a stray scrollbar.
 */
export function fitDialog(app) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
        const el = app.element?.[0] ?? app.element;
        const c = el?.querySelector?.(".window-content");
        if (!c) return;
        app.setPosition({ height: "auto" });
        const over = c.scrollHeight - c.clientHeight;
        if (over > 0) app.setPosition({ height: Math.min(el.offsetHeight + over, Math.floor(window.innerHeight * 0.85)) });
    }));
}

/** Legacy Dialog with the module theme applied and the height fitted after the first render. */
export class NecroDialog extends Dialog {
    constructor(data, options = {}) {
        const classes = [...new Set([...NECRO_DIALOG_CLASSES, ...(options.classes ?? [])])];
        super(data, { ...options, classes });
    }

    /** @override */
    async _render(force, options) {
        const first = !this.rendered;
        const result = await super._render(force, options);
        if (first) fitDialog(this);
        return result;
    }
}
