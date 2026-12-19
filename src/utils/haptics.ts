import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '../stores/useSettingsStore';

/**
 * Merkezi haptic helper — Luna dersi:
 * sıklık arttıkça şiddet düşer, nadir + duygusal anlarda şiddet artar.
 * Her butona değil, sadece bilinçli noktalara konur.
 *
 * Harita:
 * - tap (selection) .... sık seçimler: onboarding, süre/companion/theme seçimi
 * - light (Light) ....... sık ama dokunsal onay isteyen küçük aksiyonlar
 * - medium (Medium) ..... nadir: tab değiştirme, focus start/pause/resume
 * - success ............. nadir + pozitif: session tamamlandı, satın alma/unlock, bonus
 * - error ............... nadir + negatif: session terk/quit, yetersiz coin, hata
 *
 * Hepsi settings.hapticsEnabled gate'inden geçer, fire-and-forget'tir.
 */

function enabled(): boolean {
    try {
        return useSettingsStore.getState().hapticsEnabled !== false;
    } catch {
        return true;
    }
}

function fire(fn: () => Promise<void> | void): void {
    if (!enabled()) return;
    try {
        void Promise.resolve(fn()).catch(() => {});
    } catch {
        // ignore — haptic asla akışı bozmaz
    }
}

/** Sık seçimler — en hafif. Onboarding, süre/companion/theme pili. */
export function hapticTap(): void {
    fire(() => Haptics.selectionAsync());
}

/** Sık küçük onaylar — hafif impact. */
export function hapticLight(): void {
    fire(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
}

/** Nadir aksiyonlar — orta. Tab switch, focus start/pause/resume, switch toggle. */
export function hapticMedium(): void {
    fire(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
}

/** Nadir + pozitif — session complete, purchase/unlock, bonus. */
export function hapticSuccess(): void {
    fire(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
}

/** Nadir + negatif — session terk, hata, yetersiz bakiye. */
export function hapticError(): void {
    fire(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));
}

/** Sadece çok özel anlar — uzun seri / büyük kutlama. */
export function hapticHeavy(): void {
    fire(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy));
}
