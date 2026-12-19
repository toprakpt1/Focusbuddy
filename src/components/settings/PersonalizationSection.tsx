import React, { useState } from 'react';
import { View, Pressable, TextInput, ActivityIndicator, Alert, I18nManager } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Bell, MessageCircle, Volume2, Upload, X } from 'lucide-react-native';
import { Text } from '../ui/Text';
import { useSettingsStore, type FocusSoundId } from '../../stores/useSettingsStore';
import { useTheme } from '../../constants/theme';
import { useSettingsStyles } from './settingsStyles';
import { FOCUS_SOUNDS } from './settingsConstants';
import { previewFocusSound, pickCustomFocusSound, deleteCustomFocusSoundFile } from '../../services/focusSounds';
import { hapticTap } from '../../utils/haptics';

export function PersonalizationSection() {
    const theme = useTheme();
    const { t } = useTranslation();
    const styles = useSettingsStyles(theme);
    const isRTL = I18nManager.isRTL;
    const customCompletionMessage = useSettingsStore((s) => s.customCompletionMessage);
    const setCustomCompletionMessage = useSettingsStore((s) => s.setCustomCompletionMessage);
    const customFocusMessage = useSettingsStore((s) => s.customFocusMessage);
    const setCustomFocusMessage = useSettingsStore((s) => s.setCustomFocusMessage);
    const focusSound = useSettingsStore((s) => s.focusSound);
    const setFocusSound = useSettingsStore((s) => s.setFocusSound);
    const customFocusSoundUri = useSettingsStore((s) => s.customFocusSoundUri);
    const customFocusSoundName = useSettingsStore((s) => s.customFocusSoundName);
    const setCustomFocusSound = useSettingsStore((s) => s.setCustomFocusSound);
    const clearCustomFocusSound = useSettingsStore((s) => s.clearCustomFocusSound);
    const focusSoundLabel = (sound: FocusSoundId): string => {
        if (sound === 'default') return t('settings.sound_default');
        if (sound === 'custom') return customFocusSoundName ?? t('settings.sound_custom');
        return sound.charAt(0).toUpperCase() + sound.slice(1);
    };
    const [uploadingSound, setUploadingSound] = useState(false);
    const handleUploadCustomSound = async () => {
        if (uploadingSound) return;
        hapticTap();
        setUploadingSound(true);
        try {
            const picked = await pickCustomFocusSound();
            if (!picked) return;
            setCustomFocusSound(picked.uri, picked.name);
            setFocusSound('custom');
            void previewFocusSound('custom', picked.uri);
        } catch {
            Alert.alert(
                t('settings.sound_upload_failed_title'),
                t('settings.sound_upload_failed_desc')
            );
        } finally {
            setUploadingSound(false);
        }
    };
    const handleRemoveCustomSound = async () => {
        hapticTap();
        const uri = useSettingsStore.getState().customFocusSoundUri;
        clearCustomFocusSound();
        if (uri) await deleteCustomFocusSoundFile(uri);
    };
    return (
        <>
            <View style={styles.divider} />
            {/* Özel bitiş mesajı */}
            <View style={styles.settingRow}>
                <View style={styles.settingLeft}>
                    <View style={styles.iconWrapper}>
                        <Bell size={20} color={theme.colors.primary.cat} />
                    </View>
                    <View style={styles.settingText}>
                        <Text weight="semibold" style={{ flexShrink: 1 }}>{t('settings.custom_completion_title')}</Text>
                        <Text size="sm" color={theme.colors.text.secondary} style={{ flexShrink: 1 }}>
                            {t('settings.custom_completion_desc')}
                        </Text>
                    </View>
                </View>
            </View>
            <View style={{ gap: 4 }}>
                <TextInput
                    value={customCompletionMessage ?? ''}
                    onChangeText={(v) => setCustomCompletionMessage(v)}
                    placeholder={t('settings.custom_completion_placeholder')}
                    placeholderTextColor={theme.colors.text.muted}
                    maxLength={80}
                    style={[
                        styles.textInput,
                        {
                            backgroundColor: theme.colors.backgrounds.subtle,
                            borderColor: theme.colors.ui.border,
                            color: theme.colors.text.primary,
                        },
                    ]}
                />
                <Text size="xs" color={theme.colors.text.secondary} style={{ alignSelf: 'flex-end' }}>
                    {(customCompletionMessage ?? '').length}/80
                </Text>
            </View>
            <View style={styles.divider} />
            {/* Odaklanma mesajı */}
            <View style={styles.settingRow}>
                <View style={styles.settingLeft}>
                    <View style={styles.iconWrapper}>
                        <MessageCircle size={20} color={theme.colors.primary.cat} />
                    </View>
                    <View style={styles.settingText}>
                        <Text weight="semibold" style={{ flexShrink: 1 }}>{t('settings.custom_focus_title')}</Text>
                        <Text size="sm" color={theme.colors.text.secondary} style={{ flexShrink: 1 }}>
                            {t('settings.custom_focus_desc')}
                        </Text>
                    </View>
                </View>
            </View>
            <View style={{ gap: 4 }}>
                <TextInput
                    value={customFocusMessage ?? ''}
                    onChangeText={(v) => setCustomFocusMessage(v)}
                    placeholder={t('settings.custom_focus_placeholder')}
                    placeholderTextColor={theme.colors.text.muted}
                    maxLength={80}
                    style={[
                        styles.textInput,
                        {
                            backgroundColor: theme.colors.backgrounds.subtle,
                            borderColor: theme.colors.ui.border,
                            color: theme.colors.text.primary,
                        },
                    ]}
                />
                <Text size="xs" color={theme.colors.text.secondary} style={{ alignSelf: 'flex-end' }}>
                    {(customFocusMessage ?? '').length}/80
                </Text>
            </View>
            <View style={styles.divider} />
            {/* Odak bitiş sesi */}
            <View>
                <View style={styles.settingRow}>
                    <View style={styles.settingLeft}>
                        <View style={styles.iconWrapper}>
                            <Volume2 size={20} color={theme.colors.primary.cat} />
                        </View>
                        <View style={styles.settingText}>
                            <Text weight="semibold" style={{ flexShrink: 1 }}>{t('settings.finish_sound_title')}</Text>
                            <Text size="sm" color={theme.colors.text.secondary} style={{ flexShrink: 1 }}>
                                {t('settings.finish_sound_desc')}
                            </Text>
                        </View>
                    </View>
                </View>
                <View style={styles.pillsRow}>
                    {FOCUS_SOUNDS.map((sound) => (
                        <Pressable
                            key={sound}
                            onPress={() => {
                                hapticTap();
                                setFocusSound(sound);
                                void previewFocusSound(sound);
                            }}
                            hitSlop={6}
                            style={({ pressed }) => [
                                styles.pill,
                                focusSound === sound && styles.pillSelected,
                                pressed && { opacity: 0.85 },
                            ]}
                        >
                            <Text
                                size="sm"
                                weight={focusSound === sound ? 'semibold' : 'medium'}
                                color={focusSound === sound ? theme.colors.primary.cat : theme.colors.text.secondary}
                                align="center"
                            >
                                {focusSoundLabel(sound)}
                            </Text>
                        </Pressable>
                    ))}
                    {customFocusSoundUri ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Pressable
                                onPress={() => {
                                    hapticTap();
                                    setFocusSound('custom');
                                    void previewFocusSound('custom', customFocusSoundUri);
                                }}
                                hitSlop={6}
                                style={({ pressed }) => [
                                    styles.pill,
                                    focusSound === 'custom' && styles.pillSelected,
                                    pressed && { opacity: 0.85 },
                                    isRTL ? { borderTopLeftRadius: 0, borderBottomLeftRadius: 0 } : { borderTopRightRadius: 0, borderBottomRightRadius: 0 },
                                ]}
                            >
                                <Text
                                    size="sm"
                                    weight={focusSound === 'custom' ? 'semibold' : 'medium'}
                                    color={focusSound === 'custom' ? theme.colors.primary.cat : theme.colors.text.secondary}
                                    align="center"
                                    numberOfLines={1}
                                >
                                    {focusSoundLabel('custom')}
                                </Text>
                            </Pressable>
                            <Pressable
                                onPress={handleRemoveCustomSound}
                                hitSlop={8}
                                style={({ pressed }) => [
                                    styles.pill,
                                    isRTL ? { borderTopRightRadius: 0, borderBottomRightRadius: 0, borderRightWidth: 0 } : { borderTopLeftRadius: 0, borderBottomLeftRadius: 0, borderLeftWidth: 0 },
                                    pressed && { opacity: 0.85 },
                                ]}
                                accessibilityLabel={t('settings.remove_custom_sound')}
                            >
                                <X size={14} color={theme.colors.text.secondary} />
                            </Pressable>
                        </View>
                    ) : null}
                </View>
                {!customFocusSoundUri ? (
                    <Pressable
                        onPress={handleUploadCustomSound}
                        hitSlop={6}
                        disabled={uploadingSound}
                        style={({ pressed }) => [
                            styles.pill,
                            { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: theme.spacing.sm, alignSelf: 'flex-start' },
                            pressed && { opacity: 0.85 },
                        ]}
                    >
                        {uploadingSound ? (
                            <ActivityIndicator size="small" color={theme.colors.primary.cat} />
                        ) : (
                            <Upload size={14} color={theme.colors.primary.cat} />
                        )}
                        <Text size="sm" weight="medium" color={theme.colors.primary.cat} align="center">
                            {t('settings.upload_sound')}
                        </Text>
                    </Pressable>
                ) : null}
                {!customFocusSoundUri ? (
                    <Text size="xs" color={theme.colors.text.secondary} style={{ marginTop: theme.spacing.xs }}>
                        {t('settings.sound_format_hint')}
                    </Text>
                ) : null}
            </View>
        </>
    );
}
