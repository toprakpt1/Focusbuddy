import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, StyleSheet, ScrollView, Pressable, Switch, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { hapticTap } from '../../src/utils/haptics';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { captureRef } from 'react-native-view-shot';

import { Text } from '../../src/components/ui/Text';
import { Card } from '../../src/components/ui/Card';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { CharacterDisplay } from '../../src/components/character/CharacterDisplay';
import { useUserStore } from '../../src/stores/useUserStore';
import { useThemeStore, type ThemeId } from '../../src/stores/useThemeStore';
import { formatDuration, getLevelProgress } from '../../src/utils/formatters';
import { useTheme } from '../../src/constants/theme';
import {
    Flame,
    Timer,
    Trophy,
    Palette,
    Moon,
    Sun,
    Flower2,
    Zap,
    Star,
    Settings,
    Award,
    Crown,
    Sparkles,
    Lock,
    ChevronDown,
} from 'lucide-react-native';
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const ACHIEVEMENTS: { id: string; Icon: React.ElementType }[] = [
    { id: 'first_session', Icon: Award },
    { id: 'streak_7', Icon: Flame },
    { id: 'streak_30', Icon: Trophy },
    { id: 'total_10h', Icon: Timer },
    { id: 'total_100h', Icon: Crown },
    { id: 'level_25', Icon: Star },
    { id: 'all_animals', Icon: Sparkles },
];
import { useRouter } from 'expo-router';
import { getTheme } from '../../src/constants/theme';

const THEME_OPTIONS: { id: ThemeId; labelKey: string; Icon: React.ElementType }[] = [
    { id: 'default', labelKey: 'profile.theme_pastel', Icon: Flower2 },
    { id: 'dark', labelKey: 'profile.theme_dark', Icon: Moon },
    { id: 'white', labelKey: 'profile.theme_white', Icon: Sun },
    { id: 'ocean', labelKey: 'profile.theme_ocean', Icon: Zap },
    { id: 'rose', labelKey: 'profile.theme_rose', Icon: Star },
    { id: 'forest', labelKey: 'profile.theme_forest', Icon: Trophy },
    { id: 'lavender', labelKey: 'profile.theme_lavender', Icon: Sparkles },
    { id: 'graphite', labelKey: 'profile.theme_graphite', Icon: Crown },
];
import { FocusHeatmap } from '../../src/components/profile/FocusHeatmap';
import { TabTransition, Stagger, Hero } from '../../src/components/TabTransition';

interface ExtendedDayStat {
    key: string;
    duration: number;
    count: number;
}

const formatDayKey = (date: Date): string => {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
};

function getLastNDays(
    history: Record<string, { count: number; duration: number }>,
    days: number
): ExtendedDayStat[] {
    const result: ExtendedDayStat[] = [];
    const cursor = new Date();
    cursor.setHours(0, 0, 0, 0);
    cursor.setDate(cursor.getDate() - (days - 1));
    for (let i = 0; i < days; i++) {
        const key = formatDayKey(cursor);
        const entry = history[key];
        result.push({ key, duration: entry?.duration ?? 0, count: entry?.count ?? 0 });
        cursor.setDate(cursor.getDate() + 1);
    }
    return result;
}

function sumDayStats(days: ExtendedDayStat[]): { totalDuration: number; totalSessions: number } {
    return days.reduce(
        (acc, d) => ({
            totalDuration: acc.totalDuration + d.duration,
            totalSessions: acc.totalSessions + d.count,
        }),
        { totalDuration: 0, totalSessions: 0 }
    );
}

