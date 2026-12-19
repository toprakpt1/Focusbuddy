// Character Types
export type CompanionType = 'cat' | 'dog' | 'panda' | 'fox' | 'owl' | 'rabbit' | 'bear' | 'quokka' | 'penguin' | 'capybara' | 'otter';
export type CharacterMood =
    | 'idle'
    | 'happy'
    | 'sad'
    | 'sleepy'
    | 'focused'
    | 'celebrating';

export interface Companion {
    id: CompanionType;
    name: string;
    unlocked: boolean;
    price?: number;
    color: string;
}

// Timer Types
export type TimerPhase = 'work' | 'shortBreak' | 'longBreak';
export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed' | 'abandoned';
export interface TimerState {
    timeLeft: number;
    totalTime: number;
    phase: TimerPhase;
    status: TimerStatus;
    sessionsCompleted: number;
}

export interface SessionRewards {
    leveledUp: boolean;
    newLevel?: number;
    unlockedCompanion?: CompanionType | null;
    xpEarned?: number;
    coinsEarned?: number;
    streakMultiplier?: number;
    durationMultiplier?: number;
    boostActive?: boolean;
}

export interface UserStats {
    xp: number;
    level: number;
    streak: number;
    totalFocusTime: number; // in seconds
    sessionsToday: number;
    currency: number;
    activeCompanion: CompanionType;
    lastSessionOutcome: 'none' | 'completed' | 'abandoned';
    unlockedCompanions: CompanionType[];
    lastSessionRewards: SessionRewards;
}

// Settings Types
export interface AppSettings {
    workDuration: number;      // in minutes
    shortBreakDuration: number;
    longBreakDuration: number;
    sessionsUntilLongBreak: number;
    hapticsEnabled: boolean;
}
