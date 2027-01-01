import React from 'react';
import { View, useColorScheme } from 'react-native';

export default function SkeletonBox({ style }) {
  const dark = useColorScheme() === 'dark';
  return <View accessible={false} style={[{ backgroundColor: dark ? '#40525d' : '#d9e0e3', borderRadius: 12 }, style]} />;
}
