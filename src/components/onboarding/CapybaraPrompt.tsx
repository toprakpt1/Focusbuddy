import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../ui/Text';
import { CharacterDisplay } from '../character/CharacterDisplay';
import { useTheme } from '../../constants/theme';
import type { CharacterMood } from '../../types';

interface CapybaraPromptProps {
    title: string;
    subtitle?: string;
    mood?: CharacterMood;
    testID?: string;
}

/**
 * Onboarding rehberi: soruları Capybara sorar, kullanıcı aşağıda cevaplar.
 * Step 1 (goal) ve Step 2 (buddy) başlıklarının yerine kullanılır.
 * Seçim state'ini etkilemez — Capybara burada sadece rehberdir (hala kilitli companion).
 */
export function CapybaraPrompt({ title, subtitle, mood = 'idle', testID }: CapybaraPromptProps) {
    const theme = useTheme();

    const styles = useMemo(() => StyleSheet.create({
        row: {
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: theme.spacing.md,
            width: '100%',
        },
        avatarWrap: {
            width: 88,
            height: 88,
            borderRadius: theme.radius.sm,
            backgroundColor: theme.colors.backgrounds.subtle,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
        },
        bubble: {
            flex: 1,
            backgroundColor: theme.colors.backgrounds.cardSolid,
            borderWidth: 1,
            borderColor: theme.colors.ui.border,
            borderRadius: theme.radius.md,
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.md,
            gap: 4,
        },
    }), [theme]);

    return (
        <View style={styles.row} testID={testID} accessibilityRole="header">
            <View style={styles.avatarWrap}>
                <CharacterDisplay type="capybara" mood={mood} size="sm" animated style={{ transform: [{ scale: 1.35 }] }} />
            </View>
            <View style={styles.bubble}>
                <Text size="lg" weight="bold">
                    {title}
                </Text>
                {subtitle ? (
                    <Text size="md" color={theme.colors.text.secondary}>
                        {subtitle}
                    </Text>
                ) : null}
            </View>
        </View>
    );
}
