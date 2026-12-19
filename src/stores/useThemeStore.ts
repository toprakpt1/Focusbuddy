import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance } from 'react-native';

export type ThemeId = 'default' | 'dark' | 'white' | 'ocean' | 'rose' | 'forest' | 'lavender' | 'graphite';

function getSystemTheme(): ThemeId {
    const sys = Appearance.getColorScheme();
    return sys === 'dark' ? 'dark' : 'default';
}

interface ThemeStore {
    themeId: ThemeId;
    // true ise sistem temasını takip et, false ise manuel seçim
    followSystem: boolean;
    setTheme: (id: ThemeId) => void;
    setFollowSystem: (v: boolean) => void;
    syncWithSystem: () => void;
}

export const useThemeStore = create<ThemeStore>()(
    persist(
        (set, get) => ({
            themeId: 'default',
            followSystem: false,
            setTheme: (themeId) => set({ themeId, followSystem: false }),
            setFollowSystem: (followSystem) => {
                if (followSystem) {
                    set({ followSystem: true, themeId: getSystemTheme() });
                } else {
                    set({ followSystem });
                }
            },
            syncWithSystem: () => {
                if (get().followSystem) {
                    const sys = getSystemTheme();
                    if (get().themeId !== sys) set({ themeId: sys });
                }
            },
        }),
        {
            name: 'theme-storage',
            storage: createJSONStorage(() => AsyncStorage),
            onRehydrateStorage: () => (state) => {
                // followSystem kapalıyken sistem temasını zorlamıyoruz — manuel tema korunur
                if (state && state.followSystem) {
                    const sys = getSystemTheme();
                    if (state.themeId !== sys) {
                        state.themeId = sys;
                    }
                }
                // Eski kayıtlar için followSystem yoksa false kabul et (başlangıçta kapalı)
                if (state && state.followSystem === undefined) {
                    (state as ThemeStore).followSystem = false;
                    if (!state.themeId) (state as ThemeStore).themeId = 'default';
                }
            },
        }
    )
);
