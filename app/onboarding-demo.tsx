import React, { useEffect, useState, useMemo } from 'react';
import { View, StyleSheet, Pressable, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, FadeIn } from 'react-native-reanimated';
import { Text } from '../src/components/ui/Text';
import { Button } from '../src/components/ui/Button';
import { Card } from '../src/components/ui/Card';
import { ProgressBar } from '../src/components/ui/ProgressBar';
import { CharacterDisplay } from '../src/components/character/CharacterDisplay';
import { Sparkles } from 'lucide-react-native';
import Confetti from '../src/components/Confetti';
import { MountReveal } from '../src/components/TabTransition';
import { OnboardingDots } from '../src/components/onboarding/OnboardingDots';
import { useTheme } from '../src/constants/theme';
import type { CompanionType } from '../src/types';
import { useUserStore } from '../src/stores/useUserStore';

const DEMO_DURATION = 10;
const { height } = Dimensions.get('window');
const IS_SMALL_DEVICE = height < 700;

function isCompanionType(v: string | undefined): v is CompanionType {
    return v === 'cat' || v === 'dog' || v === 'fox' || v === 'rabbit' || v === 'panda' || v === 'owl' || v === 'bear' || v === 'penguin' || v === 'otter' || v === 'capybara' || v === 'quokka';
}

function getCompanionParam(value: string | string[] | undefined): CompanionType {
    const raw = Array.isArray(value) ? value[0] : value;
    return isCompanionType(raw) ? raw : 'cat';
}

function getStringParam(value: string | string[] | undefined, fallback: string): string {
    if (Array.isArray(value)) return value[0] ?? fallback;
    return typeof value === 'string' ? value : fallback;
}

