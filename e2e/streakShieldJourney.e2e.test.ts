import { beforeEach, describe, expect, it } from 'vitest';
import { useUserStore } from '../src/stores/useUserStore';
import { useTimerStore } from '../src/stores/useTimerStore';
import { resetStores, dateKey } from '../src/test-utils/resetStores';

beforeEach(async () => {
  await resetStores();
});

/**
 * E2E (headless): 6 gunluk streak -> shield satin al -> 2 gun kacir ->
 * streak korunur + shield tukenir -> seansla seri devam eder.
 */
describe('e2e: streak + shield kritik yolu', () => {
  it('shield iki gunluk boslugu affeder, seri seansla surer', () => {
    // 1. 6 gunluk gecmis, son seans 2 gun once (dun + bugun bos)
    useUserStore.setState({
      currency: 500,
      streak: 6,
      history: {
        [dateKey(-7)]: { count: 1, duration: 1500 },
        [dateKey(-6)]: { count: 1, duration: 1500 },
        [dateKey(-5)]: { count: 1, duration: 1500 },
        [dateKey(-4)]: { count: 1, duration: 1500 },
        [dateKey(-3)]: { count: 1, duration: 1500 },
        [dateKey(-2)]: { count: 1, duration: 1500 },
      },
    });

    // 2. Shield al (50 coin)
    expect(useUserStore.getState().purchaseStreakShield()).toBe(true);
    expect(useUserStore.getState().isShieldActive()).toBe(true);

    // 3. Bugun seans yapilmadi -> reset shield'i tuketip seriyi korur
    useUserStore.setState({ streak: 6 });
    useUserStore.getState().resetDailyStats();
    const missed = useUserStore.getState();
    expect(missed.streak).toBe(6);
    expect(missed.streakShieldUntil).toBeNull();

    // 4. Ertesi gun yerine bugun seans: timer uzerinden tam akis
    useTimerStore.setState({ phase: 'work', status: 'running' });
    useTimerStore.getState().complete();
    expect(useUserStore.getState().sessionsToday).toBe(1);
    expect(useUserStore.getState().streak).toBeGreaterThanOrEqual(1);
  });
});
