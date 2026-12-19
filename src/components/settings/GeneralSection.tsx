import React from 'react';
import { View, Pressable, Switch, I18nManager } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Globe, Monitor, Clock, Palette, Vibrate, ChevronRight, Plus, X } from 'lucide-react-native';
import { Text } from '../ui/Text';
import { Card } from '../ui/Card';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { useThemeStore } from '../../stores/useThemeStore';
import { useTheme } from '../../constants/theme';
import { useSettingsStyles } from './settingsStyles';
import { FOCUS_OPTIONS } from './settingsConstants';
import { getLanguageMeta } from '../../translate/languages';
import { hapticTap } from '../../utils/haptics';
import { PersonalizationSection } from './PersonalizationSection';
import type { FocusDurationControls } from './useFocusDuration';

export interface GeneralSectionProps {
    duration: FocusDurationControls;
    onOpenLanguage: () => void;
}

export function GeneralSection({ duration, onOpenLanguage }: GeneralSectionProps) {
    const theme = useTheme();
    const { t } = useTranslation();
    const isRTL = I18nManager.isRTL;
    const styles = useSettingsStyles(theme);
    const language = useSettingsStore((s) => s.language);
    const keepScreenOn = useSettingsStore((s) => s.keepScreenOn);
    const setKeepScreenOn = useSettingsStore((s) => s.setKeepScreenOn);
    const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);
    const setHapticsEnabled = useSettingsStore((s) => s.setHapticsEnabled);
    const focusDuration = duration.focusDuration;
    const customFocusDurations = duration.customFocusDurations;
    const followSystem = useThemeStore((s) => s.followSystem);
    const setFollowSystem = useThemeStore((s) => s.setFollowSystem);
    const { handleSetFocusDuration, handleOpenCustomModal, handleRemoveCustom } = duration;
    const handleKeepScreenOnChange = (value: boolean) => {
        setKeepScreenOn(value);
    };
    const handleHapticsChange = (value: boolean) => {
        setHapticsEnabled(value);
        if (value) hapticTap();
    };
    return (
        <View style={styles.section}>
            {/* Genel Ayarlar */}
            <Text size="sm" weight="semibold" color={theme.colors.text.secondary} style={styles.sectionTitle}>
                {t('settings.general')}
            </Text>
            <Card style={styles.card}>
                {/* Dil */}
                <Pressable
                    onPress={onOpenLanguage}
                    style={styles.settingRow}
                    accessibilityRole="button"
                    accessibilityLabel={getLanguageMeta(language).nativeName}
                >
                    <View style={styles.settingLeft}>
                        <View style={styles.iconWrapper}>
                            <Globe size={20} color={theme.colors.primary.cat} />
                        </View>
                        <View style={styles.settingText}>
                            <Text weight="semibold">{t('settings.language')}</Text>
                            <Text size="sm" color={theme.colors.text.secondary}>
                                {getLanguageMeta(language).flag} {getLanguageMeta(language).nativeName}
                            </Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                        <Text size="sm" color={theme.colors.text.secondary} weight="medium" style={{ flexShrink: 1 }}>
                            {getLanguageMeta(language).nativeName}
                        </Text>
                        <View style={isRTL ? { transform: [{ scaleX: -1 }] } : undefined}>
                            <ChevronRight size={18} color={theme.colors.text.secondary} />
                        </View>
                    </View>
                </Pressable>
                <View style={styles.divider} />

                {/* Odaklanma Suresi */}
                <View>
                    <View style={styles.settingRow}>
                        <View style={styles.settingLeft}>
                            <View style={styles.iconWrapper}>
                                <Clock size={20} color={theme.colors.primary.cat} />
                            </View>
                            <Text weight="semibold">{t('settings.focus_duration')}</Text>
                        </View>
                    </View>
                    <Text size="sm" color={theme.colors.text.secondary} style={{ marginTop: theme.spacing.sm }}>
                        {t('settings.custom_duration_hint')}
                    </Text>
                    <View style={styles.pillsRow}>
                        {FOCUS_OPTIONS.map((opt) => (
                            <Pressable
                                key={opt.value}
                                onPress={() => handleSetFocusDuration(opt.value)}
                                hitSlop={6}
                                style={({ pressed }) => ([
                                    styles.pill,
                                    focusDuration === opt.value && styles.pillSelected,
                                    pressed && { opacity: 0.85 },
                                ])}
                            >
                                <Text
                                    size="sm"
                                    weight={focusDuration === opt.value ? 'semibold' : 'medium'}
                                    color={focusDuration === opt.value ? theme.colors.primary.cat : theme.colors.text.secondary}
                                    align="center"
                                >
                                    {t(opt.labelKey)}
                                </Text>
                            </Pressable>
                        ))}
                        {customFocusDurations.map((minutes) => (
                            <View
                                key={`custom-${minutes}`}
                                style={[
                                    styles.pill,
                                    { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6 },
                                    focusDuration === minutes && styles.pillSelected,
                                ]}
                            >
                                <Pressable
                                    onPress={() => handleSetFocusDuration(minutes)}
                                    onLongPress={() => handleRemoveCustom(minutes)}
                                    hitSlop={6}
                                    style={{ flexDirection: 'row', alignItems: 'center' }}
                                >
                                    <Text
                                        size="sm"
                                        weight={focusDuration === minutes ? 'semibold' : 'medium'}
                                        color={focusDuration === minutes ? theme.colors.primary.cat : theme.colors.text.secondary}
                                        align="center"
                                    >
                                        {t('settings.minutes_label', { minutes })}
                                    </Text>
                                </Pressable>
                                <Pressable
                                    onPress={() => handleRemoveCustom(minutes)}
                                    hitSlop={8}
                                    style={{
                                        backgroundColor: theme.colors.backgrounds.subtle,
                                        borderRadius: 9999,
                                        padding: 2,
                                        borderWidth: 1,
                                        borderColor: theme.colors.ui.border,
                                    }}
                                    accessibilityLabel={t('settings.custom_remove_accessibility', { minutes: String(minutes) })}
                                >
                                    <X size={12} color={theme.colors.text.secondary} />
                                </Pressable>
                            </View>
                        ))}
                        <Pressable
                            onPress={handleOpenCustomModal}
                            hitSlop={6}
                            style={({ pressed }) => [
                                styles.pill,
                                {
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    gap: 6,
                                    borderStyle: 'dashed' as const,
                                },
                                pressed && { opacity: 0.85 },
                            ]}
                        >
                            <Plus size={14} color={theme.colors.primary.cat} />
                            <Text size="sm" weight="medium" color={theme.colors.primary.cat}>
                                {t('settings.add_custom')}
                            </Text>
                        </Pressable>
                    </View>
                </View>
                <View style={styles.divider} />

                {/* Ekran Hep Acik */}
                <View style={styles.settingRow}>
                    <View style={styles.settingLeft}>
                        <View style={styles.iconWrapper}>
                            <Monitor size={20} color={theme.colors.primary.cat} />
                        </View>
                        <View style={styles.settingText}>
                            <Text weight="semibold" style={{ flexShrink: 1 }}>{t('settings.screen_always_on')}</Text>
                            <Text size="sm" color={theme.colors.text.secondary} style={{ flexShrink: 1 }}>
                                {t('settings.screen_always_on_desc')}
                            </Text>
                        </View>
                    </View>
                    <Switch
                        style={{ flexShrink: 0 }}
                        value={keepScreenOn}
                        onValueChange={handleKeepScreenOnChange}
                        trackColor={{ false: theme.colors.ui.disabled, true: theme.colors.primary.cat }}
                        thumbColor={'#ffffff'}
                    />
                </View>
                <View style={styles.divider} />
                {/* Haptics */}
                <View style={styles.settingRow}>
                    <View style={styles.settingLeft}>
                        <View style={styles.iconWrapper}>
                            <Vibrate size={20} color={theme.colors.primary.cat} />
                        </View>
                        <View style={styles.settingText}>
                            <Text weight="semibold" style={{ flexShrink: 1 }}>{t('settings.haptics')}</Text>
                            <Text size="sm" color={theme.colors.text.secondary} style={{ flexShrink: 1 }}>
                                {t('settings.haptics_desc')}
                            </Text>
                        </View>
                    </View>
                    <Switch
                        style={{ flexShrink: 0 }}
                        value={hapticsEnabled}
                        onValueChange={handleHapticsChange}
                        trackColor={{ false: theme.colors.ui.disabled, true: theme.colors.primary.cat }}
                        thumbColor={'#ffffff'}
                    />
                </View>
                <View style={styles.divider} />
                {/* Sistem temasını takip et */}
                <View style={styles.settingRow}>
                    <View style={styles.settingLeft}>
                        <View style={styles.iconWrapper}>
                            <Palette size={20} color={theme.colors.primary.cat} />
                        </View>
                        <View style={styles.settingText}>
                            <Text weight="semibold" style={{ flexShrink: 1 }}>{t('profile.follow_system')}</Text>
                            <Text size="sm" color={theme.colors.text.secondary} style={{ flexShrink: 1 }}>
                                {t('profile.follow_system_hint')}
                            </Text>
                        </View>
                    </View>
                    <Switch
                        style={{ flexShrink: 0 }}
                        value={followSystem}
                        onValueChange={setFollowSystem}
                        trackColor={{ false: theme.colors.ui.disabled, true: theme.colors.primary.cat }}
                        thumbColor={'#ffffff'}
                    />
                </View>
                <PersonalizationSection />
            </Card>
        </View>
    );
}
