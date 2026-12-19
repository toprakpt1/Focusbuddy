import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';
import i18n, { applyRTLForLanguage } from '../translate/i18n';
import { LANGUAGE_CODES, type Language } from '../translate/languages';

// NOTE: RTL direction changes apply fully after app restart (Expo/React Native
// requirement — I18nManager.forceRTL takes full effect on reload). Screens must
// use `start`/`end`, `textAlign: 'auto'`/`'center'`, and `flexDirection: 'row'`
// (auto-flips) instead of `left`/`right` so layouts mirror correctly.

export type FocusDuration = number;

export type FocusSoundId = 'default' | 'chime' | 'bell' | 'bird' | 'custom';

const PRESET_DURATIONS: number[] = [25, 45, 60];

function getDeviceLanguage(): Language {
    try {
        const raw = Localization.getLocales()[0]?.languageCode ?? 'en';
        if ((LANGUAGE_CODES as string[]).includes(raw)) return raw as Language;
        const base = raw.split('-')[0];
        if ((LANGUAGE_CODES as string[]).includes(base)) return base as Language;
        return 'en';
    } catch {
        return 'en';
    }
}

interface SettingsStore {
    // Dil
    language: Language;
    setLanguage: (lang: Language) => void;

    // Ekran acik kalma
    keepScreenOn: boolean;
    setKeepScreenOn: (value: boolean) => void;

    // Haptics (hafif/siddet kademeli, merkezi helper uzerinden)
    hapticsEnabled: boolean;
    setHapticsEnabled: (value: boolean) => void;
    // Kişiselleştirme: özel bitiş/odak mesajı + odak bitiş sesi
    customCompletionMessage: string | null;
    setCustomCompletionMessage: (message: string | null) => void;
    customFocusMessage: string | null;
    setCustomFocusMessage: (message: string | null) => void;
    focusSound: FocusSoundId;
    setFocusSound: (sound: FocusSoundId) => void;
    customFocusSoundUri: string | null;
    customFocusSoundName: string | null;
    setCustomFocusSound: (uri: string, name: string) => void;
    clearCustomFocusSound: () => void;



    // Odaklanma suresi (dakika)
    focusDuration: FocusDuration;
    setFocusDuration: (duration: FocusDuration) => void;
    customFocusDurations: number[];
    addCustomDuration: (minutes: number) => boolean;
    removeCustomDuration: (minutes: number) => void;

    // Uygulama surumu
    appVersion: string;
}

export const useSettingsStore = create<SettingsStore>()(
    persist(
        (set, get) => ({
            // Varsayilan deger — cihaz dili otomatik, yoksa 'en'
            language: getDeviceLanguage(),
            keepScreenOn: true,
            hapticsEnabled: true,
            customCompletionMessage: null,
            customFocusMessage: null,
            focusSound: 'default' as FocusSoundId,
            customFocusSoundUri: null,
            customFocusSoundName: null,
            focusDuration: 25,
            customFocusDurations: [],
            appVersion: '1.0.0',

            // Actions
            setLanguage: (lang: Language) => {
                if (!(LANGUAGE_CODES as string[]).includes(lang)) return;
                i18n.changeLanguage(lang);
                // Reports whether a restart is needed; reload itself is the caller's choice.
                applyRTLForLanguage(lang);
                set({ language: lang });
            },
            setKeepScreenOn: (value: boolean) => set({ keepScreenOn: value }),
            setHapticsEnabled: (value: boolean) => set({ hapticsEnabled: value }),
            setCustomCompletionMessage: (message: string | null) => {
                // While typing, a trailing space is an incomplete word — trimming it
                // on every keystroke deletes the spacebar input. Trim only leading
                // whitespace; blank (whitespace-only) still maps to null.
                const cleaned = (message ?? '').replace(/^\s+/, '').slice(0, 80);
                set({ customCompletionMessage: cleaned.trim().length > 0 ? cleaned : null });
            },
            setCustomFocusMessage: (message: string | null) => {
                const cleaned = (message ?? '').replace(/^\s+/, '').slice(0, 80);
                set({ customFocusMessage: cleaned.trim().length > 0 ? cleaned : null });
            },
            setFocusSound: (sound: FocusSoundId) => {
                if (sound !== 'default' && sound !== 'chime' && sound !== 'bell' && sound !== 'bird' && sound !== 'custom') return;
                if (sound === 'custom' && !get().customFocusSoundUri) return;
                set({ focusSound: sound });
            },
            setCustomFocusSound: (uri: string, name: string) => {
                const cleanUri = uri.trim();
                if (!cleanUri) return;
                set({ customFocusSoundUri: cleanUri, customFocusSoundName: name.trim().slice(0, 60) || 'custom' });
            },
            clearCustomFocusSound: () => {
                if (get().focusSound === 'custom') {
                    set({ focusSound: 'default', customFocusSoundUri: null, customFocusSoundName: null });
                } else {
                    set({ customFocusSoundUri: null, customFocusSoundName: null });
                }
            },
            setFocusDuration: (duration: FocusDuration) => set({ focusDuration: duration }),
            addCustomDuration: (minutes: number) => {
                const m = Math.round(minutes);
                if (!Number.isFinite(m) || m < 5) return false;
                if (m > 180) return false;
                if (PRESET_DURATIONS.includes(m)) return false;
                const cur = get().customFocusDurations;
                if (cur.includes(m)) return false;
                const next = [...cur, m].sort((a, b) => a - b);
                if (next.length > 10) return false;
                set({ customFocusDurations: next });
                return true;
            },
            removeCustomDuration: (minutes: number) => {
                const m = Math.round(minutes);
                const cur = get().customFocusDurations;
                if (!cur.includes(m)) return;
                set({ customFocusDurations: cur.filter((v) => v !== m) });
                if (get().focusDuration === m) {
                    set({ focusDuration: 25 });
                }
            },
        }),
        {
            name: 'settings-storage',
            storage: createJSONStorage(() => AsyncStorage),
            onRehydrateStorage: () => (state) => {
                if (state?.language) {
                    i18n.changeLanguage(state.language);
                    applyRTLForLanguage(state.language);
                }
                if (state && state.customCompletionMessage === undefined) {
                    (state as SettingsStore).customCompletionMessage = null;
                }
                if (state && state.customFocusMessage === undefined) {
                    (state as SettingsStore).customFocusMessage = null;
                }
                if (state && state.focusSound === undefined) {
                    (state as SettingsStore).focusSound = 'default';
                }
                if (state && (state.focusSound !== 'default' && state.focusSound !== 'chime' && state.focusSound !== 'bell' && state.focusSound !== 'bird' && state.focusSound !== 'custom')) {
                    (state as SettingsStore).focusSound = 'default';
                }
                if (state && state.focusSound === 'custom' && !state.customFocusSoundUri) {
                    (state as SettingsStore).focusSound = 'default';
                }
            },
        }
    )
);
