import { beforeEach, describe, expect, it } from 'vitest';
import { useTimerStore } from '../src/stores/useTimerStore';
import { useUserStore } from '../src/stores/useUserStore';
import { useSettingsStore } from '../src/stores/useSettingsStore';
import { getCharacterMood } from '../src/utils/characterMood';
import { resetStores } from '../src/test-utils/resetStores';

beforeEach(async () => {
  await resetStores();
});

/**
 * E2E (headless): sifirdan kullanici -> onboarding -> 3 focus seansi.
 * Gercek cihaz Detox/Maestro yerine store+service katmaninda uctan uca akis;
 * kritik is kurallarini (tek odul) korur.
 */
describe('e2e: yeni kullanici ilk gun yolculugu', () => {
  it('onboarding -> 3 seans -> odul ve mutlu karakter', () => {
    // 1. Onboarding
    useSettingsStore.getState().setLanguage('tr');
    useSettingsStore.getState().setFocusDuration(25);
    useUserStore.getState().completeOnboarding('cat');
    expect(useUserStore.getState().onboardingComplete).toBe(true);

    // 2. 3 work seansi (arada break'ler odulsuz doner)
    for (let i = 0; i < 3; i++) {
      useTimerStore.setState({ phase: 'work', status: 'running' });
      useTimerStore.getState().complete();
      if (i < 2) useTimerStore.getState().complete(); // break bitisi
    }
    const user = useUserStore.getState();
    expect(user.sessionsToday).toBe(3);
    expect(useTimerStore.getState().sessionsCompleted).toBe(3);
    expect(user.achievements['first_session']).toBe(true);

    // 3. Karakter mutlu (terk yok)
    const after = useUserStore.getState();
    expect(getCharacterMood('completed', after.lastSessionOutcome, after.sessionsToday)).toBe(
      'happy'
    );
  });
});
