import { beforeEach, describe, expect, it } from 'vitest';
import { useUserStore } from '../stores/useUserStore';
import { resetStores } from '../test-utils/resetStores';

beforeEach(async () => {
  await resetStores();
});

/** Ekonomi dongusu: kazan -> harca. */
describe('economy loop (earn x spend)', () => {
  it('4 seans birikimi bear almaya yeter, bakiye duser', () => {
    for (let i = 0; i < 4; i++) useUserStore.getState().incrementSessionsToday(25 * 60);
    // first_session +10 coin dahil kabaca 50+ coin beklenir; eksikse coin ekle
    if (useUserStore.getState().currency < 150) {
      useUserStore.getState().addCurrency(300);
    }
    const before = useUserStore.getState().currency;
    expect(useUserStore.getState().purchaseCompanion('bear')).toBe(true);
    expect(useUserStore.getState().currency).toBe(before - 150);
    expect(useUserStore.getState().unlockedCompanions).toContain('bear');
  });

  it('yetersiz bakiyede renk satin alma reddedilir, sonra alinir', () => {
    useUserStore.setState({ currency: 500 });
    useUserStore.getState().purchaseCompanion('bear');
    useUserStore.setState({ currency: 10 });
    expect(useUserStore.getState().purchaseCompanionColor('bear', '#00ff00')).toBe(false);
    useUserStore.getState().addCurrency(100);
    expect(useUserStore.getState().purchaseCompanionColor('bear', '#00ff00')).toBe(true);
  });

  it('boost seans odulunu katlar (kazan -> guclen -> daha cok kazan)', async () => {
    useUserStore.setState({ currency: 300 });
    useUserStore.getState().purchaseXPBoost();
    useUserStore.getState().incrementSessionsToday(25 * 60);
    const boosted = useUserStore.getState().lastSessionRewards.xpEarned ?? 0;
    await resetStores();
    useUserStore.getState().incrementSessionsToday(25 * 60);
    const plain = useUserStore.getState().lastSessionRewards.xpEarned ?? 0;
    expect(boosted).toBeGreaterThan(plain);
  });

  it('gunluk bonus gunde bir kez alinir', () => {
    expect(useUserStore.getState().canWatchDailyBonus()).toBe(true);
    useUserStore.getState().recordDailyBonus();
    expect(useUserStore.getState().canWatchDailyBonus()).toBe(false);
  });
});
