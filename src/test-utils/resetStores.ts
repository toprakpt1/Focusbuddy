import { useTimerStore } from '../stores/useTimerStore';
import { useUserStore } from '../stores/useUserStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useThemeStore } from '../stores/useThemeStore';
import AsyncStorage from '@react-native-async-storage/async-storage';

/** Testler arasi izolasyon: tum store'lari bilinen baseline'a cek + persist'i temizle. */
export async function resetStores() {
  await AsyncStorage.clear();

  useSettingsStore.setState({
    language: 'en',
    keepScreenOn: true,
    hapticsEnabled: true,
    customCompletionMessage: null,
    customFocusMessage: null,
    focusSound: 'default',
    customFocusSoundUri: null,
    customFocusSoundName: null,
    focusDuration: 25,
    customFocusDurations: [],
    appVersion: '1.0.0',
  });

  useThemeStore.setState({ themeId: 'default', followSystem: false });

  useUserStore.setState({
    xp: 0,
    level: 1,
    streak: 0,
    history: {},
    totalFocusTime: 0,
    sessionsToday: 0,
    currency: 0,
    activeCompanion: 'cat',
    lastSessionOutcome: 'none',
    unlockedCompanions: ['cat', 'dog'],
    lastSessionRewards: { leveledUp: false },
    onboardingComplete: false,
    hasDoubledCurrentSession: false,
    companionNames: {},
    achievements: {},
    boostUntil: null,
    streakShieldUntil: null,
    companionColors: {},
    dailyBonusDateKey: null,
    levelUpCount: 0,
  });

  useTimerStore.setState({
    timeLeft: 25 * 60,
    totalTime: 25 * 60,
    phase: 'work',
    status: 'idle',
    sessionsCompleted: 0,
    startTimestamp: null,
    lastCompletedPhase: null,
  });
}

/** YYYY-MM-DD anahtari — userStore icindeki formatla ayni. */
export function dateKey(offsetDays = 0): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${day}`;
}
