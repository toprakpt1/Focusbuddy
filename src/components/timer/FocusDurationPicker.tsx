import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    Modal,
    View,
    Pressable,
    FlatList,
    StyleSheet,
    type NativeSyntheticEvent,
    type NativeScrollEvent,
} from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react-native';
import { Text } from '../ui/Text';
import { Button } from '../ui/Button';
import { useTheme } from '../../constants/theme';
import { hapticTap } from '../../utils/haptics';
import {
    DURATION_MIN,
    clampMinutes,
    buildMinuteOptions,
    mergeDurationPresets,
} from '../../utils/durationOptions';

const ITEM_HEIGHT = 52;
const VISIBLE_ROWS = 5;
const CENTER_OFFSET = ITEM_HEIGHT * Math.floor(VISIBLE_ROWS / 2);

const MINUTES = buildMinuteOptions();
type RowState = 'active' | 'near' | 'far';

type MinuteRowProps = {
    minutes: number;
    state: RowState;
    accent: string;
    nearColor: string;
    farColor: string;
    label: string;
};

const MinuteRow = memo(function MinuteRow({ minutes, state, accent, nearColor, farColor, label }: MinuteRowProps) {
    if (state === 'active') {
        return (
            <View style={[styles.row, { height: ITEM_HEIGHT }]}>
                <Animated.View key={`active-${minutes}`} entering={ZoomIn.duration(160)}>
                    <Text
                        size="xxl"
                        weight="bold"
                        color={accent}
                        align="center"
                        style={{ lineHeight: 32, textAlignVertical: 'center', includeFontPadding: false }}
                    >
                        {label}
                    </Text>
                </Animated.View>
            </View>
        );
    }
    return (
        <View style={[styles.row, { height: ITEM_HEIGHT }]}>
            <Text
                size={state === 'near' ? 'lg' : 'md'}
                weight="medium"
                color={state === 'near' ? nearColor : farColor}
                align="center"
                style={{ textAlignVertical: 'center', includeFontPadding: false }}
            >
                {label}
            </Text>
        </View>
    );
});

type Props = {
    visible: boolean;
    initialMinutes: number;
    customDurations: number[];
    onSave: (minutes: number) => void;
    onClose: () => void;
};

