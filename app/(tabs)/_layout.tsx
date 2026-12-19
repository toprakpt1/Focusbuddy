import React, { useEffect } from 'react';
import { Tabs } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Home, User, ShoppingBag } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { hapticMedium } from '../../src/utils/haptics';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useTheme } from '../../src/constants/theme';
import { ENTER_SPRING, emitTabReplay, type TabName } from '../../src/components/TabTransition';

const ICONS: Record<string, React.ElementType> = {
    home: Home,
    profile: User,
    shop: ShoppingBag,
};

function AnimatedTabIcon({ focused, color, Icon }: { focused: boolean; color: string; Icon: React.ElementType }) {
    const scale = useSharedValue(1);
    useEffect(() => {
        scale.value = withSpring(focused ? 1.15 : 1, { damping: 12, stiffness: 220 });
    }, [focused, scale]);
    const style = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));
    return (
        <Animated.View style={style}>
            <Icon color={color} size={24} strokeWidth={2} />
        </Animated.View>
    );
}

function DockedTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
    const theme = useTheme();
    const insets = useSafeAreaInsets();
    const bottomPad = Math.max(insets.bottom, 0);
    const barWidth = useSharedValue(0);
    const progress = useSharedValue(state.index);

    useEffect(() => {
        progress.value = withSpring(state.index, ENTER_SPRING);
    }, [state.index, progress]);

    const pillStyle = useAnimatedStyle(() => {
        const tabW = barWidth.value / state.routes.length;
        if (!tabW) return { opacity: 0 };
        return {
            opacity: 1,
            transform: [{ translateX: progress.value * tabW + 12 }],
        };
    });

    const styles = StyleSheet.create({
        bar: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 6,
            paddingBottom: bottomPad,
            height: 64 + bottomPad,
            backgroundColor: theme.colors.backgrounds.cardSolid,
            borderTopWidth: 1,
            borderTopColor: theme.colors.ui.border,
        },
        pill: {
            position: 'absolute',
            top: 8,
            bottom: 8 + bottomPad,
            left: 0,
            borderRadius: 15,
            backgroundColor: theme.colors.primary.cat + '22',
        },
        button: {
            flex: 1,
            height: '100%',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 3,
        },
        label: {
            fontSize: 10,
            fontWeight: '600',
        },
    });

    return (
        <View
            style={styles.bar}
            onLayout={(e) => {
                barWidth.value = e.nativeEvent.layout.width - 12;
            }}
        >
            <Animated.View style={[styles.pill, pillStyle]} />
            {state.routes.map((route, index) => {
                const { options } = descriptors[route.key];
                const focused = state.index === index;
                const Icon = ICONS[route.name] ?? Home;
                const label =
                    typeof options.tabBarLabel === 'string'
                        ? options.tabBarLabel
                        : typeof options.title === 'string'
                          ? options.title
                          : route.name;
                const color = focused ? theme.colors.primary.cat : theme.colors.text.muted;

                const onPress = () => {
                    if (state.index !== index) hapticMedium();
                    if (state.index === index) {
                        // Aktif taba tekrar basış: giriş animasyonunu baştan oynat
                        emitTabReplay(route.name as TabName);
                        return;
                    }
                    const event = navigation.emit({
                        type: 'tabPress',
                        target: route.key,
                        canPreventDefault: true,
                    });
                    if (!event.defaultPrevented) {
                        navigation.navigate(route.name, route.params);
                    }
                };

                const onLongPress = () => {
                    navigation.emit({ type: 'tabLongPress', target: route.key });
                };

                return (
                    <Pressable
                        key={route.key}
                        onPress={onPress}
                        onLongPress={onLongPress}
                        accessibilityRole="button"
                        accessibilityState={focused ? { selected: true } : {}}
                        accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
                        style={({ pressed }) => [styles.button, { opacity: pressed ? 0.7 : 1 }]}
                    >
                        <AnimatedTabIcon focused={focused} color={color} Icon={Icon} />
                        <Text style={[styles.label, { color }]}>{label}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

export default function TabLayout() {
    const { t } = useTranslation();

    return (
        <Tabs
            tabBar={(props) => <DockedTabBar {...props} />}
            screenOptions={{
                headerShown: false,
                // Kodu bozmadan hız: tüm tablar baştan mount, blur'da freeze yok, animasyon kapalı
                lazy: false,
                freezeOnBlur: false,
                // @ts-expect-error - expo-router TabSlot lazy/freezeOnBlur'ı descriptor.options'ta destekler
                unmountOnBlur: false,
            }}
        >
            <Tabs.Screen
                name="home"
                options={{
                    title: t('common.home'),
                    lazy: false,
                    freezeOnBlur: false,
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: t('common.profile'),
                    lazy: false,
                    freezeOnBlur: false,
                }}
            />
            <Tabs.Screen
                name="shop"
                options={{
                    title: t('common.shop'),
                    lazy: false,
                    freezeOnBlur: false,
                }}
            />
        </Tabs>
    );
}
