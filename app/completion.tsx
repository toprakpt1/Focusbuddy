import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, StyleSheet, Alert, Modal } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import ViewShot, { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';
import { Text } from '../src/components/ui/Text';
import { Button } from '../src/components/ui/Button';
import { Card } from '../src/components/ui/Card';
import { CharacterDisplay } from '../src/components/character/CharacterDisplay';
import { StreakShareCard } from '../src/components/StreakShareCard';
import Confetti from '../src/components/Confetti';
import { useUserStore } from '../src/stores/useUserStore';
import { useTimerStore } from '../src/stores/useTimerStore';
import { useTheme } from '../src/constants/theme';
import { getCharacterMood } from '../src/utils/characterMood';
import type { CharacterMood, CompanionType } from '../src/types';
import { Flame, Timer, Zap, Share2 } from 'lucide-react-native';

export default function CompletionScreen() {
    const theme = useTheme();
    const router = useRouter();
    const { t } = useTranslation();
    const {
        activeCompanion,
        xp,
        level,
        streak,
        sessionsToday,
        lastSessionOutcome,
        lastSessionRewards,
        clearLastSessionRewards,
        addXP,
        addCurrency,
        hasDoubledCurrentSession,
        markSessionDoubled,
        clearSessionDoubled,
        getCompanionName,
    } = useUserStore();
    const reset = useTimerStore((state) => state.reset);
    const [isSharing, setIsSharing] = useState(false);
    const [shareVisible, setShareVisible] = useState(false);
    const shotRef = useRef<ViewShot>(null);
    const scale = useSharedValue(0);

    useEffect(() => {
        scale.value = withSpring(1, { damping: 10 });
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    const mood = getCharacterMood('completed', lastSessionOutcome, sessionsToday);

    const leveledUp = lastSessionRewards?.leveledUp ?? false;
    const newLevel = lastSessionRewards?.newLevel;
    const unlockedCompanion = lastSessionRewards?.unlockedCompanion;
    const xpEarned = lastSessionRewards?.xpEarned ?? 25;
    const coinsEarned = lastSessionRewards?.coinsEarned ?? 10;
    const streakMult = lastSessionRewards?.streakMultiplier ?? 1;
    const durationMult = lastSessionRewards?.durationMultiplier ?? 1;
    const boostActive = lastSessionRewards?.boostActive ?? false;

    const unlockedCompanionName = React.useMemo(() => {
        if (!unlockedCompanion) return null;
        return t(`companions.${unlockedCompanion}`);
    }, [unlockedCompanion, t]);

    // Determine display state
    const displayCharacter: CompanionType = unlockedCompanion ?? activeCompanion;
    const displayMood: CharacterMood = unlockedCompanion ? 'celebrating' : mood;
    const confettiCount = leveledUp ? (unlockedCompanion ? 100 : 75) : 50;

    const handleContinue = () => {
        clearLastSessionRewards();
        clearSessionDoubled();
        reset();
        router.replace('/(tabs)/home');
    };

    const handleDoubleFree = () => {
        if (hasDoubledCurrentSession) return;
        addXP(25);
        addCurrency(10);
        markSessionDoubled();
        Alert.alert(t('completion.double_success'));
    };

    const handleShareStreak = async () => {
        if (isSharing) return;
        setIsSharing(true);
        try {
            // Kart modal içinde ekranda render ediliyor — capture için küçük bekle
            await new Promise<void>((resolve) => setTimeout(resolve, 100));
            const uri = await captureRef(shotRef, { format: 'png', quality: 0.9, result: 'tmpfile' });
            const canShare = await Sharing.isAvailableAsync();
            if (!canShare) {
                Alert.alert(t('completion.share_unavailable'));
                return;
            }
            await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: t('completion.share_title', { count: streak || 1 }) });
        } catch (e) {
            console.warn('[share] failed', e);
            Alert.alert(t('completion.share_failed'));
        } finally {
            setIsSharing(false);
        }
    };
    const styles = useMemo(() => StyleSheet.create({
        container: { flex: 1, backgroundColor: theme.colors.backgrounds.main },
        content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
        heroBlock: { alignItems: 'center', gap: 8 },
        title: { fontSize: 28 },
        subtitle: { fontSize: 16 },
        rewardContainer: { alignItems: 'center', gap: 8, marginTop: 8 },
        badgeRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
        badge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, backgroundColor: theme.colors.backgrounds.cardSolid },
        doubleCardWrapper: { width: '100%', marginTop: 12 },
        doubleCard: { gap: 8, alignItems: 'center' },
        doubleTitle: { fontSize: 16 },
        doubleHint: { fontSize: 13 },
        button: { width: '100%', marginTop: 12 },
        shareButton: { width: '100%' },
        modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', padding: 24 },
        modalWrap: { width: '100%', maxWidth: 380, alignSelf: 'center' },
        modalCard: { width: '100%', borderRadius: 20, padding: 16, alignItems: 'center', gap: 12 },
        modalButtons: { width: '100%', gap: 8, alignItems: 'stretch' },
    }), [theme]);
    return (
        <SafeAreaView style={styles.container}>
            <Modal visible={shareVisible} transparent animationType="fade" onRequestClose={() => setShareVisible(false)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalWrap}>
                        <Card style={styles.modalCard}>
                            <View collapsable={false}>
                                <StreakShareCard
                                    ref={shotRef}
                                    streak={streak || 1}
                                    companionType={displayCharacter}
                                    companionName={getCompanionName(displayCharacter)}
                                    level={level}
                                />
                            </View>
                            <View style={styles.modalButtons}>
                                <Button
                                    label={isSharing ? t('completion.share_loading') : t('completion.share_streak')}
                                    onPress={handleShareStreak}
                                    icon={Share2}
                                    size="md"
                                    disabled={isSharing}
                                    centerLabel
                                    style={{ width: '100%', alignSelf: 'stretch' }}
                                />
                                <Button
                                    label={t('common.cancel')}
                                    onPress={() => setShareVisible(false)}
                                    variant="secondary"
                                    size="md"
                                    centerLabel
                                    style={{ width: '100%', alignSelf: 'stretch' }}
                                />
                            </View>
                        </Card>
                    </View>
                </View>
            </Modal>
            <Confetti count={hasDoubledCurrentSession ? confettiCount + 50 : confettiCount} />

            <Animated.View style={[styles.content, animatedStyle]}>
                {/* Character */}
                <CharacterDisplay
                    type={displayCharacter}
                    mood={displayMood}
                    size="lg"
                    animated={true}
                />

                {/* Message — isolated heroBlock */}
                <View style={styles.heroBlock}>
                    {leveledUp && newLevel ? (
                        <>
                            <Text size="xxl" weight="bold" align="center" style={styles.title}>
                                {t('completion.level_up', { level: newLevel })}
                            </Text>
                            <Text size="lg" color={theme.colors.text.secondary} align="center" style={styles.subtitle}>
                                {unlockedCompanion
                                    ? t('completion.unlocked', { name: unlockedCompanionName })
                                    : t('completion.level_up_message')}
                            </Text>
                        </>
                    ) : (
                        <>
                            <Text size="xxl" weight="bold" align="center" style={styles.title}>
                                {t('completion.great_work')}
                            </Text>
                            <Text size="lg" color={theme.colors.text.secondary} align="center" style={styles.subtitle}>
                                {t('completion.session_complete')}
                            </Text>
                        </>
                    )}
                </View>

                {/* XP Reward */}
                <View style={styles.rewardContainer}>
                    <Text size="xl" weight="bold" color={theme.colors.accents.xp} align="center" style={{ textAlign: 'center', width: '100%' }}>
                        +{xpEarned} XP  •  +{coinsEarned} {t('common.coins')}
                    </Text>
                    <Text size="md" color={theme.colors.text.secondary} align="center" style={{ textAlign: 'center', width: '100%' }}>
                        {t('profile.level', { level })} • {xp} XP
                    </Text>
                    {(streakMult > 1 || durationMult > 1 || boostActive) && (
                        <View style={styles.badgeRow}>
                            {streakMult > 1 && (
                                <View style={styles.badge}>
                                    <Flame size={14} color={theme.colors.text.primary} />
                                    <Text size="sm" weight="bold">{t('completion.streak_bonus', { mult: streakMult })}</Text>
                                </View>
                            )}
                            {durationMult > 1 && (
                                <View style={styles.badge}>
                                    <Timer size={14} color={theme.colors.text.primary} />
                                    <Text size="sm" weight="bold">{t('completion.duration_bonus', { mult: durationMult })}</Text>
                                </View>
                            )}
                            {boostActive && (
                                <View style={[styles.badge, { backgroundColor: theme.colors.primary.cat + '20' }]}>
                                    <Zap size={14} color={theme.colors.primary.cat} />
                                    <Text size="sm" weight="bold" color={theme.colors.primary.cat}>{t('completion.boost_label')}</Text>
                                </View>
                            )}
                        </View>
                    )}
                </View>
                {/* Double reward — free, once per session */}
                {lastSessionOutcome === 'completed' && !hasDoubledCurrentSession && (
                    <View style={styles.doubleCardWrapper}>
                        <Card style={[styles.doubleCard, { borderColor: theme.colors.primary.cat, borderWidth: 1 }]}>
                            <Text weight="semibold" align="center" style={styles.doubleTitle}>{t('completion.double_title')}</Text>
                            <Text size="sm" color={theme.colors.text.secondary} align="center" style={styles.doubleHint}>{t('completion.double_hint_free')}</Text>
                            <View style={{ width: '100%', marginTop: theme.spacing.xs }}>
                                <Button
                                    label={t('completion.claim_double')}
                                    onPress={handleDoubleFree}
                                    size="md"
                                    centerLabel
                                    style={{ width: '100%' }}
                                />
                            </View>
                        </Card>
                    </View>
                )}
                {hasDoubledCurrentSession && (
                    <Text size="sm" color={theme.colors.primary.cat} weight="bold" align="center" style={{ marginBottom: theme.spacing.lg }}>
                        {t('completion.double_success')}
                    </Text>
                )}

                {/* Share streak — önizleme modalı aç, capture ekrandayken yapılsın */}
                <Button
                    label={t('completion.share_streak')}
                    onPress={() => setShareVisible(true)}
                    variant="secondary"
                    icon={Share2}
                    size="md"
                    centerLabel
                    style={styles.shareButton}
                />

                {/* Continue Button */}
                <Button
                    label={t('home.continue')}
                    onPress={handleContinue}
                    size="lg"
                    style={styles.button}
                />
            </Animated.View>
        </SafeAreaView>
    );
}
