import React from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Alert } from 'heroui-native/alert';
import { Button as HeroButton } from 'heroui-native/button';
import { Card } from 'heroui-native/card';
import { Checkbox } from 'heroui-native/checkbox';
import { Chip as HeroChip } from 'heroui-native/chip';
import { Input as HeroInput } from 'heroui-native/input';
import { Typography } from 'heroui-native/text';
import { colors, s, useTheme } from './ui.jsx';
import SkeletonBox from './SkeletonBox';

export { colors, s, useTheme };

export function Button({ children, onPress, secondary = false, dark = false, disabled, icon, style, accessibilityLabel }) {
  const c = useTheme();
  return (
    <HeroButton
      variant={secondary ? 'outline' : 'primary'}
      size="lg"
      onPress={onPress}
      isDisabled={disabled}
      accessibilityLabel={accessibilityLabel || (typeof children === 'string' ? children : undefined)}
      className="min-h-12 rounded-2xl"
      style={[dark && { backgroundColor: c.ink }, style]}
    >
      {icon && <Ionicons name={icon} size={19} color={dark ? c.surface : secondary ? c.ink : c.onAccent} accessible={false} />}
      <HeroButton.Label style={dark && { color: c.surface }}>{children}</HeroButton.Label>
    </HeroButton>
  );
}

export function Body({ children, style, ...props }) {
  return <Typography.Paragraph type="body" style={style} {...props}>{children}</Typography.Paragraph>;
}

export function Muted({ children, style, ...props }) {
  return <Typography.Paragraph type="body-sm" color="muted" style={style} {...props}>{children}</Typography.Paragraph>;
}

export function Heading({ children, small = false }) {
  return <Typography.Heading type={small ? 'h3' : 'h1'} accessibilityRole="header">{children}</Typography.Heading>;
}

export function Screen({ children, scroll = true, top = false, tab = false, refreshing = false, onRefresh }) {
  const c = useTheme();
  return (
    <SafeAreaView edges={tab ? (top ? ['top', 'left', 'right'] : ['left', 'right']) : (top ? ['top', 'bottom', 'left', 'right'] : ['bottom', 'left', 'right'])} style={{ flex: 1, backgroundColor: c.ground }}>
      {scroll ? <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={[s.screen, tab && { paddingBottom: 150 }]} refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[c.ink]} tintColor={c.ink} /> : undefined}>{children}</ScrollView> : children}
    </SafeAreaView>
  );
}

export function Panel({ children, style }) {
  return <Card className="rounded-2xl" style={[{ gap: 14 }, style]}>{children}</Card>;
}

export function Notice({ children, error = false }) {
  return (
    <Alert status={error ? 'danger' : 'accent'} accessibilityLiveRegion="polite" className="rounded-2xl">
      <Alert.Indicator />
      <Alert.Content><Alert.Description>{children}</Alert.Description></Alert.Content>
    </Alert>
  );
}

export function Input({ label, style, icon, ...props }) {
  const c = useTheme();
  return (
    <View style={{ gap: 8, marginVertical: 8 }}>
      {label && <Typography.Paragraph type="body-sm" weight="semibold">{label}</Typography.Paragraph>}
      <View style={{ justifyContent: 'center' }}>
        {icon && <Ionicons name={icon} size={20} color={c.muted} style={{ position: 'absolute', left: 14, zIndex: 1 }} accessible={false} />}
        <HeroInput accessibilityLabel={label} className="min-h-12 rounded-2xl" {...props} style={[{ paddingLeft: icon ? 44 : 14 }, style]} />
      </View>
    </View>
  );
}

export function Chip({ label, selected, onPress, icon }) {
  const c = useTheme();
  return (
    <HeroChip
      variant={selected ? 'soft' : 'secondary'}
      color={selected ? 'accent' : 'default'}
      size="lg"
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      className="min-h-11"
    >
      {icon && <Ionicons name={icon} size={17} color={selected ? c.accent : c.ink} accessible={false} />}
      <HeroChip.Label style={selected && { color: c.accent }}>{label}</HeroChip.Label>
      {selected && <Ionicons name="checkmark" size={16} color={c.accent} accessible={false} />}
    </HeroChip>
  );
}

export function Check({ label, checked, onPress }) {
  return (
    <View style={[s.row, { minHeight: 52 }]}>
      <Checkbox isSelected={checked} onSelectedChange={onPress} accessibilityLabel={label} />
      <Pressable onPress={onPress} accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked }} style={{ flex: 1, minHeight: 48, justifyContent: 'center' }}>
        <Body>{label}</Body>
      </Pressable>
    </View>
  );
}

export function Loading({ top = false }) {
  const c = useTheme();
  return (
    <Screen top={top}>
      <Muted accessibilityLiveRegion="polite">Memuat konten…</Muted>
      <SkeletonBox style={{ width: '62%', height: 30, borderRadius: 8 }} />
      <SkeletonBox style={{ width: '100%', height: 50, borderRadius: 14 }} />
      <View style={{ backgroundColor: c.surface, borderRadius: 16, overflow: 'hidden' }}>
        <SkeletonBox style={{ width: '100%', height: 158, borderRadius: 0 }} />
        <View style={{ padding: 18, gap: 12 }}>
          <SkeletonBox style={{ width: '72%', height: 22, borderRadius: 7 }} />
          <SkeletonBox style={{ width: '50%', height: 16, borderRadius: 6 }} />
        </View>
      </View>
    </Screen>
  );
}

export function Empty({ title, children }) {
  const c = useTheme();
  return <View style={s.empty}><Ionicons name="calendar-outline" size={36} color={c.muted} /><Heading small>{title}</Heading><Muted>{children}</Muted></View>;
}
