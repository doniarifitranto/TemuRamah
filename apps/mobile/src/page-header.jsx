import React from 'react';
import { Text, View } from 'react-native';
import { colors, useTheme } from './ui';

export function PageHeader({ title, subtitle, dark = false, center = false, style }) {
  const c = useTheme();
  const textAlign = center ? 'center' : 'left';
  const eyebrowColor = dark ? colors.onDarkMuted : c.eyebrow;
  return <View style={[{ gap: 5, alignItems: center ? 'center' : 'flex-start' }, style]}>
    <Text style={{ color: eyebrowColor, fontSize: 11, lineHeight: 15, fontWeight: '700', letterSpacing: 1.8, textAlign }}>TEMURAMAH</Text>
    <Text accessibilityRole="header" style={{ color: dark ? colors.surface : c.ink, fontSize: 30, lineHeight: 37, fontWeight: '700', letterSpacing: -0.6, textAlign }}>{title}</Text>
    {!!subtitle && <Text style={{ color: dark ? colors.onDarkMuted : c.muted, fontSize: 14, lineHeight: 21, textAlign }}>{subtitle}</Text>}
  </View>;
}