export default function OnboardingDemoScreen() {
    const { t } = useTranslation();
    const theme = useTheme();
    const router = useRouter();
    const params = useLocalSearchParams<{ companion?: string; goal?: string }>();
    const companion: CompanionType = getCompanionParam(params.companion as string | string[] | undefined);
    const goal = getStringParam(params.goal as string | string[] | undefined, 'exam');

    const [secondsLeft, setSecondsLeft] = useState(DEMO_DURATION);
    const [finished, setFinished] = useState(false);
    const [rewardAnimated, setRewardAnimated] = useState(false);
    const completeOnboarding = useUserStore((s) => s.completeOnboarding);

    useEffect(() => {
        if (finished) return;
        if (secondsLeft <= 0) {
            setFinished(true);
            const tm = setTimeout(() => setRewardAnimated(true), 150);
            return () => clearTimeout(tm);
        }
        const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
        return () => clearTimeout(id);
    }, [secondsLeft, finished]);

    // Completion ekranındaki sallanarak oturma efekti
    const scale = useSharedValue(0);
    useEffect(() => {
        if (finished) {
            scale.value = withSpring(1, { damping: 10 });
        }
    }, [finished]);
    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    const progress = useMemo(() => 1 - secondsLeft / DEMO_DURATION, [secondsLeft]);

    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Focus ekranıyla birebir stiller
    const styles = useMemo(() => StyleSheet.create({
        container: { flex: 1, backgroundColor: theme.colors.backgrounds.focus },
        header: {
            flexDirection: 'row' as const,
            justifyContent: 'flex-end' as const,
            paddingHorizontal: theme.spacing.lg,
            paddingTop: theme.spacing.sm,
        },
        exitButton: {
            padding: theme.spacing.sm,
            borderRadius: theme.radius.full,
            backgroundColor: theme.colors.backgrounds.subtle,
        },
        progressContainer: {
            paddingHorizontal: theme.spacing.lg,
            marginTop: theme.spacing.md,
        },
        contentContainer: {
            flex: 1,
            paddingHorizontal: theme.spacing.lg,
            justifyContent: 'space-between' as const,
        },
        characterContainer: {
            flex: 1,
            justifyContent: 'center' as const,
            alignItems: 'center' as const,
            position: 'relative' as const,
        },
        glowEffect: {
            position: 'absolute' as const,
            width: 180,
            height: 180,
            borderRadius: 90,
            backgroundColor: (theme.colors.primary[companion] ?? theme.colors.primary.cat) + '20',
        },
        timerContainer: {
            alignItems: 'center' as const,
            paddingVertical: theme.spacing.lg,
        },
        timerText: {
            fontVariant: ['tabular-nums'] as any,
        },
        phaseText: {
            marginTop: theme.spacing.sm,
        },
        controls: {
            paddingBottom: theme.spacing.xl,
            gap: theme.spacing.md,
            alignItems: 'center' as const,
        },
        dotsRow: {
            paddingHorizontal: theme.spacing.lg,
            paddingTop: theme.spacing.sm,
        },
        warnPill: {
            flexDirection: 'row',
            alignItems: 'center' as const,
            gap: 6,
            paddingHorizontal: 14,
            paddingVertical: 10,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: theme.colors.accents.warning,
            backgroundColor: theme.colors.accents.warning + '1A',
        },
        // reward
        rewardScroll: {
            flexGrow: 1,
            paddingHorizontal: theme.spacing.lg,
            paddingTop: theme.spacing.lg,
            paddingBottom: theme.spacing.xl,
            gap: theme.spacing.lg,
            justifyContent: 'center',
        },
        rewardHeader: { alignItems: 'center', gap: 8 },
        rewardIconWrap: {
            width: 56,
            height: 56,
            borderRadius: 16,
            backgroundColor: theme.colors.backgrounds.subtle,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 4,
        },
        rewardCard: {
            gap: theme.spacing.md,
            alignItems: 'center',
            paddingVertical: theme.spacing.lg,
        },
        rewardRow: {
            flexDirection: 'row',
            gap: theme.spacing.md,
            flexWrap: 'wrap',
            justifyContent: 'center',
        },
        rewardPill: {
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: 999,
            borderWidth: 1,
            minWidth: 92,
            alignItems: 'center',
        },
        levelWrap: { width: '100%', gap: 6 },
        footer: { gap: theme.spacing.sm, marginTop: theme.spacing.md },
    }), [theme, companion]);

    const handleSkip = () => {
        setSecondsLeft(0);
        setFinished(true);
        setRewardAnimated(true);
    };

    const handleContinue = () => {
        completeOnboarding(companion);
        router.replace('/(tabs)/home');
    };

    if (finished) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.backgrounds.main }]} edges={['top', 'bottom']}>
                <Confetti count={50} />
                <Animated.View style={[{ flex: 1 }, animatedStyle]}>
                <Animated.ScrollView contentContainerStyle={styles.rewardScroll} showsVerticalScrollIndicator={false}>
                    <View style={styles.rewardHeader}>
                        <View style={styles.rewardIconWrap}>
                            <Sparkles size={28} color={theme.colors.primary[companion] ?? theme.colors.primary.cat} />
                        </View>
                        <Text size="xxl" weight="bold" align="center">{t('onboarding.demo_reward_title')}</Text>
                        <Text size="md" color={theme.colors.text.secondary} align="center">{t('onboarding.demo_reward_desc')}</Text>
                    </View>

                    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                        <CharacterDisplay type={companion} mood="happy" size={IS_SMALL_DEVICE ? 'md' : 'lg'} animated />
                    </View>

                    <Card style={styles.rewardCard}>
                        <View style={styles.rewardRow}>
                            <View style={[styles.rewardPill, { backgroundColor: theme.colors.backgrounds.subtle, borderColor: theme.colors.ui.border }]}>
                                <Text weight="bold" size="md">{t('onboarding.demo_xp')}</Text>
                            </View>
                            <View style={[styles.rewardPill, { backgroundColor: theme.colors.backgrounds.subtle, borderColor: theme.colors.ui.border }]}>
                                <Text weight="bold" size="md">{t('onboarding.demo_coin')}</Text>
                            </View>
                        </View>

                        <View style={styles.levelWrap}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                <Text size="sm" weight="semibold">{t('onboarding.demo_level')}</Text>
                                <Text size="sm" color={theme.colors.text.secondary}>25 / 100 XP</Text>
                            </View>
                            <ProgressBar
                                progress={rewardAnimated ? 0.25 : 0}
                                color={theme.colors.primary[companion] ?? theme.colors.primary.cat}
                                height={10}
                            />
                        </View>

                        <Text size="sm" color={theme.colors.text.secondary} align="center">
                            {t('onboarding.demo_subtitle')}
                        </Text>
                    </Card>
                    <View style={styles.footer}>
                        <Button label={t('onboarding.demo_continue')} onPress={handleContinue} size="lg" />
                    </View>
                </Animated.ScrollView>
                </Animated.View>
            </SafeAreaView>
        );
    }

    // Focus ekranının aynısı — sadece 10 saniyelik demo sayacı
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.dotsRow}>
                <OnboardingDots current={4} total={6} onBack={() => router.back()} />
            </View>
            <View style={styles.header}>
                <Pressable onPress={handleSkip} style={styles.exitButton} hitSlop={10}>
                    <X color={theme.colors.text.primary} size={24} />
                </Pressable>
            </View>
            <MountReveal duration={200}>
            <View style={styles.progressContainer}>
                <ProgressBar
                    progress={progress}
                    color={theme.colors.primary[companion] ?? theme.colors.primary.cat}
                    height={6}
                />
            </View>
            </MountReveal>

            <View style={styles.contentContainer}>
                <MountReveal scaleFrom={0.92} delay={60} duration={350} style={{ flex: 1 }}>
                <View style={styles.characterContainer}>
                    <View style={styles.glowEffect} />
                    <CharacterDisplay
                        type={companion}
                        mood="idle"
                        size={IS_SMALL_DEVICE ? 'md' : 'lg'}
                        animated={true}
                    />
                </View>
                </MountReveal>

                <MountReveal rise={12} delay={170} duration={280}>
                <View style={styles.timerContainer}>
                    <Text size={IS_SMALL_DEVICE ? 'xl' : 'timer'} weight="bold" align="center" style={styles.timerText}>
                        {formatTime(secondsLeft)}
                    </Text>
                    <Text
                        size="md"
                        color={theme.colors.text.secondary}
                        align="center"
                        style={styles.phaseText}
                    >
                        {t('focus.stay_focused')}
                    </Text>
                </View>
                </MountReveal>

                <View style={styles.controls}>
                    {secondsLeft <= 5 ? (
                        <Animated.View entering={FadeIn} style={styles.warnPill}>
                            <Text size="sm" weight="semibold" color={theme.colors.accents.warning} align="center">
                                {t('onboarding.demo_warning')}
                            </Text>
                        </Animated.View>
                    ) : null}
                </View>
            </View>
        </SafeAreaView>
    );
}
