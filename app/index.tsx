import React, { useState, useMemo, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Pressable, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Redirect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, PawPrint, Smartphone, BookOpen, Briefcase, Heart, ArrowRight, Lock, X } from 'lucide-react-native';
import { Text } from '../src/components/ui/Text';
import { Card } from '../src/components/ui/Card';
import { Button } from '../src/components/ui/Button';
import { CharacterDisplay } from '../src/components/character/CharacterDisplay';
import { useUserStore } from '../src/stores/useUserStore';
import { useScreenSize } from '../src/hooks/useScreenSize';
import { useTheme } from '../src/constants/theme';
import type { CompanionType } from '../src/types';
import { COMPANIONS } from '../src/constants/companions';
import { OnboardingDots } from '../src/components/onboarding/OnboardingDots';
import { CapybaraPrompt } from '../src/components/onboarding/CapybaraPrompt';
import { MountReveal } from '../src/components/TabTransition';
import { hapticTap, hapticMedium } from '../src/utils/haptics';

type GoalType = 'exam' | 'work' | 'hobby';

export default function OnboardingScreen() {
    const { t } = useTranslation();
    const theme = useTheme();
    const router = useRouter();
    const { onboardingComplete, renameCompanion } = useUserStore();
    // AsyncStorage rehydrate olmadan onboardingComplete hep false başlar.
    // Gate koymazsak her soğuk açılışta onboarding bir an çizilip sonra home'a atar.
    const [hydrated, setHydrated] = useState(() => useUserStore.persist.hasHydrated());
    useEffect(() => {
        if (hydrated) return;
        const unsub = useUserStore.persist.onFinishHydration(() => setHydrated(true));
        return unsub;
    }, [hydrated]);
    const { isSmall, width } = useScreenSize();
    const [step, setStep] = useState<0 | 1 | 2>(0);
    const [selectedGoal, setSelectedGoal] = useState<GoalType | null>(null);
    const [selected, setSelected] = useState<CompanionType | null>(null);
    const [buddyName, setBuddyName] = useState('');
    const allCompanions = COMPANIONS;
    const selectedCompanion = allCompanions.find((c) => c.type === selected) ?? null;
    const stripType = selected ?? 'cat';
    const stripName = buddyName.trim() || t(`companions.${stripType}`);
    const cardWidth = Math.floor((width - theme.spacing.lg * 2 - theme.spacing.md) / 2);



    const styles = useMemo(() => StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.colors.backgrounds.main,
        },
        content: {
            flexGrow: 1,
            paddingHorizontal: theme.spacing.lg,
            paddingTop: theme.spacing.lg,
            paddingBottom: theme.spacing.xl,
            gap: theme.spacing.lg,
        },
        skipBtn: {
            paddingVertical: 4,
            paddingHorizontal: 8,
        },
        // Hook
        hookContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            gap: theme.spacing.lg,
            paddingVertical: theme.spacing.xl,
        },
        hookIconWrap: {
            width: 96,
            height: 96,
            borderRadius: 24,
            backgroundColor: theme.colors.backgrounds.cardSolid,
            borderWidth: 1,
            borderColor: theme.colors.ui.border,
            alignItems: 'center',
            justifyContent: 'center',
        },
        hookTitle: {
            maxWidth: 320,
        },
        hookSubtitle: {
            maxWidth: 320,
            lineHeight: 22,
        },
        hookCtaWrap: {
            marginTop: theme.spacing.md,
            width: '100%',
            maxWidth: 320,
            gap: theme.spacing.sm,
        },
        // Goal
        goalGrid: {
            gap: theme.spacing.md,
        },
        goalCard: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.md,
            paddingVertical: theme.spacing.lg,
            paddingHorizontal: theme.spacing.md,
        },
        goalIconWrap: {
            width: 48,
            height: 48,
            borderRadius: 12,
            alignItems: 'center',
            justifyContent: 'center',
        },
        goalMeta: {
            flex: 1,
            gap: 2,
        },
        // Buddy
        grid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: theme.spacing.md,
        },
        card: {
            alignItems: 'center',
            width: cardWidth,
            minHeight: 176,
            paddingVertical: theme.spacing.md,
            paddingHorizontal: theme.spacing.sm,
        },
        avatarWrap: {
            width: 72,
            height: 72,
            alignItems: 'center',
            justifyContent: 'center',
        },
        name: {
            marginTop: theme.spacing.sm,
            minHeight: 28,
        },
        helper: {
            marginTop: theme.spacing.xs,
            minHeight: 20,
        },
        selectedCard: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.md,
            paddingVertical: theme.spacing.md,
        },
        selectedAvatarWrap: {
            width: 64,
            height: 64,
            borderRadius: theme.radius.sm,
            backgroundColor: theme.colors.backgrounds.subtle,
            alignItems: 'center',
            justifyContent: 'center',
        },
        selectedMeta: {
            flex: 1,
            gap: theme.spacing.xs,
        },
        selectedBadge: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
        },
        lockRow: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            marginTop: theme.spacing.xs,
            minHeight: 20,
        },
        abandonCard: {
            gap: theme.spacing.sm,
            alignItems: 'center',
            paddingVertical: theme.spacing.md,
        },
        abandonRow: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: theme.spacing.md,
        },
        abandonMid: {
            alignItems: 'center',
            gap: 4,
        },
        nameWrap: {
            gap: theme.spacing.xs,
        },
        nameInput: {
            backgroundColor: theme.colors.backgrounds.cardSolid,
            borderWidth: 1,
            borderColor: theme.colors.ui.border,
            borderRadius: theme.radius.sm,
            paddingHorizontal: theme.spacing.md,
            paddingVertical: 12,
            fontSize: 16,
            color: theme.colors.text.primary,
        },
        footer: {
            marginTop: 'auto',
            gap: theme.spacing.sm,
        },
        socialHint: {
            marginTop: 2,
        },
    }), [cardWidth, theme]);

    const handleSelectGoal = (g: GoalType) => {
        setSelectedGoal(g);
        hapticTap();
    };

    const handleSelect = (type: CompanionType) => {
        setSelected(type);
        setBuddyName(t('onboarding.buddy_name_default'));
        hapticTap();
    };

    const handleContinue = () => {
        if (!selected) return;
        const name = buddyName.trim();
        if (name) renameCompanion(selected, name);
        const goal = selectedGoal ?? 'exam';
        hapticMedium();
        router.push(`/onboarding-demo?companion=${selected}&goal=${goal}`);
    };


    // Rehydrate bitmeden karar verme: boş tema arka planı + senkron Redirect.
    // useEffect+setTimeout bir kare onboarding çizdiriyordu.
    if (!hydrated) return <View style={styles.container} />;
    if (onboardingComplete) return <Redirect href="/(tabs)/home" />;

    // STEP 0 — HOOK (3 sec)
    if (step === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={[styles.content, { justifyContent: 'space-between' }]}>
                    <OnboardingDots current={1} total={6} />
                    <MountReveal rise={12} duration={300} style={{ flex: 1 }}>
                    <View style={styles.hookContainer}>
                        <View style={styles.hookIconWrap}>
                            <Smartphone size={36} color={theme.colors.primary.cat} />
                        </View>
                        <Text size={isSmall ? 'xl' : 'xxl'} weight="bold" align="center" style={styles.hookTitle}>
                            {t('onboarding.hook_title')}
                        </Text>
                        <Text size="md" color={theme.colors.text.secondary} align="center" style={styles.hookSubtitle}>
                            {t('onboarding.hook_subtitle')}
                        </Text>
                        <View style={styles.hookCtaWrap}>
                            <Button
                                label={t('onboarding.hook_cta')}
                                onPress={() => setStep(1)}
                                size="lg"
                                icon={ArrowRight}
                            />
                            <Pressable onPress={() => setStep(1)} style={styles.skipBtn}>
                                <Text size="sm" color={theme.colors.text.secondary} align="center">
                                    {t('onboarding.hook_skip')}
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                    </MountReveal>
                    <View style={{ height: 24 }} />
                </View>
            </SafeAreaView>
        );
    }

    // STEP 1 — GOAL
    if (step === 1) {
        const goals: Array<{ id: GoalType; icon: React.ComponentType<{ size?: number; color?: string }>; label: string; hint: string; color: string }> = [
            { id: 'exam', icon: BookOpen, label: t('onboarding.goal_exam'), hint: t('onboarding.goal_exam_hint'), color: theme.colors.primary.cat },
            { id: 'work', icon: Briefcase, label: t('onboarding.goal_work'), hint: t('onboarding.goal_work_hint'), color: theme.colors.accents.success },
            { id: 'hobby', icon: Heart, label: t('onboarding.goal_hobby'), hint: t('onboarding.goal_hobby_hint'), color: theme.colors.primary.rabbit },
        ];
        return (
            <SafeAreaView style={styles.container}>
                <ScrollView contentContainerStyle={styles.content}>
                    <MountReveal rise={12} duration={300} gap={theme.spacing.lg}>
                    <OnboardingDots current={2} total={6} onBack={() => setStep(0)} />
                    <CapybaraPrompt
                        title={t('onboarding.goal_title')}
                        subtitle={t('onboarding.goal_subtitle')}
                        mood="idle"
                    />

                    <View style={styles.goalGrid}>
                        {goals.map((g) => {
                            const isSelected = selectedGoal === g.id;
                            return (
                                <Card
                                    key={g.id}
                                    selected={isSelected}
                                    onPress={() => handleSelectGoal(g.id)}
                                    style={styles.goalCard}
                                >
                                    <View style={[styles.goalIconWrap, { backgroundColor: theme.colors.backgrounds.subtle }]}>
                                        <g.icon size={22} color={g.color} />
                                    </View>
                                    <View style={styles.goalMeta}>
                                        <Text size="md" weight="semibold">
                                            {g.label}
                                        </Text>
                                        <Text size="sm" color={theme.colors.text.secondary}>
                                            {g.hint}
                                        </Text>
                                    </View>
                                    {isSelected ? <CheckCircle2 size={20} color={g.color} /> : null}
                                </Card>
                            );
                        })}
                    </View>
                    <Button
                        label={t('onboarding.goal_continue')}
                        onPress={() => setStep(2)}
                        disabled={!selectedGoal}
                        size="lg"
                    />

                    <Pressable onPress={() => setStep(2)} style={{ alignItems: 'center', paddingVertical: 8 }}>
                        <Text size="sm" color={theme.colors.text.secondary}>
                            {t('onboarding.hook_skip')} →
                        </Text>
                    </Pressable>
                    </MountReveal>
                </ScrollView>
            </SafeAreaView>
        );
    }

    // STEP 2 — BUDDY SELECTION
    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }} keyboardVerticalOffset={0}>
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                <MountReveal rise={12} duration={300} gap={theme.spacing.lg}>
                <OnboardingDots current={3} total={6} onBack={() => setStep(1)} />

                <CapybaraPrompt
                    title={t('onboarding.buddy_title')}
                    subtitle={t('onboarding.buddy_subtitle')}
                    mood={selected ? 'happy' : 'idle'}
                />

                <View style={styles.grid}>
                    {allCompanions.map((companion) => {
                        const isUnlocked = companion.unlockLevel === 0;
                        const isActive = selected === companion.type;
                        const lockLabel = companion.unlockLevel != null && companion.unlockLevel > 0
                            ? t('shop.unlock_at_level', { level: companion.unlockLevel })
                            : companion.price != null
                                ? t('shop.price', { price: companion.price })
                                : '';
                        return (
                            <Card
                                key={companion.type}
                                selected={isActive}
                                onPress={isUnlocked ? () => handleSelect(companion.type) : undefined}
                                style={[styles.card, !isUnlocked ? { opacity: 0.4 } : null]}
                            >
                                <View style={styles.avatarWrap}>
                                    <CharacterDisplay
                                        type={companion.type}
                                        mood="idle"
                                        size="sm"
                                        animated={isUnlocked}
                                    />
                                </View>
                                <Text size="lg" weight="semibold" align="center" style={styles.name}>
                                    {t(`companions.${companion.type}`)}
                                </Text>
                                {isUnlocked ? (
                                    <Text size={isSmall ? "xs" : "sm"} color={theme.colors.text.secondary} align="center" style={styles.helper}>
                                        {isActive ? t('onboarding.selected') : t('onboarding.tap_to_choose')}
                                    </Text>
                                ) : (
                                    <View style={styles.lockRow}>
                                        <Lock size={12} color={theme.colors.text.secondary} />
                                        <Text size="xs" weight="semibold" color={theme.colors.text.secondary} align="center">
                                            {lockLabel}
                                        </Text>
                                    </View>
                                )}
                            </Card>
                        );
                    })}
                </View>

                {selectedCompanion ? (
                    <Card style={styles.selectedCard}>
                        <View style={styles.selectedAvatarWrap}>
                            <CharacterDisplay
                                type={selectedCompanion.type}
                                mood="happy"
                                size="sm"
                                animated={true}
                            />
                        </View>
                        <View style={styles.selectedMeta}>
                            <Text size="md" weight="semibold">
                                {t('onboarding.ready_with', { name: t(`companions.${selectedCompanion.type}`) })}
                            </Text>
                        </View>
                        <View style={styles.selectedBadge}>
                            <CheckCircle2 size={16} color={theme.colors.primary[selectedCompanion.type]} />
                            <Text
                                size="sm"
                                weight="semibold"
                                color={theme.colors.primary[selectedCompanion.type]}
                            >
                                {t('onboarding.selected')}
                            </Text>
                        </View>
                    </Card>
                ) : null}
                {/* Terk etme mekaniği: çıkarsan üzülür + 0 XP */}
                <Card style={styles.abandonCard}>
                    <View style={styles.abandonRow}>
                        <CharacterDisplay type={stripType} mood="happy" size="sm" animated />
                        <View style={styles.abandonMid}>
                            <X size={20} color={theme.colors.accents.warning} />
                            <Text size="sm" weight="bold" color={theme.colors.accents.warning}>0 XP</Text>
                        </View>
                        <CharacterDisplay type={stripType} mood="sad" size="sm" animated />
                    </View>
                    <Text size="xs" color={theme.colors.text.secondary} align="center">
                        {t('onboarding.buddy_companion_hint', { name: stripName })}
                    </Text>
                </Card>

                {selected ? (
                    <View style={styles.nameWrap}>
                        <Text size="sm" weight="semibold">{t('onboarding.buddy_name_label')}</Text>
                        <TextInput
                            value={buddyName}
                            onChangeText={setBuddyName}
                            maxLength={20}
                            returnKeyType="done"
                            placeholder={t('onboarding.buddy_name_placeholder')}
                            placeholderTextColor={theme.colors.text.muted}
                            style={styles.nameInput}
                        />
                    </View>
                ) : null}

                <View style={styles.footer}>
                    <Button
                        label={t('onboarding.continue')}
                        onPress={handleContinue}
                        disabled={!selected}
                        size="lg"
                        icon={PawPrint}
                    />
                    <Text size="sm" color={theme.colors.text.secondary} align="center" style={styles.socialHint}>
                        {t('onboarding.buddy_social_hint')}
                    </Text>
                </View>
                </MountReveal>
            </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
