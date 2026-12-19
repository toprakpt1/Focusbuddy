import React, { useMemo, useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, Modal, TextInput, Pressable, Dimensions, Linking } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../../src/components/ui/Text';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { CharacterDisplay } from '../../src/components/character/CharacterDisplay';
import { useUserStore } from '../../src/stores/useUserStore';
import { useTheme } from '../../src/constants/theme';
import type { CompanionType } from '../../src/types';
import { Sparkles, CheckCircle2, Lock, Coins, Pencil, Star } from 'lucide-react-native';
import { COMPANIONS } from '../../src/constants/companions';
import { GITHUB_REPO } from '../../src/constants/github';
import { checkGithubStar, isValidGithubUsername } from '../../src/services/githubStar';
import { hapticTap, hapticSuccess, hapticError } from '../../src/utils/haptics';
import { MountReveal, TabTransition, Stagger } from '../../src/components/TabTransition';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
// 2 sütun garanti: padding 24*2 + gap 16 hesaplı
const CARD_WIDTH = (SCREEN_WIDTH - 24 * 2 - 16) / 2;

export default function ShopScreen() {
    const { t } = useTranslation();
    const {
        activeCompanion,
        setActiveCompanion,
        unlockedCompanions,
        level,
        currency,
        purchaseCompanion,
        unlockCompanion,
        companionNames,
        renameCompanion,
    } = useUserStore();
    const theme = useTheme();
    const [renameTarget, setRenameTarget] = useState<CompanionType | null>(null);
    const [renameValue, setRenameValue] = useState('');
    const [renameError, setRenameError] = useState<string | null>(null);
    const [githubOpen, setGithubOpen] = useState(false);
    const [githubUsername, setGithubUsername] = useState('');
    const [githubBusy, setGithubBusy] = useState(false);
    const [githubError, setGithubError] = useState<string | null>(null);

    const handleSelect = (type: CompanionType) => {
        if (unlockedCompanions?.includes(type)) {
            hapticTap();
            setActiveCompanion(type);
        }
    };

    const handlePurchase = (type: CompanionType) => {
        const success = purchaseCompanion(type);
        if (success) {
            const name = companionNames?.[type] ?? t(`companions.${type}`) ?? type;
            hapticSuccess();
            Alert.alert(t('shop.companion_unlocked', { name }));
        } else {
            hapticError();
            Alert.alert(t('shop.insufficient_coins'));
        }
    };

    const closeGithubModal = () => {
        if (githubBusy) return;
        setGithubOpen(false);
        setGithubError(null);
    };

    const handleOpenGithub = () => {
        hapticTap();
        Linking.openURL(GITHUB_REPO.url).catch(() => {
            setGithubError(t('shop.github_error'));
        });
    };

    const handleVerifyStar = async () => {
        if (githubBusy) return;
        const name = githubUsername.trim();
        if (!isValidGithubUsername(name.replace(/^@/, ''))) {
            hapticError();
            setGithubError(t('shop.github_invalid_username'));
            return;
        }
        hapticTap();
        setGithubError(null);
        setGithubBusy(true);
        const result = await checkGithubStar(name);
        setGithubBusy(false);
        if (result === 'starred') {
            const unlocked = unlockCompanion('quokka');
            hapticSuccess();
            setGithubOpen(false);
            setGithubUsername('');
            if (unlocked) Alert.alert(t('shop.github_unlocked'));
            return;
        }
        hapticError();
        if (result === 'invalid_username') setGithubError(t('shop.github_invalid_username'));
        else if (result === 'not_starred') setGithubError(t('shop.github_not_starred'));
        else if (result === 'rate_limited') setGithubError(t('shop.github_rate_limited'));
        else setGithubError(t('shop.github_error'));
    };

    const openRename = (type: CompanionType) => {
        const current = companionNames?.[type] ?? t(`companions.${type}`) ?? type;
        setRenameValue(current);
        setRenameError(null);
        setRenameTarget(type);
    };

    const confirmRename = () => {
        const trimmed = renameValue.trim();
        if (!trimmed) {
            setRenameError(t('shop.rename_error_empty'));
            return;
        }
        if (trimmed.length > 20) {
            setRenameError(t('shop.rename_error_long'));
            return;
        }
        if (renameTarget) {
            renameCompanion(renameTarget, trimmed);
            setRenameTarget(null);
        }
    };

    const styles = useMemo(
        () =>
            StyleSheet.create({
                container: {
                    flex: 1,
                    backgroundColor: theme.colors.backgrounds.main,
                },
                content: {
                    padding: theme.spacing.lg,
                    gap: theme.spacing.lg,
                },
                balanceRow: {
                    flexDirection: 'row' as const,
                    alignItems: 'center' as const,
                    gap: theme.spacing.sm,
                    backgroundColor: theme.colors.backgrounds.cardSolid,
                    paddingHorizontal: theme.spacing.md,
                    paddingVertical: theme.spacing.sm,
                    borderRadius: theme.radius.sm,
                    borderWidth: 1,
                    borderColor: theme.colors.ui.border,
                    alignSelf: 'flex-start' as const,
                },
                sectionHeader: {
                    flexDirection: 'row' as const,
                    alignItems: 'center' as const,
                    gap: theme.spacing.sm,
                    marginTop: theme.spacing.md,
                },
                grid: {
                    flexDirection: 'row' as const,
                    flexWrap: 'wrap' as const,
                    gap: 16,
                },
                companionCard: {
                    width: CARD_WIDTH,
                    alignItems: 'center' as const,
                    paddingVertical: theme.spacing.lg,
                    paddingHorizontal: theme.spacing.sm,
                    gap: theme.spacing.xs,
                },
                companionImageWrap: {
                    width: 70,
                    height: 70,
                    alignItems: 'center' as const,
                    justifyContent: 'center' as const,
                },
                statusRow: {
                    flexDirection: 'row' as const,
                    alignItems: 'center' as const,
                    gap: 4,
                    marginTop: 4,
                },
                nameRow: {
                    flexDirection: 'row' as const,
                    alignItems: 'center' as const,
                    gap: 6,
                    marginTop: 8,
                },
                pencilBtn: {
                    padding: 4,
                    borderRadius: 999,
                    backgroundColor: theme.colors.backgrounds.subtle,
                },
                modalOverlay: {
                    flex: 1,
                    backgroundColor: theme.colors.backgrounds.overlay,
                    justifyContent: 'center' as const,
                    alignItems: 'center' as const,
                    padding: theme.spacing.lg,
                },
                modalCard: {
                    width: '100%' as const,
                    maxWidth: 360,
                    backgroundColor: theme.colors.backgrounds.cardSolid,
                    borderRadius: theme.radius.md,
                    padding: theme.spacing.lg,
                    gap: theme.spacing.md,
                    borderWidth: 1,
                    borderColor: theme.colors.ui.border,
                },
                modalInput: {
                    borderWidth: 1,
                    borderColor: theme.colors.ui.border,
                    borderRadius: theme.radius.sm,
                    paddingHorizontal: theme.spacing.md,
                    paddingVertical: 10,
                    color: theme.colors.text.primary,
                    backgroundColor: theme.colors.backgrounds.main,
                },
                modalActions: {
                    flexDirection: 'row' as const,
                    justifyContent: 'flex-end' as const,
                    gap: theme.spacing.sm,
                },
            }),
        [theme]
    );
    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <TabTransition name="shop" effect="tray">
            <ScrollView contentContainerStyle={styles.content}>
            <Stagger name="shop" variant="fade" itemDelay={20} gap={theme.spacing.lg}>
                <View style={styles.balanceRow}>
                    <Coins size={16} color={theme.colors.text.secondary} />
                    <Text weight="bold">{t('shop.balance', { count: currency })}</Text>
                </View>

                <View style={styles.sectionHeader}>
                    <Sparkles size={20} color={theme.colors.primary.cat} />
                    <Text size="lg" weight="semibold">
                        {t('shop.your_buddies')}
                    </Text>
                </View>

                <View style={styles.grid}>
                    {COMPANIONS.map((companion) => {
                        const { type } = companion;
                        const displayName = companionNames?.[type] ?? t(`companions.${type}`);
                        const isUnlocked = unlockedCompanions?.includes(type) ?? false;
                        const isSelected = activeCompanion === type;
                        const isGithubLocked = !isUnlocked && companion.githubStarRequired === true;
                        const isXpLocked = !isUnlocked && companion.unlockLevel !== undefined && companion.unlockLevel > 0 && level < companion.unlockLevel;
                        const isCoinLocked = !isUnlocked && companion.price !== undefined;
                        const canAfford = companion.price !== undefined && currency >= companion.price;

                        return (
                            <Card
                                key={type}
                                selected={isUnlocked && isSelected}
                                onPress={isUnlocked ? () => handleSelect(type) : undefined}
                                style={[
                                    styles.companionCard,
                                    { opacity: isUnlocked ? 1 : 0.5 },
                                ]}
                            >
                                <View style={styles.companionImageWrap}>
                                    <CharacterDisplay type={type} mood="idle" size="sm" />
                                </View>
                                <View style={styles.nameRow}>
                                    <Text size="md" weight="semibold" align="center" numberOfLines={1} style={{ flexShrink: 1 }}>
                                        {displayName}
                                    </Text>
                                    {isUnlocked && (
                                        <Pressable onPress={() => openRename(type)} style={styles.pencilBtn} hitSlop={6} accessibilityLabel={t('shop.rename_title')}>
                                            <Pencil size={12} color={theme.colors.text.secondary} />
                                        </Pressable>
                                    )}
                                </View>
                                {isUnlocked ? (
                                    isSelected && (
                                        <MountReveal duration={180}>
                                        <View style={styles.statusRow}>
                                            <CheckCircle2 size={12} color={theme.colors.primary.cat} />
                                            <Text size="xs" color={theme.colors.primary.cat} weight="bold">
                                                {t('shop.selected')}
                                            </Text>
                                        </View>
                                        </MountReveal>
                                    )
                                ) : isGithubLocked ? (
                                    <>
                                        <View style={styles.statusRow}>
                                            <Star size={12} color={theme.colors.text.secondary} />
                                            <Text size="xs" color={theme.colors.text.secondary} weight="bold">
                                                {t('shop.github_lock')}
                                            </Text>
                                        </View>
                                        <Button
                                            label={t('shop.github_cta')}
                                            onPress={() => {
                                                hapticTap();
                                                setGithubError(null);
                                                setGithubOpen(true);
                                            }}
                                            variant="buy"
                                            size="sm"
                                            style={{ marginTop: 6, width: '100%' }}
                                        />
                                    </>
                                ) : isXpLocked ? (
                                    <View style={styles.statusRow}>
                                        <Lock size={12} color={theme.colors.text.secondary} />
                                        <Text size="xs" color={theme.colors.text.secondary} weight="bold">
                                            {t('shop.unlock_at_level', { level: companion.unlockLevel })}
                                        </Text>
                                    </View>
                                ) : isCoinLocked ? (
                                    <>
                                        <View style={styles.statusRow}>
                                            <Lock size={12} color={theme.colors.text.secondary} />
                                            <Text size="xs" color={theme.colors.text.secondary} weight="bold">
                                                {t('shop.price', { price: companion.price })}
                                            </Text>
                                        </View>
                                        <Button
                                            label={canAfford ? t('shop.buy_for', { price: companion.price }) : t('shop.need_more', { price: companion.price })}
                                            onPress={() => handlePurchase(type)}
                                            disabled={!canAfford}
                                            variant={canAfford ? 'buy' : 'ghost'}
                                            size="sm"
                                            style={{ marginTop: 6, width: '100%' }}
                                        />
                                        {!canAfford && (
                                            <Text size="xs" color={theme.colors.text.secondary} align="center">
                                                {t('shop.earn_hint')}
                                            </Text>
                                        )}
                                    </>
                                ) : (
                                    <View style={styles.statusRow}>
                                        <Lock size={12} color={theme.colors.text.secondary} />
                                        <Text size="xs" color={theme.colors.text.secondary} weight="bold">
                                            {t('shop.locked')}
                                        </Text>
                                    </View>
                                )}
                            </Card>
                        );
                    })}
                </View>
            </Stagger>
            </ScrollView>
            </TabTransition>
            <Modal visible={renameTarget !== null} transparent animationType="fade" onRequestClose={() => setRenameTarget(null)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text weight="semibold" size="lg">{t('shop.rename_title')}</Text>
                        <TextInput
                            value={renameValue}
                            onChangeText={(v) => {
                                setRenameValue(v);
                                if (renameError) setRenameError(null);
                            }}
                            placeholder={t('shop.rename_placeholder')}
                            placeholderTextColor={theme.colors.text.muted}
                            style={[styles.modalInput, renameError ? { borderColor: theme.colors.accents.warning } : null]}
                            maxLength={20}
                            autoFocus
                            returnKeyType="done"
                            onSubmitEditing={confirmRename}
                        />
                        {renameError && <Text size="xs" color={theme.colors.accents.warning}>{renameError}</Text>}
                        <Text size="xs" color={theme.colors.text.secondary}>{t('shop.rename_hint', { count: renameValue.trim().length })}</Text>
                        <View style={styles.modalActions}>
                            <Button label={t('common.cancel')} onPress={() => setRenameTarget(null)} variant="ghost" size="sm" />
                            <Button label={t('shop.rename_save')} onPress={confirmRename} size="sm" />
                        </View>
                    </View>
                </View>
            </Modal>
            <Modal visible={githubOpen} transparent animationType="fade" onRequestClose={closeGithubModal}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text weight="semibold" size="lg">{t('shop.github_modal_title')}</Text>
                        <Text size="sm" color={theme.colors.text.secondary}>{t('shop.github_modal_desc')}</Text>
                        <Button label={t('shop.github_open')} onPress={handleOpenGithub} variant="buy" size="sm" />
                        <TextInput
                            value={githubUsername}
                            onChangeText={(v) => {
                                setGithubUsername(v);
                                if (githubError) setGithubError(null);
                            }}
                            placeholder={t('shop.github_username_placeholder')}
                            placeholderTextColor={theme.colors.text.muted}
                            style={styles.modalInput}
                            autoCapitalize="none"
                            autoCorrect={false}
                            editable={!githubBusy}
                            returnKeyType="done"
                            onSubmitEditing={handleVerifyStar}
                        />
                        {githubError && <Text size="xs" color={theme.colors.accents.warning}>{githubError}</Text>}
                        <View style={styles.modalActions}>
                            <Button label={t('common.close')} onPress={closeGithubModal} variant="ghost" size="sm" />
                            <Button
                                label={githubBusy ? t('shop.github_verifying') : t('shop.github_verify')}
                                onPress={handleVerifyStar}
                                disabled={githubBusy}
                                size="sm"
                            />
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}
