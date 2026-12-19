import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { UserStats, CompanionType } from '../types';
import { COMPANIONS } from '../constants/companions';

interface DailyStats {
    count: number;
    duration: number; // in seconds
}

interface UserStore extends UserStats {
    history: Record<string, DailyStats>; // YYYY-MM-DD -> Stats
    onboardingComplete: boolean;
    hasDoubledCurrentSession: boolean;
    companionNames: Partial<Record<CompanionType, string>>;
    achievements: Record<string, boolean>;
    boostUntil: number | null;
    streakShieldUntil: number | null;
    companionColors: Partial<Record<CompanionType, string>>;
    dailyBonusDateKey: string | null;
    levelUpCount: number;
    incrementLevelUpCount: () => void;
    addXP: (amount: number) => void;
    incrementStreak: () => void;
    resetStreak: () => void;
    addFocusTime: (seconds: number) => void;
    incrementSessionsToday: (sessionDuration: number) => void;
    setActiveCompanion: (companion: CompanionType) => void;
    addCurrency: (amount: number) => void;
    resetDailyStats: () => void;
    syncDailyProgress: () => void;
    setLastSessionOutcome: (outcome: UserStats['lastSessionOutcome']) => void;
    clearLastSessionRewards: () => void;
    completeOnboarding: (companion: CompanionType) => void;
    purchaseCompanion: (type: CompanionType) => boolean;
    unlockCompanion: (type: CompanionType) => boolean;
    markSessionDoubled: () => void;
    clearSessionDoubled: () => void;
    renameCompanion: (type: CompanionType, name: string) => void;
    getCompanionName: (type: CompanionType) => string;
    unlockAchievement: (id: string, xp?: number, coin?: number) => void;
    purchaseXPBoost: () => boolean;
    purchaseStreakShield: () => boolean;
    purchaseCompanionColor: (type: CompanionType, color: string) => boolean;
    isBoostActive: () => boolean;
    isShieldActive: () => boolean;
    canWatchDailyBonus: () => boolean;
    recordDailyBonus: () => void;
}


const XP_PER_LEVEL = 100;
const XP_PER_SESSION = 25;
const CURRENCY_PER_SESSION = 10;

const BOOST_COST = 100;
const SHIELD_COST = 50;
const COLOR_COST = 80;
const BOOST_DURATION_MS = 24 * 60 * 60 * 1000;
const SHIELD_DURATION_MS = 24 * 60 * 60 * 1000;

const formatDateKey = (date: Date) => {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const getDateKeyWithOffset = (offsetDays = 0) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + offsetDays);
    return formatDateKey(date);
};

const calculateVisibleStreak = (history: Record<string, DailyStats>, shieldUntil?: number | null) => {
    const todayKey = getDateKeyWithOffset(0);
    const anchorOffset = history[todayKey]?.count ? 0 : -1;
    const anchorKey = getDateKeyWithOffset(anchorOffset);

    if (!history[anchorKey]?.count) {
        // shield allows one missing day gap
        if (shieldUntil && Date.now() < shieldUntil) {
            // try 2 days offset
            const altAnchorKey = getDateKeyWithOffset(anchorOffset - 1);
            if (history[altAnchorKey]?.count) {
                let streak = 0;
                const cursor = new Date();
                cursor.setHours(0, 0, 0, 0);
                cursor.setDate(cursor.getDate() + anchorOffset - 1);
                while (history[formatDateKey(cursor)]?.count) {
                    streak += 1;
                    cursor.setDate(cursor.getDate() - 1);
                }
                return streak;
            }
        }
        return 0;
    }

    let streak = 0;
    const cursor = new Date();
    cursor.setHours(0, 0, 0, 0);
    cursor.setDate(cursor.getDate() + anchorOffset);

    while (history[formatDateKey(cursor)]?.count) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
    }

    return streak;
};

const REMOVED_PERSIST_KEYS = [
    'adUnlockedCompanions',
    'lastAdWatchAt',
    'adsWatchedToday',
    'adsWatchedDateKey',
    'ownedNonConsumables',
    'ownedThemes',
    'themePackOwned',
    'premiumActive',
    'trialPlan',
    'trialStartedAt',
    'trialDays',
    'trialOutcomeLogged',
    'trialLastLoggedDay',
    'trialMidpointShown',
    'premiumWelcomeSeenAt',
    'premiumThemesOwned',
];

