import Constants from 'expo-constants';
import { useUserStore } from '../stores/useUserStore';
import { useTimerStore } from '../stores/useTimerStore';
import { useThemeStore } from '../stores/useThemeStore';

// Debug paneli kapısı: dev'de her zaman açık, release'de sadece bayrakla.
// EXPO_PUBLIC_IS_DEBUG build anında gömülür (Expo public env inline).
// Yani: .env'e EXPO_PUBLIC_IS_DEBUG=true yazıp release APK al → panel görünür.
// EXPO_PUBLIC_IS_DEBUG=false (veya tanımsız) → release'de panel yok.
export function isDebugPanelEnabled(): boolean {
    if (__DEV__) return true;
    if (process.env.EXPO_PUBLIC_IS_DEBUG === 'true') return true;
    const extra = (Constants.expoConfig?.extra ?? {}) as { debug?: { panel?: boolean } };
    return extra.debug?.panel === true;
}

// Tam sıfırlama: ilk kurulum haline döndürür — para, XP, level, streak,
// companion'lar, başarımlar, boost/kalkan, timer, tema seçimi.
// Dil gibi cihaz tercihleri (settings store) korunur.
// Persisted store'lara setState yazınca AsyncStorage'a da işlenir, restart güvenli.
export function resetAllProgress(): void {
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
    useTimerStore.getState().reset();
    useTimerStore.setState({ sessionsCompleted: 0, phase: 'work' });
    useThemeStore.setState({ themeId: 'default', followSystem: false });
}
