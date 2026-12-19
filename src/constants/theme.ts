import { useThemeStore } from '../stores/useThemeStore';
import type { ThemeId } from '../stores/useThemeStore';

const spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
    xxxl: 64,
} as const;

const radius = {
    xs: 8,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 24,
    full: 9999,
} as const;

const baseShadows = {
    light: {
        soft: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
        medium: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 6 },
        strong: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 12 },
    },
    dark: {
        soft: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 3 },
        medium: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 6 },
        strong: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 20, elevation: 12 },
    },
} as const;

function glowShadow(color: string, opacity = 0.35) {
    return { shadowColor: color, shadowOffset: { width: 0, height: 0 }, shadowOpacity: opacity, shadowRadius: 14, elevation: 8 };
}

/** Default theme — primary-100/200/300, accent, bg-100/200/300 */
const defaultTheme = {
    colors: {
        primary: {
            cat: '#C86B3C',
            dog: '#A95534',
            panda: '#7A3E28',
            fox: '#76513F',
            owl: '#6B637D',
            rabbit: '#D8956C',
            bear: '#8D5524',
            quokka: '#D4A017',
            penguin: '#4A6FA5',
            capybara: '#B07A3B',
            otter: '#8B7355',
        },
        backgrounds: {
            main: '#F6EEE2',
            card: 'rgba(235,223,208,0.92)',
            cardSolid: '#EBDFD0',
            subtle: '#E2D5C4',
            overlay: 'rgba(0,0,0,0.5)',
            focus: '#C9B79F',
        },
        text: {
            primary: '#241B15',
            secondary: '#5C4F45',
            inverse: '#FFF8F1',
            muted: '#76675C',
        },
        accents: {
            success: '#6F7B4B',
            warning: '#B55E3C',
            streak: '#D8BA83',
            xp: '#C86B3C',
        },
        ui: {
            border: 'rgba(36,27,21,0.12)',
            borderStrong: 'rgba(36,27,21,0.24)',
            shadow: '#000000',
            disabled: '#C9B79F',
        },
        glow: {
            primary: 'rgba(200,107,60,0.22)',
            streak: 'rgba(216,186,131,0.24)',
            xp: 'rgba(200,107,60,0.2)',
        },
    },
    spacing,
    radius,
    shadows: { ...baseShadows.light, glow: glowShadow('#C86B3C') },
} as const;

/** Dark theme — primary-100/200/300, accent, bg-100/200/300 */
const darkTheme = {
    colors: {
        primary: {
            cat: '#8DAA6D',
            dog: '#708B57',
            panda: '#556946',
            fox: '#A06C49',
            owl: '#8E86A3',
            rabbit: '#C38A5A',
            bear: '#C49A6C',
            quokka: '#C9A36D',
            penguin: '#7BA3C9',
            capybara: '#C9A67D',
            otter: '#A8C3B0',
        },
        backgrounds: {
            main: '#171614',
            card: 'rgba(31,29,26,0.94)',
            cardSolid: '#1F1D1A',
            subtle: '#292621',
            overlay: 'rgba(0,0,0,0.7)',
            focus: '#11100E',
        },
        text: {
            primary: '#F4F1EA',
            secondary: '#B8B0A4',
            inverse: '#171614',
            muted: '#948B7E',
        },
        accents: {
            success: '#8DAA6D',
            warning: '#C47452',
            streak: '#85725C',
            xp: '#C9A36D',
        },
        ui: {
            border: 'rgba(244,241,234,0.1)',
            borderStrong: 'rgba(244,241,234,0.18)',
            shadow: '#000000',
            disabled: '#35312B',
        },
        glow: {
            primary: 'rgba(141,170,109,0.18)',
            streak: 'rgba(133,114,92,0.22)',
            xp: 'rgba(201,163,109,0.18)',
        },
    },
    spacing,
    radius,
    shadows: {
        soft: { ...baseShadows.dark.soft, shadowColor: '#000' },
        medium: baseShadows.dark.medium,
        strong: baseShadows.dark.strong,
        glow: { ...glowShadow('#8DAA6D', 0.4), shadowRadius: 16 },
    },
} as const;

/** Light theme — primary-100/200/300, accent, bg-100/200/300 */
const whiteTheme = {
    colors: {
        primary: {
            cat: '#A55A2A',
            dog: '#C07A47',
            panda: '#D9C189',
            fox: '#6C8B67',
            owl: '#4E556B',
            rabbit: '#D6966B',
            bear: '#8B5A2B',
            quokka: '#C19A2E',
            penguin: '#4A6FA5',
            capybara: '#8B6F47',
            otter: '#9A7B5A',
        },
        backgrounds: {
            main: '#FCFBF8',
            card: 'rgba(244,240,232,0.96)',
            cardSolid: '#F4F0E8',
            subtle: '#ECE7DD',
            overlay: 'rgba(0,0,0,0.4)',
            focus: '#E4DDD1',
        },
        text: {
            primary: '#201A17',
            secondary: '#62564E',
            inverse: '#FFFDFC',
            muted: '#7B6F66',
        },
        accents: {
            success: '#6C8B67',
            warning: '#B86F42',
            streak: '#C8B28A',
            xp: '#A55A2A',
        },
        ui: {
            border: 'rgba(32,26,23,0.1)',
            borderStrong: 'rgba(32,26,23,0.18)',
            shadow: '#000000',
            disabled: '#D9D1C5',
        },
        glow: {
            primary: 'rgba(165,90,42,0.14)',
            streak: 'rgba(200,178,138,0.18)',
            xp: 'rgba(165,90,42,0.14)',
        },
    },
    spacing,
    radius,
    shadows: { ...baseShadows.light, glow: glowShadow('#A55A2A') },
} as const;

