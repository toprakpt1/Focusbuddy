import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import type { Theme } from '../../constants/theme';

export function useSettingsStyles(theme: Theme) {
    return useMemo(() => StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.colors.backgrounds.main,
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: theme.spacing.lg,
            paddingVertical: theme.spacing.md,
            gap: theme.spacing.lg,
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
        },
        content: {
            padding: theme.spacing.lg,
            gap: theme.spacing.lg,
        },
        section: {
            gap: theme.spacing.md,
        },
        sectionTitle: {
            marginStart: theme.spacing.sm,
            letterSpacing: 1.2,
        },
        card: {
            gap: theme.spacing.md,
        },
        settingRow: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingVertical: theme.spacing.md,
            gap: theme.spacing.md,
        },
        settingLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.md,
            flex: 1,
            flexShrink: 1,
            minWidth: 0,
        },
        settingText: {
            flex: 1,
            flexShrink: 1,
            minWidth: 0,
            gap: 2,
        },
        iconWrapper: {
            width: 40,
            height: 40,
            borderRadius: theme.radius.md,
            backgroundColor: theme.colors.backgrounds.subtle,
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: theme.colors.ui.border,
            flexShrink: 0,
        },
        divider: {
            height: 1,
            backgroundColor: theme.colors.ui.border,
            marginVertical: theme.spacing.xs,
        },
        optionsRow: {
            flexDirection: 'row',
            gap: theme.spacing.sm,
            marginTop: theme.spacing.sm,
        },
        pillsRow: {
            flexDirection: 'row',
            flexWrap: 'wrap' as const,
            gap: theme.spacing.sm,
            marginTop: theme.spacing.sm,
        },
        optionButton: {
            flex: 1,
            paddingVertical: theme.spacing.md,
            paddingHorizontal: theme.spacing.sm,
            borderRadius: theme.radius.lg,
            borderWidth: 2,
            borderColor: 'transparent',
            alignItems: 'center',
            backgroundColor: theme.colors.backgrounds.subtle,
        },
        optionButtonSelected: {
            borderColor: theme.colors.primary.cat,
            backgroundColor: theme.colors.backgrounds.cardSolid,
        },
        pill: {
            paddingVertical: 10,
            paddingHorizontal: 14,
            borderRadius: theme.radius.full,
            borderWidth: 1,
            borderColor: theme.colors.ui.border,
            backgroundColor: theme.colors.backgrounds.subtle,
        },
        pillSelected: {
            borderColor: theme.colors.primary.cat,
            backgroundColor: theme.colors.backgrounds.cardSolid,
        },
        chip: {
            paddingVertical: 8,
            paddingHorizontal: 12,
            borderRadius: theme.radius.full,
            borderWidth: 1,
            borderColor: theme.colors.ui.border,
            backgroundColor: theme.colors.backgrounds.subtle,
        },
        chipSelected: {
            borderColor: theme.colors.primary.cat,
            backgroundColor: theme.colors.backgrounds.cardSolid,
        },
        actionButton: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.md,
            paddingVertical: theme.spacing.md,
        },
        benefits: {
            gap: 10,
        },
        benefitRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
        },
        ctaRow: {
            marginTop: theme.spacing.sm,
        },
        modalOverlay: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: theme.spacing.lg,
        },
        modalBackdrop: {
            ...StyleSheet.absoluteFillObject,
            backgroundColor: 'rgba(0,0,0,0.4)',
        },
        modalCard: {
            width: '100%',
            maxWidth: 360,
            borderRadius: theme.radius.xl,
            padding: theme.spacing.lg,
            gap: theme.spacing.md,
            borderWidth: 1,
        },
        modalHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
        },
        modalClose: {
            padding: 4,
        },
        textInput: {
            borderWidth: 1,
            borderRadius: theme.radius.md,
            paddingHorizontal: theme.spacing.md,
            paddingVertical: 12,
            fontSize: 16,
        },
        modalActions: {
            flexDirection: 'row',
            gap: theme.spacing.sm,
            marginTop: theme.spacing.sm,
        },
        modalButton: {
            flex: 1,
            paddingVertical: 12,
            borderRadius: theme.radius.lg,
            borderWidth: 1,
            alignItems: 'center',
            justifyContent: 'center',
        },
        modalButtonPrimary: {
            borderColor: 'transparent',
        },
    }), [theme]);
}
