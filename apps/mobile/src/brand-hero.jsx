import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Defs, G, Path, Pattern, Rect } from 'react-native-svg';
import { colors } from './ui';

const brandMark = 'M19.414 14.414C21 12.828 22 11.5 22 9.5a5.5 5.5 0 0 0-9.591-3.676.6.6 0 0 1-.818.001A5.5 5.5 0 0 0 2 9.5c0 2.3 1.5 4 3 5.5l5.535 5.362a2 2 0 0 0 2.879.052 2.12 2.12 0 0 0-.004-3 2.124 2.124 0 1 0 3-3 2.124 2.124 0 0 0 3.004 0 2 2 0 0 0 0-2.828l-1.881-1.882a2.41 2.41 0 0 0-3.409 0l-1.71 1.71a2 2 0 0 1-2.828 0 2 2 0 0 1 0-2.828l2.823-2.762';

export function BrandLockup({ compact = false }) {
  const markSize = compact ? 40 : 48;
  return <View style={{ alignItems: 'center', flexDirection: 'row', gap: 8 }} accessible accessibilityLabel="TemuRamah">
    <Svg width={markSize} height={markSize} viewBox="0 0 48 48" accessible={false}>
      <Circle cx="24" cy="24" r="24" fill={colors.accent} />
      <G transform="translate(10 10) scale(1.17)" fill="none" stroke={colors.ink} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <Path d={brandMark} />
      </G>
    </Svg>
    <Text style={{ color: colors.surface, fontSize: compact ? 21 : 26, fontWeight: '700', letterSpacing: -0.8 }}>temuramah<Text style={{ color: colors.accent }}>.</Text></Text>
  </View>;
}

export function BrandHero({ height, onBack }) {
  return <View style={{ height, backgroundColor: colors.brandDeep, overflow: 'hidden' }}>
    <Svg width="100%" height={height} viewBox="0 0 390 340" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute' }} accessible={false}>
      <Defs>
        <Pattern id="ticket-dot-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <Circle cx="2" cy="2" r="1.2" fill={colors.accent} opacity="0.32" />
        </Pattern>
      </Defs>
      <Rect width="390" height="340" fill="url(#ticket-dot-grid)" opacity="0.38" />
      <Circle cx="195" cy="142" r="184" fill="none" stroke={colors.accent} strokeWidth="1" strokeOpacity="0.18" />
      <Circle cx="195" cy="142" r="153" fill="none" stroke={colors.accent} strokeWidth="1" strokeOpacity="0.22" strokeDasharray="2 7" />
      <Circle cx="195" cy="142" r="115" fill={colors.accent} fillOpacity="0.035" stroke={colors.accent} strokeWidth="1" strokeOpacity="0.22" />
      <Circle cx="195" cy="142" r="82" fill={colors.accent} fillOpacity="0.06" stroke={colors.accent} strokeWidth="1" strokeOpacity="0.18" />
      <Circle cx="195" cy="142" r="54" fill={colors.accent} fillOpacity="0.12" />
      <Circle cx="195" cy="142" r="43" fill={colors.accent} />
      <G transform="translate(171 118) scale(2)" fill="none" stroke={colors.ink} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <Path d={brandMark} />
      </G>
      <Circle cx="41" cy="53" r="4" fill={colors.accent} />
      <Circle cx="355" cy="233" r="3" fill={colors.accent} fillOpacity="0.8" />
      <Path d="M28 53H17M355 222V211" stroke={colors.accent} strokeWidth="1" strokeOpacity="0.5" />
    </Svg>
    {onBack && <Pressable
      accessibilityRole="button"
      accessibilityLabel="Kembali"
      onPress={onBack}
      style={{ position: 'absolute', top: 12, left: 18, width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}
    >
      <Ionicons name="arrow-back" size={22} color={colors.surface} />
    </Pressable>}
    <View style={{ position: 'absolute', bottom: 36, alignSelf: 'center' }}>
      <BrandLockup compact />
    </View>
  </View>;
}
