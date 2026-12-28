import React from 'react';
import { View, useColorScheme } from 'react-native';

export default function SkeletonBox({ style }) {
  const dark = useColorScheme() === 'dark';
  return <View accessible={false} style={[{ backgroundColor: dark ? '#3b4850' : '#d8dfe4', borderRadius: 12 }, style]} />;
}
