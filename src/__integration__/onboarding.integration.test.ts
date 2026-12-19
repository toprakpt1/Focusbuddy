import { beforeEach, describe, expect, it } from 'vitest';
import { useUserStore } from '../stores/useUserStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useTimerStore } from '../stores/useTimerStore';
import { getCharacterMood } from '../utils/characterMood';
import { resetStores } from '../test-utils/resetStores';

beforeEach(async () => {
  await resetStores();
});

/** Onboarding -> ilk seans: yeni kullanici kritik yolu. */
describe('onboarding to first session', () => {
  it('dil + sure + companion secimi ilk seansta odullendirilir', () => {
    useSettingsStore.getState().setLanguage('tr');
    useSettingsStore.getState().setFocusDuration(25);
    useUserStore.getState().completeOnboarding('dog');

    useTimerStore.getState().setPhase('work');
    useTimerStore.getState().complete();

    const u = useUserStore.getState();
    expect(u.onboardingComplete).toBe(true);
    expect(u.activeCompanion).toBe('dog');
    expect(u.sessionsToday).toBe(1);
    expect(u.achievements['first_session']).toBe(true);
    expect(getCharacterMood('completed', u.lastSessionOutcome, u.sessionsToday)).toBe('happy');
  });
});