function ExtendedStatsSection({
    history,
}: {
    history: Record<string, { count: number; duration: number }>;
}) {
    const theme = useTheme();
    const { t } = useTranslation();
    const [range, setRange] = useState<'week' | 'month'>('week');
    const days = useMemo(() => getLastNDays(history, range === 'week' ? 7 : 30), [history, range]);
    const totals = useMemo(() => sumDayStats(days), [days]);
    const maxDuration = useMemo(
        () => days.reduce((m, d) => Math.max(m, d.duration), 0),
        [days]
    );
    const safeMax = maxDuration > 0 ? maxDuration : 1;
    return (
        <Card style={{ gap: theme.spacing.md }}>
            <View style={{ flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const }}>
                <Text size="lg" weight="semibold">
                    {t('profile.stats_title')}
                </Text>
                <View style={{ flexDirection: 'row' as const, backgroundColor: theme.colors.backgrounds.subtle, borderRadius: theme.radius.md, padding: 2 }}>
                    {(['week', 'month'] as const).map((r) => (
                        <Pressable
                            key={r}
                            onPress={() => setRange(r)}
                            style={{
                                paddingHorizontal: theme.spacing.md,
                                paddingVertical: theme.spacing.xs,
                                borderRadius: theme.radius.sm,
                                backgroundColor: range === r ? theme.colors.primary.cat : 'transparent',
                            }}
                        >
                            <Text
                                size="sm"
                                weight="semibold"
                                color={range === r ? '#FFFFFF' : theme.colors.text.secondary}
                            >
                                {r === 'week' ? t('profile.stats_week') : t('profile.stats_month')}
                            </Text>
                        </Pressable>
                    ))}
                </View>
            </View>
            <View style={{ flexDirection: 'row' as const, alignItems: 'flex-end' as const, gap: 3, height: 110 }}>
                {days.map((d) => (
                    <View
                        key={d.key}
                        style={{
                            flex: 1,
                            height: `${Math.max(4, (d.duration / safeMax) * 100)}%` as `${number}%`,
                            backgroundColor: d.duration > 0 ? theme.colors.primary.cat : theme.colors.backgrounds.subtle,
                            borderRadius: 3,
                            opacity: d.duration > 0 ? 1 : 0.6,
                        }}
                    />
                ))}
            </View>
            <View style={{ flexDirection: 'row' as const, justifyContent: 'space-around' as const }}>
                <View style={{ alignItems: 'center' as const }}>
                    <Text size="xl" weight="bold">{formatDuration(totals.totalDuration)}</Text>
                    <Text size="sm" color={theme.colors.text.secondary}>
                        {t('profile.stats_total_time')}
                    </Text>
                </View>
                <View style={{ alignItems: 'center' as const }}>
                    <Text size="xl" weight="bold">{totals.totalSessions}</Text>
                    <Text size="sm" color={theme.colors.text.secondary}>
                        {t('profile.stats_sessions')}
                    </Text>
                </View>
            </View>
        </Card>
    );
}
export default function ProfileScreen() {
    const theme = useTheme();
    const router = useRouter();
    const { t } = useTranslation();
    const themeId = useThemeStore((s) => s.themeId);
    const followSystem = useThemeStore((s) => s.followSystem);
    const setTheme = useThemeStore((s) => s.setTheme);
    const setFollowSystem = useThemeStore((s) => s.setFollowSystem);
    const shotRef = useRef<View>(null);
    const snapBusy = useRef(false);
    const snapOpacity = useSharedValue(0);
    const [snapshot, setSnapshot] = useState<string | null>(null);
    const clearSnapshot = () => {
        setSnapshot(null);
        snapBusy.current = false;
    };
    const handleThemeSelect = (id: ThemeId) => {
        hapticTap();
        if (id === themeId && !followSystem) return;
        if (snapBusy.current) {
            setTheme(id);
            return;
        }
        snapBusy.current = true;
        captureRef(shotRef, { format: 'png', quality: 0.8, result: 'tmpfile' })
            .then((uri) => {
                setSnapshot(uri);
                snapOpacity.value = 1;
                setTheme(id);
                snapOpacity.value = withTiming(
                    0,
                    { duration: 380, easing: Easing.out(Easing.cubic) },
                    (finished) => {
                        if (finished) runOnJS(clearSnapshot)();
                    }
                );
            })
            .catch(() => {
                snapBusy.current = false;
                setTheme(id);
            });
    };
    const {
        activeCompanion,
        level,
        xp,
        streak,
        totalFocusTime,
        sessionsToday,
        history,
        achievements,
    } = useUserStore();
    const [showAllThemes, setShowAllThemes] = useState(
        () => themeId !== 'default' && themeId !== 'dark' && themeId !== 'white'
    );
    const visibleThemeOptions = showAllThemes ? THEME_OPTIONS : THEME_OPTIONS.slice(0, 3);
    const handleThemePress = (id: ThemeId) => {
        handleThemeSelect(id);
    };
    const levelProgress = getLevelProgress(xp, level);
    const xpForNext = level * 100;

    const styles = useMemo(() => StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.colors.backgrounds.main,
        },
        content: {
            padding: theme.spacing.lg,
            gap: theme.spacing.lg,
        },
        characterSection: {
            alignItems: 'center' as const,
            paddingVertical: theme.spacing.lg,
        },
        levelCard: { gap: theme.spacing.md },
        levelHeader: {
            flexDirection: 'row' as const,
            justifyContent: 'center' as const,
            alignItems: 'center' as const,
            gap: theme.spacing.sm,
        },
        xpText: { textAlign: 'center' as const },
        statsGrid: {
            flexDirection: 'row' as const,
            gap: theme.spacing.md,
        },
        statCard: {
            flex: 1,
            alignItems: 'center' as const,
            gap: theme.spacing.xs,
            paddingVertical: theme.spacing.lg,
        },
        activityCard: { gap: theme.spacing.md },
        sectionHeader: {
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            gap: theme.spacing.sm,
            marginBottom: theme.spacing.sm
        },
        themeRow: {
            flexDirection: 'row' as const,
            flexWrap: 'wrap' as const,
            gap: theme.spacing.sm,
        },
        todayStats: {
            flexDirection: 'row' as const,
            justifyContent: 'space-around' as const,
            paddingTop: theme.spacing.md,
        },
        todayStat: {
            alignItems: 'center' as const,
            gap: theme.spacing.xs,
        },
        iconWrapper: {
            padding: theme.spacing.sm,
            borderRadius: theme.radius.full,
            backgroundColor: theme.colors.backgrounds.subtle,
            marginBottom: theme.spacing.xs,
        },
        header: {
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            justifyContent: 'space-between' as const,
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.md,
        },
        settingsButton: {
            padding: theme.spacing.sm,
            borderRadius: theme.radius.full,
            backgroundColor: theme.colors.backgrounds.subtle,
        },
        achievementGrid: {
            flexDirection: 'row' as const,
            flexWrap: 'wrap' as const,
            gap: theme.spacing.sm,
        },
        achievementBadge: {
            width: '48%' as const,
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            gap: theme.spacing.sm,
            padding: theme.spacing.sm,
            borderRadius: theme.radius.md,
            borderWidth: 1,
        },
    }), [theme]);
    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View ref={shotRef} collapsable={false} style={{ flex: 1 }}>
            <TabTransition name="profile">
            <Hero name="profile">
            <View style={styles.header}>
                <Text size="xl" weight="bold">{t('common.profile')}</Text>
                <Pressable
                    onPress={() => router.push('/settings')}
                    style={styles.settingsButton}
                >
                    <Settings size={24} color={theme.colors.text.primary} />
                </Pressable>
            </View>

            </Hero>
            <ScrollView contentContainerStyle={styles.content}>
            <Stagger name="profile" variant="fade" itemDelay={35} startDelay={140} gap={theme.spacing.lg}>
                {/* Theme Picker */}
                <Card>
                    <View style={styles.sectionHeader}>
                        <Palette size={20} color={theme.colors.text.primary} />
                        <Text size="lg" weight="semibold">
                            {t('profile.theme')}
                        </Text>
                    </View>
                    <View style={[styles.themeRow, followSystem && { opacity: 0.5 }]} pointerEvents={followSystem ? 'none' : 'auto'}>
                        {visibleThemeOptions.map((opt) => (
                            <ThemeOptionCard
                                key={opt.id}
                                option={opt}
                                selected={themeId === opt.id}
                                label={t(opt.labelKey)}
                                onPress={() => handleThemePress(opt.id)}
                                currentTheme={theme}
                            />
                        ))}
                    </View>
                    <Pressable
                        onPress={() => {
                            hapticTap();
                            setShowAllThemes((v) => !v);
                        }}
                        hitSlop={8}
                        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: theme.spacing.sm }}
                    >
                        <Text size="sm" weight="semibold" color={theme.colors.primary.cat}>
                            {showAllThemes ? t('profile.show_less_themes') : t('profile.view_all_themes')}
                        </Text>
                        <ChevronDown size={16} color={theme.colors.primary.cat} style={{ transform: [{ rotate: showAllThemes ? '180deg' : '0deg' }] }} />
                    </Pressable>
                    {followSystem && (
                        <Text size="xs" color={theme.colors.text.secondary} style={{ marginTop: theme.spacing.sm, textAlign: 'center' }}>
                            {t('profile.follow_system_hint')}
                        </Text>
                    )}
                </Card>
                {/* Character Display */}
                <View style={styles.characterSection}>
                    <CharacterDisplay
                        type={activeCompanion}
                        mood="happy"
                        size="lg"
                        animated={true}
                    />
                </View>

                {/* Level Card */}
                <Card style={styles.levelCard}>
                    <View style={styles.levelHeader}>
                        <Text size="xl" weight="bold">
                            {t('profile.level', { level })}
                        </Text>
                        <Trophy size={24} color={theme.colors.accents.xp} fill={theme.colors.accents.xp} />
                    </View>
                    <ProgressBar
                        progress={levelProgress}
                        color={theme.colors.accents.xp}
                        height={12}
                    />
                    <Text size="sm" color={theme.colors.text.secondary} style={styles.xpText}>
                        {xp} / {xpForNext} XP
                    </Text>
                </Card>

                {/* Stats Grid */}
                <View style={styles.statsGrid}>
                    <Card style={styles.statCard}>
                        <View style={styles.iconWrapper}>
                            <Flame size={32} color={theme.colors.primary.cat} fill={theme.colors.primary.cat} fillOpacity={0.2} />
                        </View>
                        <Text size="xl" weight="bold" align="center">{streak}</Text>
                        <Text size="sm" color={theme.colors.text.secondary} align="center">{t('profile.streak')}</Text>
                    </Card>
                    <Card style={styles.statCard}>
                        <View style={styles.iconWrapper}>
                            <Timer size={32} color={theme.colors.primary.cat} />
                        </View>
                        <Text size="xl" weight="bold" align="center">{formatDuration(totalFocusTime)}</Text>
                        <Text size="sm" color={theme.colors.text.secondary} align="center">{t('profile.total_focus')}</Text>
                    </Card>
                </View>

                {/* Focus Heatmap */}
                <Card style={styles.activityCard}>
                    <FocusHeatmap data={history || {}} />
                </Card>

                {/* Today's Stats */}
                <Card>
                    <Text size="lg" weight="semibold" style={{ marginBottom: theme.spacing.sm }}>{t('profile.daily_progress')}</Text>
                    <View style={styles.todayStats}>
                        <View style={styles.todayStat}>
                            <Zap size={24} color={theme.colors.primary.cat} style={{ marginBottom: 4 }} />
                            <Text size="xxl" weight="bold" color={theme.colors.primary.cat}>{sessionsToday}</Text>
                            <Text size="sm" color={theme.colors.text.secondary}>{t('profile.sessions')}</Text>
                        </View>
                        <View style={styles.todayStat}>
                            <Star size={24} color={theme.colors.accents.xp} fill={theme.colors.accents.xp} style={{ marginBottom: 4 }} />
                            <Text size="xxl" weight="bold" color={theme.colors.accents.xp}>{sessionsToday * 25}</Text>
                            <Text size="sm" color={theme.colors.text.secondary}>{t('profile.xp_gained')}</Text>
                        </View>
                    </View>
                </Card>
                {/* Extended Stats */}
                <ExtendedStatsSection history={history || {}} />

                {/* Achievements */}
                <Card>
                    <View style={styles.sectionHeader}>
                        <Award size={20} color={theme.colors.text.primary} />
                        <Text size="lg" weight="semibold">{t('profile.achievements_title')}</Text>
                    </View>
                    <View style={styles.achievementGrid}>
                        {ACHIEVEMENTS.map((a) => {
                            const unlocked = !!achievements?.[a.id];
                            const Icon = a.Icon;
                            return (
                                <View
                                    key={a.id}
                                    style={[
                                        styles.achievementBadge,
                                        {
                                            backgroundColor: unlocked ? theme.colors.primary.cat + '15' : theme.colors.backgrounds.subtle,
                                            borderColor: unlocked ? theme.colors.primary.cat : theme.colors.ui.border,
                                            opacity: unlocked ? 1 : 0.6,
                                        },
                                    ]}
                                >
                                    <Icon size={20} color={unlocked ? theme.colors.primary.cat : theme.colors.text.secondary} />
                                    <View style={{ flex: 1 }}>
                                        <Text size="sm" weight="semibold" numberOfLines={1}>
                                            {t(`achievements.${a.id}.title`)}
                                        </Text>
                                        <Text size="xs" color={theme.colors.text.secondary} numberOfLines={1}>
                                            {t(`achievements.${a.id}.desc`)}
                                        </Text>
                                    </View>
                                    {unlocked ? (
                                        <Crown size={14} color={theme.colors.primary.cat} />
                                    ) : (
                                        <Lock size={14} color={theme.colors.text.secondary} />
                                    )}
                                </View>
                            );
                        })}
                    </View>
                </Card>
            </Stagger>
            </ScrollView>
            </TabTransition>
            {snapshot !== null && (
                <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: snapOpacity }]}>
                    <Image source={{ uri: snapshot }} style={{ flex: 1 }} resizeMode="cover" />
                </Animated.View>
            )}
            </View>
        </SafeAreaView >
    );
}

