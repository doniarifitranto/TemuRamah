import React from 'react';
import { Pressable } from 'react-native';
import Animated, {
  FadeInDown,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Reveal({ children, delay = 0, style }) {
  return (
    <Animated.View
      entering={FadeInDown.duration(380).delay(delay).reduceMotion(ReduceMotion.System)}
      style={style}
    >
      {children}
    </Animated.View>
  );
}

export function Touch({ children, style, onPressIn, onPressOut, ...props }) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <AnimatedPressable
      {...props}
      style={[style, animatedStyle]}
      onPressIn={(event) => {
        scale.value = withSpring(0.975, { duration: 180, dampingRatio: 0.9, reduceMotion: ReduceMotion.System });
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        scale.value = withSpring(1, { duration: 240, dampingRatio: 0.8, reduceMotion: ReduceMotion.System });
        onPressOut?.(event);
      }}
    >
      {children}
    </AnimatedPressable>
  );
}
