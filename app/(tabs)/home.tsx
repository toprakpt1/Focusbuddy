import React, { useMemo, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, withSequence, Easing } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Text } from '../../src/components/ui/Text';
import { Button } from '../../src/components/ui/Button';
import { Badge } from '../../src/components/ui/Badge';
import { Card } from '../../src/components/ui/Card';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { CharacterDisplay } from '../../src/components/character/CharacterDisplay';
import { usePomodoro } from '../../src/hooks/usePomodoro';
import { useUserStore } from '../../src/stores/useUserStore';
import { getCharacterMood } from '../../src/utils/characterMood';
import { useScreenSize } from '../../src/hooks/useScreenSize';
import { useTheme } from '../../src/constants/theme';
import { Flame, Star, Play, CircleDot, Gift, Shield } from 'lucide-react-native';
import { useSettingsStore } from '../../src/stores/useSettingsStore';
import { hapticMedium, hapticSuccess } from '../../src/utils/haptics';
import { TabTransition, Stagger } from '../../src/components/TabTransition';
export default function HomeScreen() {
    const theme = useTheme();
    const router = useRouter();
    const { t } = useTranslation();
    const { status, phase, timeLeft, formatTime, start } = usePomodoro();
    const {
        activeCompanion,
        streak,
        sessionsToday,
        lastSessionOutcome,
        setLastSessionOutcome,
        canWatchDailyBonus,
        recordDailyBonus,
        addCurrency,
        isShieldActive,
        onboardingComplete,
        totalFocusTime,
        xp,
    } = useUserStore();
    const { isSmall, scale } = useScreenSize();
    const focusDuration = useSettingsStore((s) => s.focusDuration);
    const isFirstFocus = onboardingComplete && sessionsToday === 0 && totalFocusTime === 0 && xp === 0;

    const pulse = useSharedValue(1);
    useEffect(() => {
        if (!isFirstFocus) return;
        pulse.value = withRepeat(
            withSequence(
                withTiming(1.04, { duration: 700, easing: Easing.inOut(Easing.ease) }),
                withTiming(1, { duration: 700, easing: Easing.inOut(Easing.ease) })
            ),
            -1,
            true
        );
    }, [isFirstFocus, pulse]);
    const pulseStyle = useAnimatedStyle(() => ({
        transform: [{ scale: pulse.value }],
    }));

    const styles = useMemo(() => StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.colors.backgrounds.main,
        },
        content: {
            flex: 1,
            paddingBottom: theme.spacing.md,
        },
        statsBar: {
            flexDirection: 'row' as const,
            justifyContent: 'center' as const,
            gap: theme.spacing.md,
            paddingVertical: theme.spacing.md,
            paddingHorizontal: theme.spacing.lg,
        },
        characterContainer: {
            justifyContent: 'center' as const,
            alignItems: 'center' as const,
            minHeight: 160,
            maxHeight: 200,
            paddingVertical: theme.spacing.sm,
        },
        characterGlow: {
            borderRadius: theme.radius.xl,
            padding: theme.spacing.xs,
        },
        timerContainer: {
            paddingHorizontal: theme.spacing.xl,
            marginBottom: theme.spacing.lg,
            alignItems: 'center' as const,
        },
        timerText: { letterSpacing: 2 },
        phaseLabel: {
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            gap: 6,
            marginTop: theme.spacing.xs,
            letterSpacing: 0.5,
        },
        actionContainer: {
            paddingHorizontal: theme.spacing.xl,
            marginBottom: theme.spacing.lg,
        },
        startButton: {
            width: '100%' as const,
            ...theme.shadows.glow,
        },
        progressContainer: {
            paddingHorizontal: theme.spacing.lg,
            paddingBottom: theme.spacing.lg,
        },
        progressCard: {
            backgroundColor: theme.colors.backgrounds.cardSolid,
            borderRadius: theme.radius.lg,
            borderWidth: 1,
            borderColor: theme.colors.ui.border,
            padding: theme.spacing.md,
        },
        progressTitle: { marginBottom: theme.spacing.xs },
        progressText: {
            marginTop: theme.spacing.xs,
            textAlign: 'center' as const,
        },
    }), [theme]);

    const mood = getCharacterMood(status, lastSessionOutcome, sessionsToday);

    const handleStart = () => {
        setLastSessionOutcome('none');
        hapticMedium();
        start();
        router.push('/focus');
    };

    const handleDailyBonusFree = () => {
        if (!canWatchDailyBonus()) {
            Alert.alert(t('shop.bonus_already_claimed'));
            return;
        }
        addCurrency(20);
        recordDailyBonus();
        hapticSuccess();
        Alert.alert(t('shop.bonus_coins_added', { coins: 20 }));
    };

    const handleStreakShield = () => {
        const until = Date.now() + 24 * 60 * 60 * 1000;
        useUserStore.setState({ streakShieldUntil: until });
        hapticSuccess();
        Alert.alert(t('shop.shield_active'));
    };

    const targetSessions = 8;
    const sessionProgress = sessionsToday / targetSessions;
    const showDailyBonus = canWatchDailyBonus();
    const showStreakShield = streak > 0 && sessionsToday === 0 && !isShieldActive();

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <TabTransition name="home" style={styles.content}>
            <Stagger name="home">
                {/* Stats Bar — glass-style badges */}
                <View style={styles.statsBar}>
                    <Badge icon={Flame} value={streak} color={theme.colors.accents.streak} />
                    <Badge icon={Star} value={sessionsToday * 25} color={theme.colors.accents.xp} />
                </View>

                {/* Character — centered with subtle space */}
                <View style={styles.characterContainer}>
                    <View style={styles.characterGlow}>
                        <CharacterDisplay
                            type={activeCompanion}
                            mood={mood}
                            size={isSmall ? "md" : "lg"}
                            animated={true}
                        />
                    </View>
                </View>

                {/* Timer Display — modern typography */}
                <View style={styles.timerContainer}>
                    <Text size={isSmall ? "huge" : "timer"} weight="bold" align="center" style={[styles.timerText, { transform: [{ scale }] }]}>
                        {formatTime(timeLeft)}
                    </Text>
                    <View style={styles.phaseLabel}>
                        <CircleDot size={14} color={phase === 'work' ? theme.colors.primary.cat : theme.colors.accents.xp} />
                        <Text size="md" color={theme.colors.text.secondary} align="center">
                            {phase === 'work' ? t('home.focus_time') : t('home.break_time')}
                        </Text>
                    </View>
                </View>

                {/* CTA — primary action with glow + onboarding pulse */}
                <View style={styles.actionContainer}>
                    <Animated.View style={isFirstFocus ? pulseStyle : undefined}>
                        <Button
                            label={isFirstFocus ? t('home.first_focus_pulse', { minutes: focusDuration }) : status === 'idle' ? t('home.start_focus') : t('home.continue')}
                            onPress={handleStart}
                            size="lg"
                            icon={Play}
                            style={styles.startButton}
                        />
                    </Animated.View>
                    {isFirstFocus ? (
                        <Text size="xs" color={theme.colors.text.secondary} align="center" style={{ marginTop: 8 }}>
                            {t('home.first_focus_hint', { minutes: focusDuration })}
                        </Text>
                    ) : null}
                </View>

                {showDailyBonus && (
                    <View style={styles.progressContainer}>
                        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderColor: theme.colors.primary.cat, borderWidth: 1 }}>
                            <Gift size={20} color={theme.colors.primary.cat} />
                            <View style={{ flex: 1 }}>
                                <Text weight="semibold">{t('home.daily_bonus_title')}</Text>
                                <Text size="sm" color={theme.colors.text.secondary}>{t('home.daily_bonus_desc_free')}</Text>
                            </View>
                            <Button
                                label={t('home.daily_bonus_claim')}
                                onPress={handleDailyBonusFree}
                                size="sm"
                            />
                        </Card>
                    </View>
                )}

                {showStreakShield && (
                    <View style={styles.progressContainer}>
                        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderColor: theme.colors.accents.streak, borderWidth: 1 }}>
                            <Shield size={20} color={theme.colors.accents.streak} />
                            <View style={{ flex: 1 }}>
                                <Text weight="semibold">{t('home.streak_shield_title')}</Text>
                                <Text size="sm" color={theme.colors.text.secondary}>{t('home.streak_shield_desc')}</Text>
                            </View>
                            <Button
                                label={t('home.streak_shield_action')}
                                onPress={handleStreakShield}
                                size="sm"
                            />
                        </Card>
                    </View>
                )}

                {/* Today's Progress — card-style section */}
                <View style={styles.progressContainer}>
                    <View style={styles.progressCard}>
                        <Text size="md" weight="semibold" style={styles.progressTitle}>
                            {t('home.summary')}
                        </Text>
                        <ProgressBar
                            progress={sessionProgress}
                            color={theme.colors.primary.cat}
                            height={10}
                        />
                        <Text size="sm" color={theme.colors.text.secondary} style={styles.progressText}>
                            {t('home.sessions_completed', { count: sessionsToday, total: targetSessions })}
                        </Text>
                    </View>
                </View>
            </Stagger>
            </TabTransition>
        </SafeAreaView>
    );
}
