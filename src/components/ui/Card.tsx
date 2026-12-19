import React, { useEffect, useMemo, useRef } from 'react';
import {
    View,
    ViewStyle,
    StyleProp,
    Pressable,
    PressableProps,
} from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../constants/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface CardProps extends Omit<PressableProps, 'style'> {
    children: React.ReactNode;
    selected?: boolean;
    style?: StyleProp<ViewStyle>;
    shadow?: 'soft' | 'medium' | 'strong';
}

export const Card: React.FC<CardProps> = ({
    children,
    selected = false,
    onPress,
    style,
    shadow = 'soft',
    ...props
}) => {
    const theme = useTheme();
    const scale = useSharedValue(1);
    const prevSelected = useRef(selected);
    useEffect(() => {
        if (selected && !prevSelected.current) {
            scale.value = 0.97;
            scale.value = withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) });
        }
        prevSelected.current = selected;
    }, [selected, scale]);

    const styles = useMemo(() => ({
        card: {
            backgroundColor: theme.colors.backgrounds.cardSolid,
            borderRadius: theme.radius.sm,
            padding: theme.spacing.lg,
            borderWidth: 1,
            borderColor: theme.colors.ui.border,
            overflow: 'hidden' as const,
            ...theme.shadows[shadow],
        },
        selected: {
            borderColor: theme.colors.primary.cat,
            borderWidth: 1,
        },
    }), [theme, shadow]);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    const handlePressIn = () => {
        scale.value = withSpring(0.99);
    };

    const handlePressOut = () => {
        scale.value = withSpring(1);
    };

    const { ...pressableProps } = props;

    return (
        <AnimatedPressable
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            onPress={onPress}
            disabled={!onPress}
            style={[animatedStyle]}
            {...pressableProps}
        >
            <View
                style={[
                    styles.card,
                    selected && styles.selected,
                    style,
                ]}
            >
                {children}
            </View>
        </AnimatedPressable>
    );
};
