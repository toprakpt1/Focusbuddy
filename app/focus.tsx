import React, { useMemo, useEffect, useRef, useCallback } from 'react';
import { View, StyleSheet, Alert, Dimensions, Pressable, AppState } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useNavigation } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { X } from 'lucide-react-native';
import { Text } from '../src/components/ui/Text';
import { ProgressBar } from '../src/components/ui/ProgressBar';
import { CharacterDisplay } from '../src/components/character/CharacterDisplay';
import { MountReveal } from '../src/components/TabTransition';
import { usePomodoro } from '../src/hooks/usePomodoro';
import { useUserStore } from '../src/stores/useUserStore';
import { useSettingsStore } from '../src/stores/useSettingsStore';
import { useTheme } from '../src/constants/theme';
import { getCharacterMood } from '../src/utils/characterMood';
import { hapticSuccess, hapticError, hapticMedium } from '../src/utils/haptics';
import { playFocusSound } from '../src/services/focusSounds';

const { height } = Dimensions.get('window');
const IS_SMALL_DEVICE = height < 700;

export default function FocusScreen() {
    const theme = useTheme();
    const router = useRouter();
    const { t } = useTranslation();
    const { keepScreenOn, customFocusMessage } = useSettingsStore();
    const {
        status,
        phase,
        timeLeft,
        formatTime,
        getProgress,
        complete,
        failSession,
        reset,
        lastCompletedPhase,
    } = usePomodoro();
    const { activeCompanion, sessionsToday, lastSessionOutcome, setLastSessionOutcome } = useUserStore();

    // Keep screen awake when timer is running and setting is enabled
    useEffect(() => {
        if (keepScreenOn && status === 'running') {
            activateKeepAwakeAsync('focus-timer');
        } else {
            deactivateKeepAwake('focus-timer');
        }
        return () => {
            deactivateKeepAwake('focus-timer');
        };
    }, [keepScreenOn, status]);

    // App-lock: Work phase'de app arka plana alınırsa seansı terk say
    const statusRef = useRef(status);
    const phaseRef = useRef(phase);
    useEffect(() => { statusRef.current = status; }, [status]);
    useEffect(() => { phaseRef.current = phase; }, [phase]);

    useEffect(() => {
        const sub = AppState.addEventListener('change', (next) => {
            if (next === 'background' && statusRef.current === 'running' && phaseRef.current === 'work') {
                failSession();
                setLastSessionOutcome('abandoned');
            }
        });
        return () => sub.remove();
    }, [failSession, setLastSessionOutcome]);

    const handleExit = useCallback(() => {
        Alert.alert(
            t('focus.exit_title'),
            t('focus.exit_desc_abandon'),
            [
                { text: t('common.cancel'), style: 'cancel' },
                {
                    text: t('focus.exit_confirm'),
                    style: 'destructive',
                    onPress: () => {
                        failSession();
                        setLastSessionOutcome('abandoned');
                        // navigation handled by abandoned effect
                    },
                },
            ]
        );
    }, [t, failSession, setLastSessionOutcome]);

    // Geri tuşu / gesture: timer çalışırken ekranı kapatmak = terk. Aynı onayı göster, engelle.
    const navigation = useNavigation();
    useEffect(() => {
        const sub = navigation.addListener('beforeRemove', (e) => {
            if (statusRef.current !== 'running' && statusRef.current !== 'paused') return;
            e.preventDefault();
            handleExit();
        });
        return () => sub();
    }, [navigation, handleExit]);
    React.useEffect(() => {
        if (status === 'completed') {
            if (lastCompletedPhase === 'work') {
                hapticSuccess();
                void playFocusSound(useSettingsStore.getState().focusSound, useSettingsStore.getState().customFocusSoundUri);
                router.replace('/completion');
            } else if (lastCompletedPhase === 'shortBreak' || lastCompletedPhase === 'longBreak') {
                // Break bitti — ödül yok, sessizce work fazına dön
                hapticMedium();
                reset();
            }
        }
    }, [status, lastCompletedPhase, reset, router]);

    React.useEffect(() => {
        if (status === 'abandoned') {
            hapticError();
            // reset to idle so next entry doesn't immediately bounce
            reset();
            if (router.canGoBack()) {
                router.back();
            } else {
                router.replace('/(tabs)/home');
            }
        }
    }, [status, reset]);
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
            backgroundColor: theme.colors.primary[activeCompanion || 'cat'] + '20',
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
        },
    }), [theme, activeCompanion]);

    const mood = status === 'running' ? 'idle' : getCharacterMood(status, lastSessionOutcome, sessionsToday);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Pressable onPress={handleExit} style={styles.exitButton} hitSlop={10}>
                    <X color={theme.colors.text.primary} size={24} />
                </Pressable>
            </View>

            {/* Progress Bar */}
            <MountReveal duration={200}>
            <View style={styles.progressContainer}>
                <ProgressBar
                    progress={getProgress()}
                    color={theme.colors.primary[activeCompanion || 'cat']}
                    height={6}
                />
            </View>
            </MountReveal>

            <View style={styles.contentContainer}>
                {/* Character Section - Flexible */}
                <MountReveal scaleFrom={0.9} duration={380} style={{ flex: 1 }}>
                <View style={styles.characterContainer}>
                    <View style={styles.glowEffect} />
                    <CharacterDisplay
                        type={activeCompanion}
                        mood={mood}
                        size={IS_SMALL_DEVICE ? "md" : "lg"}
                        animated={true}
                    />
                </View>
                </MountReveal>

                {/* Timer Section - Fixed Height */}
                <MountReveal rise={14} delay={150} duration={280}>
                <View style={styles.timerContainer}>
                    <Text size={IS_SMALL_DEVICE ? "xl" : "timer"} weight="bold" align="center" style={styles.timerText}>
                        {formatTime(timeLeft)}
                    </Text>
                    <Text
                        size="md"
                        color={theme.colors.text.secondary}
                        align="center"
                        style={styles.phaseText}
                    >
                        {phase === 'work' ? (customFocusMessage ?? t('focus.stay_focused')) : t('focus.take_break')}
                    </Text>
                </View>
                </MountReveal>

                {/* Controls Section - Bottom Anchored */}
                <View style={styles.controls} />
            </View>
        </SafeAreaView>
    );
}
