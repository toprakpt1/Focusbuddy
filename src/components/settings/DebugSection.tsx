import React from 'react';
import { View, Pressable, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Text } from '../ui/Text';
import { Card } from '../ui/Card';
import { useUserStore } from '../../stores/useUserStore';
import { useTheme } from '../../constants/theme';
import { useSettingsStyles } from './settingsStyles';
import { isDebugPanelEnabled, resetAllProgress } from '../../utils/debug';
import type { FocusDurationControls } from './useFocusDuration';

export interface DebugSectionProps {
    duration: FocusDurationControls;
}

export function DebugSection({ duration }: DebugSectionProps) {
    const theme = useTheme();
    const { t } = useTranslation();
    const styles = useSettingsStyles(theme);
    const focusDuration = duration.focusDuration;
    const { handleSetFocusDuration } = duration;
    if (!isDebugPanelEnabled()) return null;
    return (
        <View style={styles.section}>
            <Text size="sm" weight="semibold" color={theme.colors.text.secondary} style={styles.sectionTitle}>
                {t('settings.debug_title')}
            </Text>
            <Card style={styles.card}>
                <View style={{ gap: theme.spacing.sm }}>
                    <Text size="sm" color={theme.colors.text.secondary}>
                        {t('settings.debug_hint')}
                    </Text>
                    {/* Debug: 10 saniyelik focus testi — debug paneli açıkken görünür */}
                    <View style={styles.pillsRow}>
                        <Pressable
                            onPress={() => handleSetFocusDuration(10 / 60)}
                            hitSlop={6}
                            style={({ pressed }) => [
                                styles.pill,
                                focusDuration === 10 / 60 && styles.pillSelected,
                                pressed && { opacity: 0.85 },
                            ]}
                        >
                            <Text
                                size="sm"
                                weight={focusDuration === 10 / 60 ? 'semibold' : 'medium'}
                                color={focusDuration === 10 / 60 ? theme.colors.primary.cat : theme.colors.text.secondary}
                                align="center"
                            >
                                {t('settings.duration_10s')}
                            </Text>
                        </Pressable>
                        {focusDuration === 10 / 60 && (
                            <Text size="xs" color={theme.colors.text.secondary} style={{ alignSelf: 'center' }}>
                                ● {t('settings.duration_10s')}
                            </Text>
                        )}
                    </View>
                    <View style={styles.pillsRow}>
                        <Pressable
                            onPress={() => {
                                useUserStore.getState().addCurrency(100);
                                Alert.alert(t('settings.debug_alert_title'), t('settings.debug_added_coins', { count: 100 }));
                            }}
                            style={[styles.pill, { backgroundColor: theme.colors.accents.xp }]}
                        >
                            <Text size="sm" weight="semibold" color="#fff">
                                {t('settings.debug_add_100')}
                            </Text>
                        </Pressable>
                        <Pressable
                            onPress={() => {
                                useUserStore.getState().addCurrency(1000);
                                Alert.alert(t('settings.debug_alert_title'), t('settings.debug_added_coins', { count: 1000 }));
                            }}
                            style={[styles.pill, { backgroundColor: theme.colors.accents.xp }]}
                        >
                            <Text size="sm" weight="semibold" color="#fff">
                                {t('settings.debug_add_1000')}
                            </Text>
                        </Pressable>
                        <Pressable
                            onPress={() => {
                                useUserStore.getState().addXP(100);
                                Alert.alert(t('settings.debug_alert_title'), t('settings.debug_added_xp', { count: 100 }));
                            }}
                            style={[styles.pill, { backgroundColor: theme.colors.primary.cat }]}
                        >
                            <Text size="sm" weight="semibold" color="#fff">
                                {t('settings.debug_add_100_xp')}
                            </Text>
                        </Pressable>
                        <Pressable
                            onPress={() => {
                                useUserStore.getState().addXP(1000);
                                Alert.alert(t('settings.debug_alert_title'), t('settings.debug_added_xp', { count: 1000 }));
                            }}
                            style={[styles.pill, { backgroundColor: theme.colors.primary.cat }]}
                        >
                            <Text size="sm" weight="semibold" color="#fff">
                                {t('settings.debug_add_1000_xp')}
                            </Text>
                        </Pressable>
                    </View>
                    <View style={styles.divider} />
                    <Text size="xs" weight="semibold" color={theme.colors.text.secondary}>
                        {t('settings.debug_full_reset_title')}
                    </Text>
                    <Pressable
                        onPress={() => {
                            Alert.alert(t('settings.debug_full_reset_title'), t('settings.debug_full_reset_desc'), [
                                { text: t('common.cancel'), style: 'cancel' },
                                {
                                    text: t('settings.debug_full_reset_confirm'),
                                    style: 'destructive',
                                    onPress: () => {
                                        resetAllProgress();
                                        Alert.alert(t('settings.debug_alert_title'), t('settings.debug_full_reset_done'));
                                    },
                                },
                            ]);
                        }}
                        style={[styles.pill, { alignSelf: 'flex-start', backgroundColor: '#B3261E' }]}
                    >
                        <Text size="sm" weight="semibold" color="#fff">
                            {t('settings.debug_full_reset')}
                        </Text>
                    </Pressable>
                </View>
            </Card>
        </View>
    );
}
