import React from 'react';
import { View, Pressable, I18nManager } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Text } from '../ui/Text';
import { useTheme } from '../../constants/theme';
import { useSettingsStyles } from './settingsStyles';

export function SettingsHeader() {
    const theme = useTheme();
    const router = useRouter();
    const { t } = useTranslation();
    const isRTL = I18nManager.isRTL;
    const styles = useSettingsStyles(theme);
    return (
        <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backButton}>
                <View style={isRTL ? { transform: [{ scaleX: -1 }] } : undefined}>
                    <ChevronLeft size={24} color={theme.colors.text.primary} />
                </View>
            </Pressable>
            <View style={styles.headerTitle}>
                <Text size="xl" weight="bold">
                    {t('common.settings')}
                </Text>
            </View>
        </View>
    );
}
