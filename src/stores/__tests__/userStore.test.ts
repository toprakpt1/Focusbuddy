import { beforeEach, describe, expect, it } from 'vitest';
import { useUserStore } from '../useUserStore';
import { resetStores, dateKey } from '../../test-utils/resetStores';

beforeEach(async () => {
  await resetStores();
});

describe('addXP leveling', () => {
  it('levels up at 100 XP and keeps remainder', () => {
    useUserStore.getState().addXP(120);
    const s = useUserStore.getState();
    expect(s.level).toBe(2);
    expect(s.xp).toBe(20);
    expect(s.lastSessionRewards.leveledUp).toBe(true);
    expect(s.lastSessionRewards.newLevel).toBe(2);
    expect(s.levelUpCount).toBe(1);
  });

  it('handles multi-level jumps in one award', () => {
    useUserStore.getState().addXP(350);
    const s = useUserStore.getState();
    // L1(100) -> L2, L2(200) -> L3, remainder 50
    expect(s.level).toBe(3);
    expect(s.xp).toBe(50);
    expect(s.levelUpCount).toBe(2);
  });

  it('unlocks fox at level 2', () => {
    useUserStore.getState().addXP(100);
    expect(useUserStore.getState().unlockedCompanions).toContain('fox');
  });

  it('grants milestone coins after level 15 every 5 levels', () => {
    useUserStore.setState({ level: 19, xp: 0, currency: 0 });
    useUserStore.getState().addXP(19 * 100); // hits L20
    expect(useUserStore.getState().level).toBe(20);
    expect(useUserStore.getState().currency).toBeGreaterThan(0);
  });

  it('no level-up keeps xp and clears flag', () => {
    useUserStore.getState().addXP(30);
    const s = useUserStore.getState();
    expect(s.level).toBe(1);
    expect(s.xp).toBe(30);
    expect(s.lastSessionRewards.leveledUp).toBe(false);
  });
});

describe('incrementSessionsToday', () => {
  it('ignores sessions under 60 seconds', () => {
    useUserStore.getState().incrementSessionsToday(30);
    const s = useUserStore.getState();
    expect(s.sessionsToday).toBe(0);
    expect(s.xp).toBe(0);
  });

  it('awards XP + coins and writes history for a 25-min session', () => {
    useUserStore.getState().incrementSessionsToday(25 * 60);
    const s = useUserStore.getState();
    expect(s.sessionsToday).toBe(1);
    expect(s.history[dateKey(0)]?.count).toBe(1);
    expect(s.history[dateKey(0)]?.duration).toBe(25 * 60);
    expect(s.lastSessionOutcome).toBe('completed');
    expect(s.lastSessionRewards.xpEarned).toBeGreaterThan(0);
    expect(s.lastSessionRewards.coinsEarned).toBeGreaterThan(0);
  });

  it('doubles XP under active boost', () => {
    useUserStore.setState({ currency: 200 });
    expect(useUserStore.getState().purchaseXPBoost()).toBe(true);
    useUserStore.getState().incrementSessionsToday(25 * 60);
    expect(useUserStore.getState().lastSessionRewards.boostActive).toBe(true);
  });

  it('unlocks first_session achievement', () => {
    useUserStore.getState().incrementSessionsToday(25 * 60);
    expect(useUserStore.getState().achievements['first_session']).toBe(true);
  });

  it('long sessions (>=50min) earn more coins than 25-min baseline', async () => {
    useUserStore.getState().incrementSessionsToday(25 * 60);
    const base = useUserStore.getState().lastSessionRewards.coinsEarned ?? 0;
    await resetStores();
    useUserStore.getState().incrementSessionsToday(60 * 60);
    const long = useUserStore.getState().lastSessionRewards.coinsEarned ?? 0;
    expect(long).toBeGreaterThan(base);
  });
});

