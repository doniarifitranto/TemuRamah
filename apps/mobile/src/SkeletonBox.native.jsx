import React from 'react';
import { Skeleton } from 'heroui-native/skeleton';
import { useReducedMotion } from 'react-native-reanimated';

export default function SkeletonBox({ style }) {
  const reduceMotion = useReducedMotion();
  return (
    <Skeleton
      accessible={false}
      variant={reduceMotion ? 'none' : 'shimmer'}
      animation={reduceMotion ? 'disable-all' : undefined}
      className="rounded-xl"
      style={style}
    />
  );
}
