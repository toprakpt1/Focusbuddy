import React from 'react';
import { View, StyleSheet } from 'react-native';
import ViewShot from 'react-native-view-shot';
import { useTranslation } from 'react-i18next';
import { Text } from './ui/Text';
import { CharacterDisplay } from './character/CharacterDisplay';
import { useTheme } from '../constants/theme';
import type { CompanionType } from '../types';
import { Flame } from 'lucide-react-native';

interface StreakShareCardProps {
    streak: number;
    companionType: CompanionType;
    companionName?: string;
    level?: number;
}

export const StreakShareCard = React.forwardRef<ViewShot, StreakShareCardProps>(
    ({ streak, companionType, companionName, level }, ref) => {
        const theme = useTheme();
        const { t } = useTranslation();

        return (
            <ViewShot
                ref={ref}
                options={{ format: 'png', quality: 1, result: 'tmpfile' }}
                style={styles.shotWrapper}
            >
                <View
                    collapsable={false}
                    style={[
                        styles.card,
                        {
                            backgroundColor: '#FFF8F0',
                            borderColor: 'rgba(200,107,60,0.15)',
                        },
                    ]}
                >
                    {/* Top branding */}
                    <View style={styles.topRow}>
                        <Text size="xs" weight="bold" color="#C86B3C" style={styles.brand}>
                            FocusBuddy
                        </Text>
                        {level ? (
                            <View style={[styles.levelBadge, { backgroundColor: 'rgba(200,107,60,0.12)' }]}>
                                <Text size="xs" weight="bold" color="#C86B3C">
                                    Lv.{level}
                                </Text>
                            </View>
                        ) : null}
                    </View>

                    {/* Companion */}
                    <View style={styles.companionWrap}>
                        <CharacterDisplay type={companionType} mood="happy" size="lg" animated={false} />
                        {companionName ? (
                            <Text size="sm" weight="semibold" color={theme.colors.text.secondary} align="center" style={styles.companionName}>
                                {companionName}
                            </Text>
                        ) : null}
                    </View>

                    {/* Streak hero */}
                    <View style={styles.streakBlock}>
                        <View style={styles.flameRow}>
                            <View style={[styles.flameCircle, { backgroundColor: 'rgba(216,186,131,0.3)' }]}>
                                <Flame size={28} color="#D8A84E" fill="#D8A84E" />
                            </View>
                            <Text size="xxl" weight="bold" color="#241B15" style={styles.streakNumber}>
                                {streak}
                            </Text>
                        </View>
                        <Text size="md" weight="bold" color="#5C4F45" align="center">
                            {t('completion.share_card_streak', { count: streak })}
                        </Text>
                        <Text size="xs" color="#76675C" align="center" style={styles.subtitle}>
                            {t('completion.share_card_subtitle')}
                        </Text>
                    </View>

                    {/* Footer */}
                    <View style={[styles.footer, { borderTopColor: 'rgba(36,27,21,0.08)' }]}>
                        <Text size="xs" color="#76675C" align="center">
                            focusbuddy • build with love
                        </Text>
                    </View>

                    {/* Decorative pastel blobs */}
                    <View style={[styles.blob, styles.blobTop, { backgroundColor: 'rgba(200,107,60,0.07)' }]} />
                    <View style={[styles.blob, styles.blobBottom, { backgroundColor: 'rgba(216,186,131,0.18)' }]} />
                </View>
            </ViewShot>
        );
    }
);
StreakShareCard.displayName = 'StreakShareCard';

const styles = StyleSheet.create({
    shotWrapper: {
        // Keep layout but allow capture - parent will position offscreen when hidden
    },
    card: {
        width: 340,
        borderRadius: 28,
        paddingTop: 20,
        paddingHorizontal: 20,
        paddingBottom: 16,
        alignItems: 'center',
        borderWidth: 1,
        overflow: 'hidden',
        // subtle shadow for preview; view-shot will capture background
    },
    topRow: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    brand: {
        letterSpacing: 1.2,
        textTransform: 'uppercase',
    },
    levelBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
    },
    companionWrap: {
        alignItems: 'center',
        marginTop: 6,
        marginBottom: 8,
    },
    companionName: {
        marginTop: 6,
    },
    streakBlock: {
        alignItems: 'center',
        width: '100%',
        marginTop: 4,
        gap: 4,
    },
    flameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    flameCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    streakNumber: {
        fontSize: 42,
        lineHeight: 46,
    },
    subtitle: {
        marginTop: 2,
    },
    footer: {
        width: '100%',
        marginTop: 16,
        paddingTop: 10,
        borderTopWidth: 1,
        alignItems: 'center',
    },
    blob: {
        position: 'absolute',
        width: 180,
        height: 180,
        borderRadius: 90,
        zIndex: -1,
    },
    blobTop: {
        top: -40,
        right: -40,
    },
    blobBottom: {
        bottom: -60,
        left: -50,
    },
});