export function FocusDurationPicker({ visible, initialMinutes, customDurations, onSave, onClose }: Props) {
    const theme = useTheme();
    const { t } = useTranslation();
    const insets = useSafeAreaInsets();
    const listRef = useRef<FlatList<number>>(null);
    const selectedRef = useRef(clampMinutes(initialMinutes));
    const [selected, setSelected] = useState(selectedRef.current);

    const presets = useMemo(() => mergeDurationPresets(customDurations), [customDurations]);

    useEffect(() => {
        if (!visible) return;
        const clamped = clampMinutes(initialMinutes);
        selectedRef.current = clamped;
        setSelected(clamped);
        const timer = setTimeout(() => {
            const index = clamped - DURATION_MIN;
            try {
                listRef.current?.scrollToIndex({ index, animated: false });
            } catch {
                listRef.current?.scrollToOffset({ offset: index * ITEM_HEIGHT, animated: false });
            }
        }, 60);
        return () => clearTimeout(timer);
    }, [visible, initialMinutes]);

    const pick = useCallback((minutes: number, scroll: boolean) => {
        const clamped = clampMinutes(minutes);
        if (selectedRef.current !== clamped) {
            selectedRef.current = clamped;
            setSelected(clamped);
            hapticTap();
        }
        if (scroll) {
            const index = clamped - DURATION_MIN;
            try {
                listRef.current?.scrollToIndex({ index, animated: true });
            } catch {
                listRef.current?.scrollToOffset({ offset: index * ITEM_HEIGHT, animated: true });
            }
        }
    }, []);

    const handleScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
        const maxIndex = MINUTES.length - 1;
        const index = Math.min(maxIndex, Math.max(0, Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT)));
        const minutes = DURATION_MIN + index;
        if (selectedRef.current !== minutes) {
            selectedRef.current = minutes;
            setSelected(minutes);
            hapticTap();
        }
    }, []);

    const handleScrollEnd = useCallback(
        (e: NativeSyntheticEvent<NativeScrollEvent>) => {
            handleScroll(e);
        },
        [handleScroll]
    );

    if (!visible) return null;

    const accent = theme.colors.primary.cat;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            <View style={styles.overlay}>
                <Pressable
                    style={styles.backdrop}
                    onPress={onClose}
                    accessibilityRole="button"
                    accessibilityLabel={t('common.close')}
                />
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
                    <View style={[styles.header, { paddingHorizontal: theme.spacing.lg, paddingTop: theme.spacing.lg }]}>
                        <View style={{ flex: 1 }}>
                            <Text weight="bold" size="lg">
                                {t('home.duration_picker_title')}
                            </Text>
                            <Text size="sm" color={theme.colors.text.secondary}>
                                {t('home.duration_picker_desc')}
                            </Text>
                        </View>
                        <Pressable
                            onPress={onClose}
                            hitSlop={8}
                            style={[
                                styles.closeButton,
                                {
                                    backgroundColor: theme.colors.backgrounds.subtle,
                                    borderColor: theme.colors.ui.border,
                                },
                            ]}
                            accessibilityRole="button"
                            accessibilityLabel={t('common.close')}
                        >
                            <X size={20} color={theme.colors.text.secondary} />
                        </Pressable>
                    </View>

                    <View style={[styles.presets, { paddingHorizontal: theme.spacing.lg }]}>
                        {presets.map((m) => {
                            const isActive = selected === m;
                            return (
                                <Pressable
                                    key={m}
                                    onPress={() => pick(m, true)}
                                    hitSlop={6}
                                    accessibilityRole="button"
                                    accessibilityLabel={t('settings.minutes_label', { minutes: m })}
                                    style={[
                                        styles.pill,
                                        {
                                            borderColor: isActive ? accent : theme.colors.ui.border,
                                            backgroundColor: isActive ? accent + '1A' : 'transparent',
                                        },
                                    ]}
                                >
                                    <Text
                                        size="sm"
                                        weight={isActive ? 'semibold' : 'medium'}
                                        color={isActive ? accent : theme.colors.text.secondary}
                                        align="center"
                                    >
                                        {t('settings.minutes_label', { minutes: m })}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>

                    <View style={[styles.wheelWrap, { height: ITEM_HEIGHT * VISIBLE_ROWS }]}>
                        <FlatList
                            ref={listRef}
                            data={MINUTES}
                            keyExtractor={(m) => String(m)}
                            showsVerticalScrollIndicator={false}
                            snapToInterval={ITEM_HEIGHT}
                            snapToAlignment="start"
                            decelerationRate="fast"
                            scrollEventThrottle={16}
                            getItemLayout={(_, index) => ({
                                length: ITEM_HEIGHT,
                                offset: ITEM_HEIGHT * index,
                                index,
                            })}
                            ListHeaderComponent={<View style={{ height: CENTER_OFFSET }} />}
                            ListFooterComponent={<View style={{ height: CENTER_OFFSET }} />}
                            onScroll={handleScroll}
                            onMomentumScrollEnd={handleScrollEnd}
                            onScrollEndDrag={handleScrollEnd}
                            removeClippedSubviews={false}
                            renderItem={({ item }) => {
                                const dist = Math.abs(item - selected);
                                return (
                                    <MinuteRow
                                        minutes={item}
                                        state={dist === 0 ? 'active' : dist === 1 ? 'near' : 'far'}
                                        accent={accent}
                                        nearColor={theme.colors.text.secondary}
                                        farColor={theme.colors.text.muted}
                                        label={t('settings.minutes_label', { minutes: item })}
                                    />
                                );
                            }}
                        />
                        <View
                            pointerEvents="none"
                            style={[
                                styles.centerLine,
                                {
                                    top: CENTER_OFFSET,
                                    height: ITEM_HEIGHT,
                                    borderColor: theme.colors.ui.borderStrong,
                                    backgroundColor: accent + '12',
                                },
                            ]}
                        />
                    </View>

                    <View style={[styles.footer, { paddingHorizontal: theme.spacing.lg, marginTop: theme.spacing.sm }]}>
                        <Button
                            label={t('home.duration_picker_save')}
                            onPress={() => onSave(selected)}
                            size="lg"
                            centerLabel
                            style={styles.saveButton}
                        />
                        <Button
                            label={t('common.cancel')}
                            variant="ghost"
                            onPress={onClose}
                            size="sm"
                            style={styles.cancelButton}
                        />
                    </View>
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
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    sheet: {
        width: '100%',
        maxHeight: '85%',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    closeButton: {
        borderWidth: 1,
        borderRadius: 9999,
        padding: 8,
    },
    presets: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 16,
    },
    pill: {
        borderWidth: 1,
        borderRadius: 9999,
        paddingVertical: 8,
        paddingHorizontal: 14,
    },
    wheelWrap: {
        position: 'relative',
        overflow: 'hidden',
        marginTop: 8,
    },
    row: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    centerLine: {
        position: 'absolute',
        left: 24,
        right: 24,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderRadius: 12,
    },
    footer: {
        flexDirection: 'column',
        alignItems: 'stretch',
        gap: 4,
    },
    saveButton: {
        alignSelf: 'stretch',
    },
    cancelButton: {
        alignSelf: 'center',
    },
});
