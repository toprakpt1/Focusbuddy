export const DURATION_MIN = 5;
export const DURATION_MAX = 180;
export const PRESET_DURATIONS: readonly number[] = [25, 45, 60];

/** Picker'dan gelen her degeri gecerli dakikaya indirger (yuvarla + 5-180'ye kelepcele). */
export function clampMinutes(value: number): number {
    if (!Number.isFinite(value)) return PRESET_DURATIONS[0];
    return Math.min(DURATION_MAX, Math.max(DURATION_MIN, Math.round(value)));
}

/** Wheel'in tum satirlari: 5'ten 180'e her dakika. */
export function buildMinuteOptions(): number[] {
    const out: number[] = [];
    for (let m = DURATION_MIN; m <= DURATION_MAX; m++) out.push(m);
    return out;
}

/** Presetler onde, ardindan benzersiz + sirali custom sureler. Gecersiz/preset tekrari elenir. */
export function mergeDurationPresets(customDurations: readonly number[]): number[] {
    const seen: Record<number, true> = {};
    const customs: number[] = [];
    for (const raw of customDurations) {
        const m = Math.round(raw);
        if (!Number.isFinite(m) || m < DURATION_MIN || m > DURATION_MAX) continue;
        if (PRESET_DURATIONS.includes(m) || seen[m]) continue;
        seen[m] = true;
        customs.push(m);
    }
    customs.sort((a, b) => a - b);
    return [...PRESET_DURATIONS, ...customs];
}