/** Ocean theme — mint/turquoise/void. Premium subscription. */
const oceanTheme = {
    colors: {
        primary: {
            cat: '#3EB488',
            dog: '#4A909E',
            panda: '#5DA8B8',
            fox: '#6C8B8B',
            owl: '#7A99A0',
            rabbit: '#5DA8B8',
            bear: '#6C8B8B',
            quokka: '#7ABA9C',
            penguin: '#5DA8B8',
            capybara: '#6C8B8B',
            otter: '#7ABA9C',
        },
        backgrounds: {
            main: '#0E1A1F',
            card: 'rgba(14,26,31,0.92)',
            cardSolid: '#1A2D35',
            subtle: '#233E4A',
            overlay: 'rgba(14,26,31,0.7)',
            focus: '#1A2D35',
        },
        text: {
            primary: '#E6F2F0',
            secondary: '#A9C1BC',
            inverse: '#0E1A1F',
            muted: '#7D9D9D',
        },
        accents: {
            success: '#7ABA9C',
            warning: '#C77B4F',
            streak: '#7AD0B8',
            xp: '#3EB488',
        },
        ui: {
            border: 'rgba(230,242,240,0.12)',
            borderStrong: 'rgba(230,242,240,0.24)',
            shadow: '#000000',
            disabled: '#7D9D9D',
        },
        glow: {
            primary: 'rgba(62,180,136,0.22)',
            streak: 'rgba(122,208,184,0.24)',
            xp: 'rgba(62,180,136,0.2)',
        },
    },
    spacing,
    radius,
    shadows: { ...baseShadows.dark, glow: glowShadow('#3EB488') },
} as const;

/** Rose theme — rose gold/pink/gray. Premium subscription. */
const roseTheme = {
    colors: {
        primary: {
            cat: '#D47A9E',
            dog: '#B55A7A',
            panda: '#A64E70',
            fox: '#9A4568',
            owl: '#8E3D61',
            rabbit: '#D47A9E',
            bear: '#C06DA0',
            quokka: '#D47A9E',
            penguin: '#B55A7A',
            capybara: '#8E3D61',
            otter: '#D47A9E',
        },
        backgrounds: {
            main: '#1C1A1F',
            card: 'rgba(28,26,31,0.94)',
            cardSolid: '#2A2730',
            subtle: '#3A3542',
            overlay: 'rgba(0,0,0,0.6)',
            focus: '#2A2730',
        },
        text: {
            primary: '#F8F2F4',
            secondary: '#C3ADB9',
            inverse: '#1C1A1F',
            muted: '#8A7F8E',
        },
        accents: {
            success: '#7ECA9C',
            warning: '#C77B4F',
            streak: '#E8B4C8',
            xp: '#D47A9E',
        },
        ui: {
            border: 'rgba(248,242,244,0.12)',
            borderStrong: 'rgba(248,242,244,0.24)',
            shadow: '#000000',
            disabled: '#8A7F8E',
        },
        glow: {
            primary: 'rgba(212,122,158,0.22)',
            streak: 'rgba(232,180,200,0.24)',
            xp: 'rgba(212,122,158,0.2)',
        },
    },
    spacing,
    radius,
    shadows: { ...baseShadows.dark, glow: glowShadow('#D47A9E') },
} as const;

/** Forest theme — green/cream/brown. Premium subscription. */
const forestTheme = {
    colors: {
        primary: {
            cat: '#4A7C59',
            dog: '#8D5A2B',
            panda: '#6F4A1E',
            fox: '#4A7C59',
            owl: '#5D6B4A',
            rabbit: '#7A5C3A',
            bear: '#8D5524',
            quokka: '#9C7A4A',
            penguin: '#4A7C59',
            capybara: '#6F4A1E',
            otter: '#7ABA6A',
        },
        backgrounds: {
            main: '#F4F0E9',
            card: 'rgba(244,240,233,0.96)',
            cardSolid: '#E9E2D2',
            subtle: '#D9D0BD',
            overlay: 'rgba(0,0,0,0.4)',
            focus: '#E9E2D2',
        },
        text: {
            primary: '#2A2218',
            secondary: '#5A5142',
            inverse: '#F4F0E9',
            muted: '#8A7F75',
        },
        accents: {
            success: '#7ABA6A',
            warning: '#B86F42',
            streak: '#7A9E83',
            xp: '#4A7C59',
        },
        ui: {
            border: 'rgba(42,34,24,0.12)',
            borderStrong: 'rgba(42,34,24,0.24)',
            shadow: '#000000',
            disabled: '#C9B79F',
        },
        glow: {
            primary: 'rgba(74,124,89,0.22)',
            streak: 'rgba(122,158,131,0.24)',
            xp: 'rgba(74,124,89,0.2)',
        },
    },
    spacing,
    radius,
    shadows: { ...baseShadows.light, glow: glowShadow('#4A7C59') },
} as const;

