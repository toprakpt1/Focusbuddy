import React from 'react';
import { View, Pressable, Linking } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { Info, FileText, Globe, ShieldCheck } from 'lucide-react-native';
import { Text } from '../ui/Text';
import { Card } from '../ui/Card';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { useTheme } from '../../constants/theme';
import { useSettingsStyles } from './settingsStyles';

export function AboutSection() {
    const theme = useTheme();
    const router = useRouter();
    const { t } = useTranslation();
    const styles = useSettingsStyles(theme);
    const appVersion = useSettingsStore((s) => s.appVersion);
    const handleTermsOfUse = () => {
        router.push('/terms');
    };

    const handlePrivacyPolicy = () => {
        router.push('/privacy');
    };

    const handleOpenWebsite = () => {
        Linking.openURL('https://app-focusbuddy.netlify.app/');
    };
    return (
        <View style={styles.section}>
            {/* Hakkinda */}
            <Text size="sm" weight="semibold" color={theme.colors.text.secondary} style={styles.sectionTitle}>
                {t('settings.about')}
            </Text>
            <Card style={styles.card}>
                {/* Surum */}
                <View style={styles.settingRow}>
                    <View style={styles.settingLeft}>
                        <View style={styles.iconWrapper}>
                            <Info size={20} color={theme.colors.primary.cat} />
                        </View>
                        <Text weight="semibold">{t('settings.version')}</Text>
                    </View>
                    <Text color={theme.colors.text.secondary}>V{appVersion}</Text>
                </View>

                <View style={styles.divider} />

                {/* Kullanim Kosullari */}
                <Pressable onPress={handleTermsOfUse} style={styles.actionButton}>
                    <View style={styles.iconWrapper}>
                        <FileText size={20} color={theme.colors.primary.cat} />
                    </View>
                    <Text weight="semibold">{t('settings.terms')}</Text>
                </Pressable>

                <View style={styles.divider} />

                {/* Gizlilik Politikasi */}
                <Pressable onPress={handlePrivacyPolicy} style={styles.actionButton}>
                    <View style={styles.iconWrapper}>
                        <ShieldCheck size={20} color={theme.colors.primary.cat} />
                    </View>
                    <Text weight="semibold">{t('settings.privacy')}</Text>
                </Pressable>

                <View style={styles.divider} />
                <Pressable onPress={handleOpenWebsite} style={styles.actionButton}>
                    <View style={styles.iconWrapper}>
                        <Globe size={20} color={theme.colors.primary.cat} />
                    </View>
                    <Text weight="semibold">{t('settings.website')}</Text>
                </Pressable>
            </Card>
        </View>
    );
}
