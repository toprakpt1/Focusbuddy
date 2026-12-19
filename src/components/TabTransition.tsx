import React, { useEffect, useState, type ReactNode } from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withTiming,
} from 'react-native-reanimated';
import { useIsFocused } from '@react-navigation/native';

export type TabName = 'home' | 'profile' | 'shop';
export type StaggerVariant = 'rise' | 'fade';
export type TabEffect = 'plain' | 'tray';

// Hapın yayı (tab bar kullanıyor).
export const ENTER_SPRING = { damping: 22, stiffness: 280 };

const ENTER_MS = 180;
const TRAY_PX = 56;
const TRAY_MS = 300;
const HERO_MS = 300;
const HERO_SCALE = 0.95;

// Aktif taba tekrar basışta replay sinyali (hafif, modül-içi pub/sub)
type ReplayListener = () => void;
const replayListeners = new Map<TabName, Set<ReplayListener>>();

export function emitTabReplay(name: TabName) {
    replayListeners.get(name)?.forEach((cb) => {
        try {
            cb();
        } catch {
            // ignore
        }
    });
}

function useTabReplay(name: TabName): number {
    const [token, setToken] = useState(0);
    useEffect(() => {
        const cb = () => setToken((t) => t + 1);
        let set = replayListeners.get(name);
        if (!set) {
            set = new Set();
            replayListeners.set(name, set);
        }
        set.add(cb);
        return () => {
            set?.delete(cb);
        };
    }, [name]);
    return token;
}

// shop=tray (tepsi), home=plain (varsayılan); profile=plain + Hero kurgusu
export function TabTransition({
    name,
    effect = 'plain',
    children,
    style,
}: {
    name: TabName;
    effect?: TabEffect;
    children: ReactNode;
    style?: StyleProp<ViewStyle>;
}) {
    const isFocused = useIsFocused();
    const replay = useTabReplay(name);
    const opacity = useSharedValue(0);
    const translateY = useSharedValue(0);

    useEffect(() => {
        if (isFocused) {
            opacity.value = 0;
            translateY.value = effect === 'tray' ? TRAY_PX : 0;
            opacity.value = withTiming(1, { duration: ENTER_MS, easing: Easing.out(Easing.cubic) });
            if (effect === 'tray') {
                translateY.value = withTiming(0, { duration: TRAY_MS, easing: Easing.out(Easing.cubic) });
            }
        } else {
            // Blur'da anında sıfırla ki bir sonraki focus'ta giriş animasyonu baştan oynasın
            opacity.value = 0;
            translateY.value = 0;
        }
    }, [isFocused, replay, effect, opacity, translateY]);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }],
    }));

    return <Animated.View style={[{ flex: 1 }, style, animatedStyle]}>{children}</Animated.View>;
}

const STAGGER_MS = 30;
const ITEM_MS = 160;
const RISE_PX = 8;

// Tab içeriğindeki kartları kademeli belirten sarmalayıcı.
// Doğrudan çocuklarının her birini otomatik sarar; ekran başına tek edit yeterli.
// Koşullu bloklar ({cond && <View/>}) filtrelenir, boşluk kayması olmaz.
// variant: home=rise, shop/profile=fade; profile'da startDelay ile hero'yu takip eder
export function Stagger({
    name,
    variant = 'rise',
    children,
    gap = 0,
    itemDelay = STAGGER_MS,
    startDelay = 0,
    style,
}: {
    name: TabName;
    variant?: StaggerVariant;
    children: ReactNode;
    gap?: number;
    itemDelay?: number;
    startDelay?: number;
    style?: StyleProp<ViewStyle>;
}) {
    const isFocused = useIsFocused();
    const replay = useTabReplay(name);
    const items = React.Children.toArray(children).filter(
        (c) => c !== null && c !== undefined && typeof c !== 'boolean'
    );
    return (
        <Animated.View style={[{ flex: 1, gap }, style]}>
            {items.map((child, i) => {
                const key = React.isValidElement(child) && child.key != null ? child.key : i;
                return (
                    <StaggerChild
                        key={key}
                        index={i}
                        focused={isFocused}
                        replay={replay}
                        delay={itemDelay}
                        base={startDelay}
                        variant={variant}
                    >
                        {child}
                    </StaggerChild>
                );
            })}
        </Animated.View>
    );
}

function StaggerChild({
    index,
    focused,
    replay,
    delay,
    base,
    variant,
    children,
}: {
    index: number;
    focused: boolean;
    replay: number;
    delay: number;
    base: number;
    variant: StaggerVariant;
    children: ReactNode;
}) {
    const opacity = useSharedValue(0);
    const translateY = useSharedValue(0);

    useEffect(() => {
        if (focused) {
            opacity.value = 0;
            translateY.value = variant === 'rise' ? RISE_PX : 0;
            const d = base + index * delay;
            const ease = { duration: ITEM_MS, easing: Easing.out(Easing.cubic) };
            opacity.value = withDelay(d, withTiming(1, ease));
            translateY.value = withDelay(d, withTiming(0, ease));
        } else {
            opacity.value = 0;
            translateY.value = 0;
        }
    }, [focused, replay, index, delay, base, variant, opacity, translateY]);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }],
    }));

    return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}

// İki perdeli girişin ilk perdesi: başlık/hero önce oturur,
// kartlar Stagger startDelay ile onu takip eder. Profile'da kullanılır.
export function Hero({ name, children, style }: { name: TabName; children: ReactNode; style?: StyleProp<ViewStyle> }) {
    const isFocused = useIsFocused();
    const replay = useTabReplay(name);
    const opacity = useSharedValue(0);
    const scale = useSharedValue(HERO_SCALE);

    useEffect(() => {
        if (isFocused) {
            opacity.value = 0;
            scale.value = HERO_SCALE;
            opacity.value = withTiming(1, { duration: HERO_MS, easing: Easing.out(Easing.cubic) });
            scale.value = withTiming(1, { duration: HERO_MS, easing: Easing.out(Easing.cubic) });
        } else {
            opacity.value = 0;
            scale.value = HERO_SCALE;
        }
    }, [isFocused, replay, opacity, scale]);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ scale: scale.value }],
    }));

    return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}

// İlk mount'ta bir kez oynayan giriş (modal ekranlar için).
// focus ekranı her push'ta yeniden mount olur, o yüzden focus/replay dinlemez.
export function MountReveal({
    children,
    style,
    delay = 0,
    rise = 0,
    scaleFrom = 1,
    duration = 300,
    gap = 0,
}: {
    children: ReactNode;
    style?: StyleProp<ViewStyle>;
    delay?: number;
    rise?: number;
    scaleFrom?: number;
    duration?: number;
    gap?: number;
}) {
    const opacity = useSharedValue(0);
    const translateY = useSharedValue(rise);
    const scale = useSharedValue(scaleFrom);

    useEffect(() => {
        const ease = { duration, easing: Easing.out(Easing.cubic) };
        opacity.value = withDelay(delay, withTiming(1, ease));
        translateY.value = withDelay(delay, withTiming(0, ease));
        scale.value = withDelay(delay, withTiming(1, ease));
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ translateY: translateY.value }, { scale: scale.value }],
    }));

    return <Animated.View style={[{ gap }, style, animatedStyle]}>{children}</Animated.View>;
}