describe('purchases', () => {
  it('purchaseCompanion fails without funds, succeeds with funds', () => {
    expect(useUserStore.getState().purchaseCompanion('bear')).toBe(false);
    useUserStore.setState({ currency: 200 });
    expect(useUserStore.getState().purchaseCompanion('bear')).toBe(true);
    const s = useUserStore.getState();
    expect(s.unlockedCompanions).toContain('bear');
    expect(s.currency).toBe(50);
  });

  it('purchaseCompanion rejects already-owned and free companions', () => {
    useUserStore.setState({ currency: 1000 });
    expect(useUserStore.getState().purchaseCompanion('cat')).toBe(false);
    expect(useUserStore.getState().purchaseCompanion('dog')).toBe(false);
  });

  it('unlockCompanion only unlocks GitHub-gated quokka, free and once', () => {
    expect(useUserStore.getState().unlockCompanion('bear')).toBe(false);
    expect(useUserStore.getState().unlockCompanion('quokka')).toBe(true);
    expect(useUserStore.getState().unlockedCompanions).toContain('quokka');
    expect(useUserStore.getState().currency).toBe(0);
    expect(useUserStore.getState().unlockCompanion('quokka')).toBe(false);
  });

  it('purchaseXPBoost / shield / color enforce balance + ownership', () => {
    expect(useUserStore.getState().purchaseXPBoost()).toBe(false);
    useUserStore.setState({ currency: 500 });
    expect(useUserStore.getState().purchaseXPBoost()).toBe(true);
    expect(useUserStore.getState().isBoostActive()).toBe(true);
    expect(useUserStore.getState().purchaseStreakShield()).toBe(true);
    expect(useUserStore.getState().isShieldActive()).toBe(true);
    // color needs unlocked companion
    expect(useUserStore.getState().purchaseCompanionColor('bear', '#ff0000')).toBe(false);
    useUserStore.getState().purchaseCompanion('bear');
    expect(useUserStore.getState().purchaseCompanionColor('bear', '#ff0000')).toBe(true);
    expect(useUserStore.getState().companionColors['bear']).toBe('#ff0000');
  });
});

describe('daily bonus', () => {
  it('daily bonus once per day', () => {
    expect(useUserStore.getState().canWatchDailyBonus()).toBe(true);
    useUserStore.getState().recordDailyBonus();
    expect(useUserStore.getState().canWatchDailyBonus()).toBe(false);
  });
});

describe('companions: rename', () => {
  it('renames unlocked companion, trims, rejects blank/overlong/locked', () => {
    useUserStore.getState().renameCompanion('cat', '  Pamuk  ');
    expect(useUserStore.getState().getCompanionName('cat')).toBe('Pamuk');
    useUserStore.getState().renameCompanion('cat', '   ');
    expect(useUserStore.getState().getCompanionName('cat')).toBe('Pamuk');
    useUserStore.getState().renameCompanion('cat', 'x'.repeat(25));
    expect(useUserStore.getState().getCompanionName('cat')).toBe('Pamuk');
    useUserStore.getState().renameCompanion('bear', 'Ayı');
    expect(useUserStore.getState().getCompanionName('bear')).toBe('Bear');
  });

  it('resetting to default name clears override', () => {
    useUserStore.getState().renameCompanion('cat', 'Pamuk');
    useUserStore.getState().renameCompanion('cat', 'Cat');
    expect(useUserStore.getState().companionNames['cat']).toBeUndefined();
    expect(useUserStore.getState().getCompanionName('cat')).toBe('Cat');
  });
});

describe('achievements + focus time', () => {
  it('addFocusTime unlocks 10h achievement at 36000s', () => {
    useUserStore.setState({ totalFocusTime: 35900 });
    useUserStore.getState().addFocusTime(200);
    expect(useUserStore.getState().achievements['total_10h']).toBe(true);
  });

  it('unlockAchievement is idempotent, grants coin once', () => {
    useUserStore.getState().unlockAchievement('first_session', 0, 10);
    const coins = useUserStore.getState().currency;
    useUserStore.getState().unlockAchievement('first_session', 0, 10);
    expect(useUserStore.getState().currency).toBe(coins);
  });
});

describe('onboarding', () => {
  it('completeOnboarding sets companion + flag', () => {
    useUserStore.getState().completeOnboarding('dog');
    const s = useUserStore.getState();
    expect(s.activeCompanion).toBe('dog');
    expect(s.onboardingComplete).toBe(true);
  });
});
