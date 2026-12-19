import React from 'react';
import { View, Pressable, Linking } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Wrench, Lightbulb } from 'lucide-react-native';
import { Text } from '../ui/Text';
import { Card } from '../ui/Card';
import { useTheme } from '../../constants/theme';
import { SUPPORT_EMAIL } from '../../constants/contact';
import { useSettingsStyles } from './settingsStyles';

export function SupportSection() {
    const theme = useTheme();
    const { t } = useTranslation();
    const styles = useSettingsStyles(theme);
    const handleContactSupport = () => {
        const subject = encodeURIComponent(t('settings.report_issue_subject'));
        Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${subject}`);
    };

    const handleSuggestFeature = () => {
        const subject = encodeURIComponent(t('settings.suggest_feature_subject'));
        Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${subject}`);
    };
    return (
        <View style={styles.section}>
            {/* Destek & Geri Bildirim */}
            <Text size="sm" weight="semibold" color={theme.colors.text.secondary} style={styles.sectionTitle}>
                {t('settings.support_feedback')}
            </Text>
            <Card style={styles.card}>
                {/* Sorun Bildir */}
                <Pressable onPress={handleContactSupport} style={styles.actionButton}>
                    <View style={styles.iconWrapper}>
                        <Wrench size={20} color={theme.colors.primary.cat} />
                    </View>
                    <Text weight="semibold">{t('settings.report_issue')}</Text>
                </Pressable>

                <View style={styles.divider} />

                {/* Öneride Bulun */}
                <Pressable onPress={handleSuggestFeature} style={styles.actionButton}>
                    <View style={styles.iconWrapper}>
                        <Lightbulb size={20} color={theme.colors.accents.xp} />
                    </View>
                    <Text weight="semibold">{t('settings.suggest_feature')}</Text>
                </Pressable>
            </Card>
        </View>
    );
}
