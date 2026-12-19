import React from 'react';
import { View, Pressable, Modal, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react-native';
import { Text } from '../ui/Text';
import { useTheme } from '../../constants/theme';
import { useSettingsStyles } from './settingsStyles';

export interface CustomDurationModalProps {
    visible: boolean;
    input: string;
    error: string | null;
    onInputText: (value: string) => void;
    onConfirm: () => void;
    onClose: () => void;
}

export function CustomDurationModal({ visible, input, error, onInputText, onConfirm, onClose }: CustomDurationModalProps) {
    const theme = useTheme();
    const { t } = useTranslation();
    const styles = useSettingsStyles(theme);
    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            <View style={styles.modalOverlay}>
                <Pressable style={styles.modalBackdrop} onPress={onClose} />
                <View style={[styles.modalCard, { backgroundColor: theme.colors.backgrounds.cardSolid, borderColor: theme.colors.ui.border }]}>
                    <View style={styles.modalHeader}>
                        <Text weight="bold" size="lg">
                            {t('settings.custom_title')}
                        </Text>
                        <Pressable onPress={onClose} hitSlop={8} style={styles.modalClose}>
                            <X size={20} color={theme.colors.text.secondary} />
                        </Pressable>
                    </View>
                    <Text size="sm" color={theme.colors.text.secondary}>
                        {t('settings.custom_desc')}
                    </Text>
                    <TextInput
                        value={input}
                        onChangeText={onInputText}
                        placeholder={t('settings.custom_placeholder')}
                        placeholderTextColor={theme.colors.text.muted}
                        keyboardType="number-pad"
                        maxLength={3}
                        style={[
                            styles.textInput,
                            {
                                backgroundColor: theme.colors.backgrounds.subtle,
                                borderColor: error ? theme.colors.accents.warning : theme.colors.ui.border,
                                color: theme.colors.text.primary,
                            },
                        ]}
                        autoFocus
                    />
                    {error ? (
                        <Text size="sm" color={theme.colors.accents.warning}>
                            {error}
                        </Text>
                    ) : null}
                    <View style={styles.modalActions}>
                        <Pressable
                            onPress={onClose}
                            style={[styles.modalButton, { backgroundColor: theme.colors.backgrounds.subtle, borderColor: theme.colors.ui.border }]}
                        >
                            <Text weight="medium" align="center">
                                {t('settings.custom_cancel')}
                            </Text>
                        </Pressable>
                        <Pressable
                            onPress={onConfirm}
                            style={[styles.modalButton, styles.modalButtonPrimary, { backgroundColor: theme.colors.primary.cat }]}
                        >
                            <Text weight="semibold" color="#FFF" align="center">
                                {t('settings.custom_add')}
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}
