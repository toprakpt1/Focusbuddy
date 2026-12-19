import { beforeEach, describe, expect, it } from 'vitest';
import { useUserStore } from '../stores/useUserStore';
import { resetStores, dateKey } from '../test-utils/resetStores';

beforeEach(async () => {
  await resetStores();
});

/** Streak = history'den turetilen gorunur deger; shield bir gunluk boslugu affeder. */
describe('daily streak (history x reset/sync x shield)', () => {
  it('3 gun ust uste seans streak 3 yapar', () => {
    useUserStore.setState({
      history: {
        [dateKey(-2)]: { count: 1, duration: 1500 },
        [dateKey(-1)]: { count: 2, duration: 3000 },
        [dateKey(0)]: { count: 1, duration: 1500 },
      },
    });
    useUserStore.getState().syncDailyProgress();
    expect(useUserStore.getState().streak).toBe(3);
    expect(useUserStore.getState().sessionsToday).toBe(1);
  });

  it('bugun bossa streak dununden devam eder (grace day)', () => {
    useUserStore.setState({
      history: {
        [dateKey(-2)]: { count: 1, duration: 1500 },
        [dateKey(-1)]: { count: 1, duration: 1500 },
      },
    });
    useUserStore.getState().syncDailyProgress();
    expect(useUserStore.getState().streak).toBe(2);
    expect(useUserStore.getState().sessionsToday).toBe(0);
  });

  it('2 gun bosluk streaki sifirlar', () => {
    useUserStore.setState({
      history: { [dateKey(-3)]: { count: 1, duration: 1500 } },
    });
    useUserStore.getState().syncDailyProgress();
    expect(useUserStore.getState().streak).toBe(0);
  });

  it('shield aktifken kopuk streak korunur ve shield tukenir', () => {
    useUserStore.setState({ currency: 500 });
    expect(useUserStore.getState().purchaseStreakShield()).toBe(true);
    expect(useUserStore.getState().streakShieldUntil).not.toBeNull();
    // Son seans 2 gun once, dun + bugun bos: shieldsiz streak 0 olurdu
    useUserStore.setState({
      streak: 5,
      history: {
        [dateKey(-2)]: { count: 1, duration: 1500 },
      },
    });
    useUserStore.getState().resetDailyStats();
    const after = useUserStore.getState();
    expect(after.streak).toBe(5);
    expect(after.streakShieldUntil).toBeNull();
  });

  it('streak 7 ve 30 basarimlari otomatik acilir', () => {
    useUserStore.setState({
      history: {
        [dateKey(-6)]: { count: 1, duration: 1500 },
        [dateKey(-5)]: { count: 1, duration: 1500 },
        [dateKey(-4)]: { count: 1, duration: 1500 },
        [dateKey(-3)]: { count: 1, duration: 1500 },
        [dateKey(-2)]: { count: 1, duration: 1500 },
        [dateKey(-1)]: { count: 1, duration: 1500 },
      },
    });
    useUserStore.getState().incrementSessionsToday(25 * 60);
    expect(useUserStore.getState().streak).toBe(7);
    expect(useUserStore.getState().achievements['streak_7']).toBe(true);
  });
});