/** Lavender theme — purple/lila/gray. Premium subscription. */
const lavenderTheme = {
    colors: {
        primary: {
            cat: '#7C5BA6',
            dog: '#9A7BB9',
            panda: '#A88FD0',
            fox: '#7C5BA6',
            owl: '#6C4A8E',
            rabbit: '#B6A3D6',
            bear: '#A88FD0',
            quokka: '#7C5BA6',
            penguin: '#9A7BB9',
            capybara: '#8E6A9C',
            otter: '#7ABA9C',
        },
        backgrounds: {
            main: '#15131E',
            card: 'rgba(21,19,30,0.94)',
            cardSolid: '#262336',
            subtle: '#3A354A',
            overlay: 'rgba(0,0,0,0.6)',
            focus: '#262336',
        },
        text: {
            primary: '#EDEBF5',
            secondary: '#A9A3B8',
            inverse: '#15131E',
            muted: '#7D7A8E',
        },
        accents: {
            success: '#7ABA9C',
            warning: '#C77B4F',
            streak: '#B6A3D6',
            xp: '#7C5BA6',
        },
        ui: {
            border: 'rgba(237,235,245,0.12)',
            borderStrong: 'rgba(237,235,245,0.24)',
            shadow: '#000000',
            disabled: '#7D7A8E',
        },
        glow: {
            primary: 'rgba(124,91,166,0.22)',
            streak: 'rgba(182,163,214,0.24)',
            xp: 'rgba(124,91,166,0.2)',
        },
    },
    spacing,
    radius,
    shadows: { ...baseShadows.dark, glow: glowShadow('#7C5BA6') },
} as const;

/** Graphite theme — pure black/white high-contrast. Premium subscription. */
const graphiteTheme = {
    colors: {
        primary: {
            cat: '#6C6C6C',
            dog: '#7A7A7A',
            panda: '#8A8A8A',
            fox: '#6C6C6C',
            owl: '#5A5A5A',
            rabbit: '#8A8A8A',
            bear: '#7A7A7A',
            quokka: '#9A9A9A',
            penguin: '#6C6C6C',
            capybara: '#8A8A8A',
            otter: '#7ABA9C',
        },
        backgrounds: {
            main: '#000000',
            card: 'rgba(15,15,15,0.96)',
            cardSolid: '#141414',
            subtle: '#242424',
            overlay: 'rgba(0,0,0,0.7)',
            focus: '#141414',
        },
        text: {
            primary: '#FFFFFF',
            secondary: '#B0B0B0',
            inverse: '#000000',
            muted: '#7A7A7A',
        },
        accents: {
            success: '#7ABA9C',
            warning: '#C77B4F',
            streak: '#A0A0A0',
            xp: '#6C6C6C',
        },
        ui: {
            border: 'rgba(255,255,255,0.12)',
            borderStrong: 'rgba(255,255,255,0.24)',
            shadow: '#000000',
            disabled: '#5A5A5A',
        },
        glow: {
            primary: 'rgba(108,108,108,0.22)',
            streak: 'rgba(160,160,160,0.24)',
            xp: 'rgba(108,108,108,0.2)',
        },
    },
    spacing,
    radius,
    shadows: { ...baseShadows.dark, glow: glowShadow('#6C6C6C') },
} as const;

export interface Theme {
    colors: {
        primary: { cat: string; dog: string; panda: string; fox: string; owl: string; rabbit: string; bear: string; quokka: string; penguin: string; capybara: string; otter: string };
        backgrounds: { main: string; card: string; cardSolid: string; subtle: string; overlay: string; focus: string };
        text: { primary: string; secondary: string; inverse: string; muted: string };
        accents: { success: string; warning: string; streak: string; xp: string };
        ui: { border: string; borderStrong: string; shadow: string; disabled: string };
        glow: { primary: string; streak: string; xp: string };
    };
    spacing: typeof spacing;
    radius: typeof radius;
    shadows: {
        soft: any;
        medium: any;
        strong: any;
        glow: any;
    };
}
export const THEMES: Record<ThemeId, Theme> = {
    default: defaultTheme,
    dark: darkTheme,
    white: whiteTheme,
    ocean: oceanTheme,
    rose: roseTheme,
    forest: forestTheme,
    lavender: lavenderTheme,
    graphite: graphiteTheme,
};

export function getTheme(id: ThemeId): Theme {
    return THEMES[id];
}

/** Current theme from store — use in components for reactive theme. */
export function useTheme(): Theme {
    const themeId = useThemeStore((s) => s.themeId);
    return THEMES[themeId];
}

/** For non-reactive usage (e.g. static styles before store is ready). */
export const THEME = defaultTheme;
