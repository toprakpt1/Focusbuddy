import React, { useMemo } from 'react';
import { View, StyleSheet, ScrollView, Pressable, Linking, I18nManager } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Text } from '../src/components/ui/Text';
import { Card } from '../src/components/ui/Card';
import { useTheme } from '../src/constants/theme';
import { privacyContent } from '../src/constants/privacyContent';
import { ChevronLeft, Shield, Mail, Calendar } from 'lucide-react-native';
import { useSettingsStore } from '../src/stores/useSettingsStore';
import { useTranslation } from 'react-i18next';
import { SUPPORT_EMAIL, supportMailto } from '../src/constants/contact';

export default function PrivacyScreen() {
    const theme = useTheme();
    const router = useRouter();
    const language = useSettingsStore((s) => s.language);
    const { t } = useTranslation();
    // Legal body only exists in tr/en — UI chrome is fully translated, body falls back to English.
    const content = language === 'tr' ? privacyContent.tr : privacyContent.en;

    const styles = useMemo(() => StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.colors.backgrounds.main,
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.md,
            gap: theme.spacing.md,
            backgroundColor: theme.colors.backgrounds.cardSolid,
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.ui.border,
        },
        backButton: {
            padding: theme.spacing.sm,
            borderRadius: theme.radius.full,
            backgroundColor: theme.colors.backgrounds.subtle,
            borderWidth: 1,
            borderColor: theme.colors.ui.border,
        },
        headerTitle: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.sm,
        },
        content: {
            padding: theme.spacing.lg,
            gap: theme.spacing.lg,
            paddingBottom: theme.spacing.xxl,
        },
        badgeRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.sm,
            backgroundColor: theme.colors.backgrounds.subtle,
            borderWidth: 1,
            borderColor: theme.colors.ui.border,
            borderRadius: theme.radius.full,
            paddingVertical: 6,
            paddingHorizontal: 12,
            alignSelf: 'flex-start',
        },
        heroCard: {
            gap: theme.spacing.sm,
            borderWidth: 1,
            borderColor: theme.colors.ui.border,
            backgroundColor: theme.colors.backgrounds.cardSolid,
        },
        heroTitle: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.sm,
        },
        sectionCard: {
            gap: theme.spacing.sm,
            borderWidth: 1,
            borderColor: theme.colors.ui.border,
            backgroundColor: theme.colors.backgrounds.cardSolid,
        },
        headingRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.sm,
        },
        headingAccent: {
            width: 28,
            height: 28,
            borderRadius: 8,
            backgroundColor: theme.colors.backgrounds.subtle,
            borderWidth: 1,
            borderColor: theme.colors.ui.border,
            alignItems: 'center',
            justifyContent: 'center',
        },
        bodyLine: {
            lineHeight: 20,
        },
        bulletRow: {
            flexDirection: 'row',
            gap: 8,
            alignItems: 'flex-start',
        },
        bulletDot: {
            marginTop: 7,
            width: 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: theme.colors.primary.cat,
        },
        contactButton: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: theme.spacing.sm,
            paddingVertical: 14,
            borderRadius: theme.radius.lg,
            backgroundColor: theme.colors.primary.cat,
        },
        footer: {
            gap: theme.spacing.sm,
            alignItems: 'center',
        },
    }), [theme]);

    const renderBody = (body: string) => {
        const lines = body.split('\n');
        return lines.map((line, idx) => {
            const trimmed = line.trim();
            const isBullet = trimmed.startsWith('•') || trimmed.startsWith('-');
            const text = isBullet ? trimmed.replace(/^•\s?/, '').replace(/^-+\s?/, '') : trimmed;
            if (!text) return <View key={idx} style={{ height: 8 }} />;
            if (isBullet) {
                return (
                    <View key={idx} style={styles.bulletRow}>
                        <View style={styles.bulletDot} />
                        <Text size="sm" color={theme.colors.text.secondary} style={[styles.bodyLine, { flex: 1 }]}>
                            {text}
                        </Text>
                    </View>
                );
            }
            return (
                <Text key={idx} size="sm" color={theme.colors.text.secondary} style={styles.bodyLine}>
                    {text}
                </Text>
            );
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Pressable
                    onPress={() => {
                        try {
                            if (router.canGoBack()) router.back();
                            else router.replace('/settings');
                        } catch {
                            router.replace('/settings');
                        }
                    }}
                    style={styles.backButton}
                >
                    <ChevronLeft size={24} color={theme.colors.text.primary} style={{ transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }] }} />
                </Pressable>
                <View style={styles.headerTitle}>
                    <Shield size={20} color={theme.colors.primary.cat} />
                    <Text size="lg" weight="bold" style={{ flex: 1 }}>
                        {content.title}
                    </Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Last updated badge */}
                <View style={styles.badgeRow}>
                    <Calendar size={14} color={theme.colors.text.secondary} />
                    <Text size="xs" weight="medium" color={theme.colors.text.secondary}>
                        {content.lastUpdated}
                    </Text>
                </View>

                {/* Hero intro */}
                <Card style={styles.heroCard}>
                    <View style={styles.heroTitle}>
                        <Shield size={18} color={theme.colors.primary.cat} />
                        <Text weight="semibold">
                            {t('privacy.ui_overview')}
                        </Text>
                    </View>
                    <Text size="sm" color={theme.colors.text.secondary} style={styles.bodyLine}>
                            {t('privacy.ui_summary')}
                    </Text>
                </Card>

                {/* Sections */}
                {content.sections.map((section, index) => (
                    <Card key={index} style={styles.sectionCard}>
                        <View style={styles.headingRow}>
                            <View style={styles.headingAccent}>
                                <Text size="xs" weight="bold" color={theme.colors.primary.cat}>
                                    {index + 1}
                                </Text>
                            </View>
                            <Text weight="semibold" style={{ flex: 1 }}>
                                {section.heading.replace(/^\d+\.\s*/, '')}
                            </Text>
                        </View>
                        <View style={{ gap: 6, marginTop: 2 }}>{renderBody(section.body)}</View>
                    </Card>
                ))}

                {/* Contact */}
                <Card style={styles.sectionCard}>
                    <Pressable
                        onPress={() => Linking.openURL(supportMailto('FocusBuddy Privacy'))}
                        style={styles.contactButton}
                    >
                        <Mail size={18} color="#fff" />
                        <Text weight="semibold" color="#fff">
                            {SUPPORT_EMAIL}
                        </Text>
                    </Pressable>
                    <View style={styles.footer}>
                        <Text size="xs" color={theme.colors.text.muted} align="center">
                            {t('privacy.ui_disclaimer')}
                        </Text>
                    </View>
                </Card>
            </ScrollView>
        </SafeAreaView>
    );
}
