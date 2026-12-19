import React from 'react';
import { Modal, View, Pressable, FlatList, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { X, Check } from 'lucide-react-native';
import { Text } from '../ui/Text';
import { useTheme } from '../../constants/theme';
import { SUPPORTED_LANGUAGES, type Language } from '../../translate/languages';

type Props = {
    visible: boolean;
    selected: Language;
    onSelect: (code: Language) => void;
    onClose: () => void;
};

export function LanguagePanel({ visible, selected, onSelect, onClose }: Props) {
    const theme = useTheme();
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();

    if (!visible) return null;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            <View style={styles.overlay}>
                <Pressable style={styles.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" />
                <View
                    style={[
                        styles.sheet,
                        {
                            backgroundColor: theme.colors.backgrounds.cardSolid,
                            borderTopLeftRadius: theme.radius.xl,
                            borderTopRightRadius: theme.radius.xl,
                            paddingBottom: Math.max(insets.bottom, theme.spacing.md),
                        },
                    ]}
                >
                    <View style={[styles.header, { paddingHorizontal: theme.spacing.lg, paddingTop: theme.spacing.lg, paddingBottom: theme.spacing.md }]}>
                        <View style={styles.headerText}>
                            <Text weight="bold" size="lg">
                                {t('settings.language_panel_title')}
                            </Text>
                            <Text size="sm" color={theme.colors.text.secondary}>
                                {t('settings.language_panel_desc')}
                            </Text>
                        </View>
                        <Pressable
                            onPress={onClose}
                            hitSlop={8}
                            style={[styles.closeButton, { backgroundColor: theme.colors.backgrounds.subtle, borderColor: theme.colors.ui.border }]}
                            accessibilityRole="button"
                            accessibilityLabel="Close language panel"
                        >
                            <X size={20} color={theme.colors.text.secondary} />
                        </Pressable>
                    </View>

                    <FlatList
                        data={SUPPORTED_LANGUAGES}
                        keyExtractor={(item) => item.code}
                        style={styles.list}
                        contentContainerStyle={{ paddingBottom: theme.spacing.sm }}
                        renderItem={({ item, index }) => {
                            const isSelected = selected === item.code;
                            const isLast = index === SUPPORTED_LANGUAGES.length - 1;
                            return (
                                <Pressable
                                    onPress={() => {
                                        onSelect(item.code);
                                        onClose();
                                    }}
                                    hitSlop={8}
                                    android_ripple={{ color: theme.colors.ui.border }}
                                    accessibilityRole="button"
                                    accessibilityLabel={item.nativeName}
                                    style={[
                                        styles.row,
                                        {
                                            paddingVertical: theme.spacing.md,
                                            paddingHorizontal: theme.spacing.lg,
                                            borderBottomWidth: isLast ? 0 : 1,
                                            borderBottomColor: theme.colors.ui.border,
                                        },
                                    ]}
                                >
                                    <View style={styles.rowLeft}>
                                        <Text size="xl" style={styles.flag}>
                                            {item.flag}
                                        </Text>
                                        <View>
                                            <Text weight="semibold">{item.nativeName}</Text>
                                            <Text size="sm" color={theme.colors.text.secondary}>
                                                {item.englishName}
                                            </Text>
                                        </View>
                                    </View>
                                    <View style={styles.rowRight}>
                                        {isSelected ? <Check size={20} color={theme.colors.primary.cat} /> : null}
                                    </View>
                                </Pressable>
                            );
                        }}
                    />
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.4)',
    },
    sheet: {
        maxHeight: '75%',
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerText: {
        gap: 2,
        flex: 1,
    },
    closeButton: {
        width: 36,
        height: 36,
        borderRadius: 9999,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
    },
    list: {
        flexGrow: 0,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    rowLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    flag: {
        fontSize: 24,
    },
    rowRight: {
        width: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
