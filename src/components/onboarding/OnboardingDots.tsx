import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react-native';
import { Text } from '../ui/Text';
import { useTheme } from '../../constants/theme';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

function AnimatedDot({ active, activeStyle, inactiveStyle, dotStyle }: { active: boolean; activeStyle: object; inactiveStyle: object; dotStyle: object }) {
    const width = useSharedValue(active ? 22 : 12);
    useEffect(() => {
        width.value = withTiming(active ? 22 : 12, { duration: 220, easing: Easing.out(Easing.cubic) });
    }, [active, width]);
    const animatedStyle = useAnimatedStyle(() => ({ width: width.value }));
    return <Animated.View style={[dotStyle, active ? activeStyle : inactiveStyle, animatedStyle]} />;
}

interface OnboardingDotsProps {
    current: number;
    total: number;
    onBack?: () => void;
}

export function OnboardingDots({ current, total, onBack }: OnboardingDotsProps) {
    const { t } = useTranslation();
    const theme = useTheme();

    const styles = useMemo(() => StyleSheet.create({
        row: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
        },
        backBtn: {
            width: 36,
            height: 36,
            borderRadius: 18,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.backgrounds.subtle,
        },
        backPlaceholder: { width: 36 },
        dots: {
            flexDirection: 'row',
            gap: 6,
        },
        dot: {
            height: 6,
            borderRadius: 3,
        },
        dotActive: {
            width: 22,
            backgroundColor: theme.colors.primary.cat,
        },
        dotInactive: {
            width: 12,
            backgroundColor: theme.colors.ui.borderStrong,
            opacity: 0.5,
        },
        stepLabel: {
            opacity: 0.7,
            minWidth: 36,
            textAlign: 'right',
        },
    }), [theme]);

    return (
        <View style={styles.row}>
            {onBack ? (
                <Pressable onPress={onBack} hitSlop={12} style={styles.backBtn} accessibilityRole="button">
                    <ArrowLeft size={20} color={theme.colors.text.primary} />
                </Pressable>
            ) : (
                <View style={styles.backPlaceholder} />
            )}
            <View style={styles.dots}>
                {Array.from({ length: total }).map((_, i) => (
                    <AnimatedDot
                        key={i}
                        active={i < current}
                        activeStyle={styles.dotActive}
                        inactiveStyle={styles.dotInactive}
                        dotStyle={styles.dot}
                    />
                ))}
            </View>
            <Text size="xs" color={theme.colors.text.secondary} style={styles.stepLabel}>
                {t('onboarding.step_of', { current, total })}
            </Text>
        </View>
    );
}
