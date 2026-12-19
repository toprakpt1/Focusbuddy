import { beforeEach, describe, expect, it } from 'vitest';
import { useTimerStore } from '../stores/useTimerStore';
import { useUserStore } from '../stores/useUserStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { getCharacterMood } from '../utils/characterMood';
import { resetStores, dateKey } from '../test-utils/resetStores';

beforeEach(async () => {
  await resetStores();
});

/** Timer.complete tek odullendirme kaynagi: XP/coin/streak/history bir kez yazilir. */
describe('focus session lifecycle (timer x user)', () => {
  it('25 dakikalik work: odul + history + streak bir kez islenir', () => {
    useTimerStore.getState().complete();
    const t = useTimerStore.getState();
    const u = useUserStore.getState();
    expect(t.sessionsCompleted).toBe(1);
    expect(t.lastCompletedPhase).toBe('work');
    expect(u.sessionsToday).toBe(1);
    expect(u.totalFocusTime).toBe(25 * 60);
    expect(u.history[dateKey(0)]).toMatchObject({ count: 1, duration: 25 * 60 });
    expect(u.lastSessionRewards.xpEarned).toBeGreaterThan(0);
    expect(u.lastSessionRewards.coinsEarned).toBeGreaterThan(0);
    expect(u.streak).toBe(1);
  });

  it('60 saniyeden kisa seans odullendirilmez (timer 25dk varsayar, user katmani korur)', () => {
    // Kisa seans dogrudan user katmaninda reddedilir — timer.complete her zaman
    // tam sure odullendirir, bu yuzden guard burada dogrulanir:
    useUserStore.getState().incrementSessionsToday(30);
    expect(useUserStore.getState().sessionsToday).toBe(0);
    expect(useUserStore.getState().history[dateKey(0)]).toBeUndefined();
  });

  it('4 seanslik dongu: work -> short x3 -> long, her work tam odul verir', () => {
    for (let i = 0; i < 3; i++) {
      useTimerStore.setState({ phase: 'work', status: 'running' });
      useTimerStore.getState().complete();
      expect(useTimerStore.getState().phase).toBe('shortBreak');
      useTimerStore.getState().complete(); // break bitisi odulsuz
    }
    useTimerStore.setState({ phase: 'work', status: 'running' });
    useTimerStore.getState().complete();
    expect(useTimerStore.getState().sessionsCompleted).toBe(4);
    expect(useTimerStore.getState().phase).toBe('longBreak');
    expect(useUserStore.getState().sessionsToday).toBe(4);
    expect(useUserStore.getState().history[dateKey(0)]?.count).toBe(4);
  });

  it('terk edilen seans: status abandoned + karakter uzgun, odul yok', () => {
    useTimerStore.getState().start();
    useTimerStore.getState().failSession();
    useUserStore.getState().setLastSessionOutcome('abandoned');
    const u = useUserStore.getState();
    expect(useTimerStore.getState().status).toBe('abandoned');
    expect(u.sessionsToday).toBe(0);
    expect(getCharacterMood('abandoned', u.lastSessionOutcome, u.sessionsToday)).toBe('sad');
  });

  it('custom focus suresi (45dk) odul suresine yansir', () => {
    useSettingsStore.getState().setFocusDuration(45);
    useTimerStore.getState().setPhase('work');
    useTimerStore.getState().complete();
    expect(useUserStore.getState().totalFocusTime).toBe(45 * 60);
    expect(useUserStore.getState().history[dateKey(0)]?.duration).toBe(45 * 60);
  });

  it('ust uste seanslarda XP birikir ve seviye atlatir', () => {
    for (let i = 0; i < 4; i++) {
      useUserStore.getState().incrementSessionsToday(25 * 60);
    }
    const u = useUserStore.getState();
    expect(u.sessionsToday).toBe(4);
    expect(u.level).toBeGreaterThanOrEqual(2);
    expect(u.unlockedCompanions).toContain('fox');
  });
});