function ThemeOptionCard({
    option,
    selected,
    label,
    onPress,
    currentTheme,
}: {
    option: { id: ThemeId; labelKey: string; Icon: React.ElementType };
    selected: boolean;
    label: string;
    onPress: () => void;
    currentTheme: ReturnType<typeof useTheme>;
}) {
    const previewTheme = getTheme(option.id);
    const scale = useSharedValue(1);
    const prevSelected = useRef(selected);
    useEffect(() => {
        if (selected && !prevSelected.current) {
            scale.value = 0.96;
            scale.value = withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) });
        }
        prevSelected.current = selected;
    }, [selected, scale]);
    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));
    const handlePressIn = () => {
        scale.value = withTiming(0.97, { duration: 100, easing: Easing.out(Easing.ease) });
    };
    const handlePressOut = () => {
        scale.value = withTiming(1, { duration: 150, easing: Easing.out(Easing.ease) });
    };

    return (
        <AnimatedPressable
            onPress={onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={[
                {
                    flexGrow: 1,
                    flexBasis: '30%',
                    paddingVertical: currentTheme.spacing.md,
                    paddingHorizontal: currentTheme.spacing.sm,
                    borderRadius: currentTheme.radius.sm,
                    borderWidth: 1,
                    borderColor: selected ? currentTheme.colors.primary.cat : currentTheme.colors.ui.border,
                    gap: currentTheme.spacing.sm,
                    backgroundColor: selected ? currentTheme.colors.backgrounds.cardSolid : currentTheme.colors.backgrounds.subtle,
                },
                animatedStyle,
            ]}
        >
            <View
                style={{
                    height: 74,
                    borderRadius: currentTheme.radius.xs,
                    borderWidth: 1,
                    borderColor: previewTheme.colors.ui.border,
                    backgroundColor: previewTheme.colors.backgrounds.main,
                    overflow: 'hidden',
                    justifyContent: 'space-between',
                    padding: currentTheme.spacing.sm,
                }}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <option.Icon size={16} color={previewTheme.colors.primary.cat} />
                    <View style={{ flexDirection: 'row', gap: 6 }}>
                        <View
                            style={{
                                width: 18,
                                height: 18,
                                borderRadius: currentTheme.radius.xs,
                                borderWidth: 1,
                                borderColor: previewTheme.colors.ui.borderStrong,
                                backgroundColor: previewTheme.colors.backgrounds.cardSolid,
                            }}
                        />
                        <View
                            style={{
                                width: 18,
                                height: 18,
                                borderRadius: currentTheme.radius.xs,
                                borderWidth: 1,
                                borderColor: previewTheme.colors.primary.cat,
                                backgroundColor: previewTheme.colors.primary.cat,
                            }}
                        />
                    </View>
                </View>
                <View style={{ gap: 6 }}>
                    <View
                        style={{
                            height: 7,
                            width: '82%',
                            borderRadius: 3,
                            backgroundColor: previewTheme.colors.text.primary,
                            opacity: 0.85,
                        }}
                    />
                    <View
                        style={{
                            height: 7,
                            width: '58%',
                            borderRadius: 3,
                            backgroundColor: previewTheme.colors.text.secondary,
                            opacity: 0.45,
                        }}
                    />
                </View>
                {false && (
                    <View style={{ position: 'absolute', top: 6, right: 6, borderRadius: 999, padding: 4, backgroundColor: 'rgba(0,0,0,0.45)' }}>
                        <Lock size={12} color="#fff" />
                    </View>
                )}
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                    <option.Icon
                        size={18}
                        color={selected ? currentTheme.colors.primary.cat : currentTheme.colors.text.secondary}
                    />
                    <Text
                        size="sm"
                        weight={selected ? 'semibold' : 'medium'}
                        color={selected ? currentTheme.colors.text.primary : currentTheme.colors.text.secondary}
                    >
                        {label}
                    </Text>
                </View>
                <View
                    style={{
                        width: 8,
                        height: 8,
                        borderRadius: 999,
                        backgroundColor: selected ? currentTheme.colors.primary.cat : currentTheme.colors.ui.border,
                    }}
                />
            </View>
        </AnimatedPressable>
    );
}