export const useUserStore = create<UserStore>()(
    persist(
        (set, get) => ({
            // Initial state
            xp: 0,
            level: 1,
            streak: 0,
            history: {},
            totalFocusTime: 0,
            sessionsToday: 0,
            currency: 0,
            activeCompanion: 'cat',
            lastSessionOutcome: 'none',
            unlockedCompanions: ['cat', 'dog'] as CompanionType[],
            lastSessionRewards: { leveledUp: false },
            onboardingComplete: false,
            hasDoubledCurrentSession: false,
            companionNames: {} as Partial<Record<CompanionType, string>>,
            achievements: {} as Record<string, boolean>,
            boostUntil: null,
            streakShieldUntil: null,
            companionColors: {} as Partial<Record<CompanionType, string>>,
            dailyBonusDateKey: null,
            levelUpCount: 0,
            incrementLevelUpCount: () => set((s) => ({ levelUpCount: (s.levelUpCount ?? 0) + 1 })),
            addXP: (amount: number) => {
                let milestoneCoins = 0;
                let leveledLevels: number[] = [];
                set((state) => {
                    let newXP = state.xp + amount;
                    let newLevel = state.level;
                    let leveledUp = false;
                    let finalNewLevel: number | undefined;
                    let unlockedCompanion: CompanionType | null = null;
                    const unlockedCompanions = [...(state.unlockedCompanions || ['cat', 'dog'])];

                    // Bir eklemede birden fazla seviye atlanabilir (örn. +1000 XP) — loop ile sıfırlama garantisi
                    while (newXP >= newLevel * XP_PER_LEVEL) {
                        newXP -= newLevel * XP_PER_LEVEL;
                        newLevel += 1;
                        leveledUp = true;
                        finalNewLevel = newLevel;
                        leveledLevels.push(newLevel);

                        for (const companion of COMPANIONS) {
                            if (companion.unlockLevel === newLevel && !unlockedCompanions.includes(companion.type)) {
                                unlockedCompanion = companion.type;
                                unlockedCompanions.push(companion.type);
                                break;
                            }
                        }

                        // Milestone coin: L15'ten sonra her 5 levelde
                        if (newLevel > 15 && newLevel % 5 === 0) {
                            milestoneCoins += 100 * (newLevel / 5);
                        }
                    }

                    if (leveledUp) {
                        return {
                            xp: newXP,
                            level: newLevel,
                            unlockedCompanions,
                            lastSessionRewards: {
                                ...(state.lastSessionRewards || { leveledUp: false }),
                                leveledUp,
                                newLevel: finalNewLevel,
                                unlockedCompanion,
                            },
                        };
                    }
                    return {
                        xp: newXP,
                        lastSessionRewards: {
                            ...(state.lastSessionRewards || { leveledUp: false }),
                            leveledUp: false,
                            newLevel: undefined,
                            unlockedCompanion: null,
                        },
                    };
                });
                if (milestoneCoins > 0) {
                    get().addCurrency(milestoneCoins);
                }
                if (leveledLevels.length > 0) {
                    set((s) => ({ levelUpCount: (s.levelUpCount ?? 0) + leveledLevels.length }));
                }
                // achievements: level_25
                const after = get();
                if (after.level >= 25) {
                    get().unlockAchievement('level_25', 0, 100);
                }
                if (after.unlockedCompanions.length >= COMPANIONS.length) {
                    get().unlockAchievement('all_animals', 0, 0);
                }
            },

            incrementStreak: () => {
                set((state) => {
                    const newStreak = state.streak + 1;
                    return { streak: newStreak };
                });
            },

            resetStreak: () => {
                set({ streak: 0 });
            },

            addFocusTime: (seconds: number) => {
                set((state) => {
                    const newTotal = state.totalFocusTime + seconds;
                    return { totalFocusTime: newTotal };
                });
                const after = get();
                if (after.totalFocusTime >= 36000) {
                    get().unlockAchievement('total_10h', 0, 100);
                }
                if (after.totalFocusTime >= 360000) {
                    get().unlockAchievement('total_100h', 0, 500);
                }
            },

            incrementSessionsToday: (sessionDuration: number) => {
                if (sessionDuration < 60) return;
                const today = getDateKeyWithOffset(0);
                const state = get();
                const currentHistory = state.history || {};
                const todayStats = currentHistory[today] || { count: 0, duration: 0 };

                // Calculate multipliers
                const streakMult = 1 + Math.min(state.streak, 30) * 0.03;
                const durationMult = Math.max(1, sessionDuration / (25 * 60));
                const boostMult = state.boostUntil && Date.now() < state.boostUntil ? 2 : 1;
                const mult = streakMult * durationMult * boostMult;

                let xpToAdd = Math.round(XP_PER_SESSION * mult);
                let coinsToAdd = Math.round(CURRENCY_PER_SESSION * mult);
                if (sessionDuration >= 50 * 60) {
                    coinsToAdd += 20;
                }

                const newHistory = {
                    ...currentHistory,
                    [today]: {
                        count: todayStats.count + 1,
                        duration: todayStats.duration + sessionDuration,
                    },
                };

                const streak = calculateVisibleStreak(newHistory, state.streakShieldUntil);

                // Update history/streak/sessions
                set({
                    sessionsToday: state.sessionsToday + 1,
                    streak,
                    history: newHistory,
                    lastSessionOutcome: 'completed',
                });

                // Award XP and currency (with multipliers)
                get().addXP(xpToAdd);
                get().addCurrency(coinsToAdd);

                // Enrich lastSessionRewards with earnings and multipliers (merge with addXP result)
                set((s) => ({
                    lastSessionRewards: {
                        ...(s.lastSessionRewards || { leveledUp: false }),
                        xpEarned: xpToAdd,
                        coinsEarned: coinsToAdd,
                        streakMultiplier: Math.round(streakMult * 100) / 100,
                        durationMultiplier: Math.round(durationMult * 100) / 100,
                        boostActive: boostMult > 1,
                    },
                }));

                // Achievements
                get().unlockAchievement('first_session', 0, 10);
                const afterStreak = get().streak;
                if (afterStreak >= 7) get().unlockAchievement('streak_7', 0, 50);
                if (afterStreak >= 30) get().unlockAchievement('streak_30', 0, 200);
                const afterUnlocks = get().unlockedCompanions;
                if (afterUnlocks.length >= COMPANIONS.length) get().unlockAchievement('all_animals', 0, 0);
            },

            setActiveCompanion: (companion: CompanionType) => {
                set({ activeCompanion: companion });
            },

            addCurrency: (amount: number) => {
                set((state) => {
                    const newCurrency = state.currency + amount;
                    return { currency: newCurrency };
                });
            },

            resetDailyStats: () => {
                const history = get().history || {};
                const today = getDateKeyWithOffset(0);
                const hasToday = !!history[today]?.count;
                if (!hasToday && get().isShieldActive()) {
                    const withoutShield = calculateVisibleStreak(history, null);
                    if (withoutShield === 0) {
                        const preserved = get().streak;
                        set({
                            sessionsToday: 0,
                            streak: preserved,
                            streakShieldUntil: null,
                        });
                        return;
                    }
                }
                const newStreak = calculateVisibleStreak(history, get().streakShieldUntil);
                set({
                    sessionsToday: 0,
                    streak: newStreak,
                });
            },
            syncDailyProgress: () => {
                const history = get().history || {};
                const today = getDateKeyWithOffset(0);
                const hasToday = !!history[today]?.count;
                if (!hasToday && get().isShieldActive()) {
                    const withoutShield = calculateVisibleStreak(history, null);
                    if (withoutShield === 0) {
                        const preserved = get().streak;
                        set({
                            sessionsToday: history[today]?.count ?? 0,
                            streak: preserved,
                            streakShieldUntil: null,
                        });
                        return;
                    }
                }
                const streak = calculateVisibleStreak(history, get().streakShieldUntil);
                set({
                    sessionsToday: history[today]?.count ?? 0,
                    streak,
                });
            },
            setLastSessionOutcome: (outcome) => {
                set({ lastSessionOutcome: outcome });
            },
            clearLastSessionRewards: () => {
                set({ lastSessionRewards: { leveledUp: false } });
            },
            completeOnboarding: (companion: CompanionType) => {
                set({ activeCompanion: companion, onboardingComplete: true });
            },

            purchaseCompanion: (type: CompanionType) => {
                const companion = COMPANIONS.find((c) => c.type === type);
                if (!companion || companion.price === undefined) return false;
                const state = get();
                if (state.unlockedCompanions.includes(type)) return false;
                if (state.currency < companion.price) return false;
                set((s) => ({
                    currency: s.currency - (companion.price as number),
                    unlockedCompanions: [...s.unlockedCompanions, type],
                }));
                // check all_animals achievement
                const after = get();
                if (after.unlockedCompanions.length >= COMPANIONS.length) get().unlockAchievement('all_animals', 0, 0);
                return true;
            },

            unlockCompanion: (type: CompanionType) => {
                const companion = COMPANIONS.find((c) => c.type === type);
                if (!companion || !companion.githubStarRequired) return false;
                const state = get();
                if (state.unlockedCompanions.includes(type)) return false;
                set((s) => ({
                    unlockedCompanions: [...s.unlockedCompanions, type],
                }));
                const after = get();
                if (after.unlockedCompanions.length >= COMPANIONS.length) get().unlockAchievement('all_animals', 0, 0);
                return true;
            },

            markSessionDoubled: () => {
                set({ hasDoubledCurrentSession: true });
            },

            clearSessionDoubled: () => {
                set({ hasDoubledCurrentSession: false });
            },

            renameCompanion: (type: CompanionType, name: string) => {
                const trimmed = name.trim();
                if (!trimmed || trimmed.length > 20) return;
                const state = get();
                if (!state.unlockedCompanions?.includes(type)) return;
                const defaultName = COMPANIONS.find((c) => c.type === type)?.name ?? type;
                if (trimmed === defaultName) {
                    set((s) => {
                        const next = { ...(s.companionNames || {}) };
                        delete next[type];
                        return { companionNames: next };
                    });
                    return;
                }
                set((s) => ({
                    companionNames: { ...(s.companionNames || {}), [type]: trimmed },
                }));
            },

            getCompanionName: (type: CompanionType) => {
                const state = get();
                return state.companionNames?.[type] ?? COMPANIONS.find((c) => c.type === type)?.name ?? type;
            },

            unlockAchievement: (id: string, xp = 0, coin = 0) => {
                const a = get().achievements || {};
                if (a[id]) return;
                set({ achievements: { ...a, [id]: true } });
                if (xp) get().addXP(xp);
                if (coin) get().addCurrency(coin);
            },

            purchaseXPBoost: () => {
                const state = get();
                if (state.currency < BOOST_COST) return false;
                set({
                    currency: state.currency - BOOST_COST,
                    boostUntil: Date.now() + BOOST_DURATION_MS,
                });
                return true;
            },

            purchaseStreakShield: () => {
                const state = get();
                if (state.currency < SHIELD_COST) return false;
                set({
                    currency: state.currency - SHIELD_COST,
                    streakShieldUntil: Date.now() + SHIELD_DURATION_MS,
                });
                return true;
            },

            purchaseCompanionColor: (type: CompanionType, color: string) => {
                const state = get();
                if (!state.unlockedCompanions.includes(type)) return false;
                if (state.currency < COLOR_COST) return false;
                set((s) => ({
                    currency: s.currency - COLOR_COST,
                    companionColors: { ...(s.companionColors || {}), [type]: color },
                }));
                return true;
            },

            isBoostActive: () => {
                const b = get().boostUntil;
                return b !== null && Date.now() < b;
            },

            isShieldActive: () => {
                const s = get().streakShieldUntil;
                return s !== null && Date.now() < s;
            },

            canWatchDailyBonus: () => {
                const today = getDateKeyWithOffset(0);
                return get().dailyBonusDateKey !== today;
            },

            recordDailyBonus: () => {
                const today = getDateKeyWithOffset(0);
                set({ dailyBonusDateKey: today });
            },
        }),
        {
            name: 'user-storage',
            version: 15,
            migrate: (persistedState: unknown, version: number) => {
                const state = persistedState as Record<string, unknown>;
                if (version < 15) {
                    for (const key of REMOVED_PERSIST_KEYS) {
                        delete state[key];
                    }
                }
                return persistedState;
            },
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
