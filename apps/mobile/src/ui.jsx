import React from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  useColorScheme,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import SkeletonBox from './SkeletonBox';
export const colors = {
  ink: '#20262b',
  muted: '#59636b',
  ground: '#faf8f2',
  surface: '#ffffff',
  line: '#d9e0e3',
  accent: '#0072b2',
  accentSurface: '#eaf4fa',
  brandDeep: '#12384c',
  eyebrow: '#00659d',
  onDarkMuted: '#c9dbe5',
  onDarkLine: '#8baab9',
  onAccent: '#ffffff',
  error: '#943d33',
  errorSurface: '#fff1ed',
  soft: '#eaf4fa',
};
export function useTheme() {
  return useColorScheme() === 'dark'
    ? {
        ...colors,
        ink: '#f4f7f8',
        muted: '#b9c9d1',
        ground: '#121e26',
        eyebrow: '#81c9f1',
        surface: '#1c2b34',
        line: '#40525d',
        accent: '#81c9f1',
        accentSurface: '#203b4b',
        onAccent: '#0b2638',
        error: '#ffb4a8',
        errorSurface: '#4b2c2a',
        soft: '#203b4b',
      }
    : colors;
}
export function Button({
  children,
  onPress,
  secondary = false,
  dark = false,
  disabled,
  icon,
  style,
  accessibilityLabel,
}) {
  const c = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={
        accessibilityLabel ||
        (typeof children === 'string' ? children : undefined)
      }
      accessibilityState={{ disabled: !!disabled }}
      style={[
        s.button,
        {
          backgroundColor: dark ? c.ink : secondary ? c.surface : c.accent,
          borderColor: dark ? c.ink : secondary ? c.line : c.accent,
          opacity: disabled ? 0.45 : 1,
        },
        style,
      ]}
    >
      {icon && (
        <Ionicons
          name={icon}
          size={19}
          color={dark ? c.surface : secondary ? c.ink : c.onAccent}
          accessible={false}
        />
      )}
      <Text
        style={[s.buttonText, { color: dark ? c.surface : secondary ? c.ink : c.onAccent }]}
      >
        {children}
      </Text>
    </Pressable>
  );
}
export function Body({ children, style, ...props }) {
  const c = useTheme();
  return (
    <Text {...props} style={[s.body, { color: c.ink }, style]}>
      {children}
    </Text>
  );
}
export function Muted({ children, style, ...props }) {
  const c = useTheme();
  return <Text {...props} style={[s.muted, { color: c.muted }, style]}>{children}</Text>;
}
export function Heading({ children, small = false }) {
  const c = useTheme();
  return (
    <Text
      accessibilityRole="header"
      style={[small ? s.h2 : s.h1, { color: c.ink }]}
    >
      {children}
    </Text>
  );
}
export function Screen({ children, scroll = true, top = false, tab = false }) {
  const c = useTheme();
  return (
    <SafeAreaView
      edges={top ? ['top', 'bottom', 'left', 'right'] : ['bottom', 'left', 'right']}
      style={{ flex: 1, backgroundColor: c.ground }}
    >
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[s.screen, tab && { paddingBottom: 150 }]}
        >
          {children}
        </ScrollView>
      ) : (
        children
      )}
    </SafeAreaView>
  );
}
export function Panel({ children, style }) {
  const c = useTheme();
  return (
    <View
      style={[
        s.panel,
        { backgroundColor: c.surface, borderColor: c.line },
        style,
      ]}
    >
      {children}
    </View>
  );
}
export function Notice({ children, error = false }) {
  const c = useTheme();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[s.notice, { backgroundColor: error ? c.errorSurface : c.soft, borderColor: error ? c.error : c.line }]}
    >
      <Ionicons
        name={error ? 'alert-circle-outline' : 'information-circle-outline'}
        size={20}
        color={error ? c.error : c.ink}
      />
      <Body style={{ flex: 1, fontSize: 14 }}>{children}</Body>
    </View>
  );
}
export function Input({ label, style, icon, ...props }) {
  const c = useTheme();
  return (
    <View style={{ gap: 8, marginVertical: 8 }}>
      {label && (
        <Body style={{ fontSize: 13, fontWeight: '600' }}>{label}</Body>
      )}
      <View style={{ position: 'relative', justifyContent: 'center' }}>
      {icon && <Ionicons name={icon} size={20} color={c.muted} style={{ position: 'absolute', left: 14, zIndex: 1 }} accessible={false} />}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.muted}
        {...props}
        style={[
          s.input,
          { color: c.ink, backgroundColor: c.surface, borderColor: c.line, paddingLeft: icon ? 44 : 13 },
          style,
        ]}
      />
      </View>
    </View>
  );
}
export function Chip({ label, selected, onPress, icon }) {
  const c = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      style={[
        s.chip,
        {
          backgroundColor: selected ? c.accentSurface : c.surface,
          borderColor: selected ? c.accent : c.line,
        },
      ]}
    >
      {icon && (
        <Ionicons name={icon} size={17} color={selected ? c.accent : c.ink} />
      )}
      <Text
        style={{
          fontSize: 14,
          fontWeight: selected ? '600' : '400',
          color: selected ? c.accent : c.ink,
        }}
      >
        {label}
      </Text>
      {selected && <Ionicons name="checkmark" size={16} color={c.accent} />}
    </Pressable>
  );
}
export function Check({ label, checked, onPress }) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked }}
      onPress={onPress}
      style={s.check}
    >
      <Ionicons
        name={checked ? 'checkbox' : 'square-outline'}
        size={24}
        color={c.ink}
      />
      <Body style={{ flex: 1, fontSize: 14 }}>{label}</Body>
    </Pressable>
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
  return (
    <View style={s.empty}>
      <Ionicons name="calendar-outline" size={36} color={c.accent} />
      <Heading small>{title}</Heading>
      <Muted>{children}</Muted>
    </View>
  );
}
export const s = StyleSheet.create({
  screen: {
    padding: 20,
    gap: 18,
    paddingBottom: 32,
    width: '100%',
    maxWidth: 840,
    alignSelf: 'center',
  },
  h1: { fontSize: 30, lineHeight: 37, fontWeight: '700', letterSpacing: -0.7 },
  h2: { fontSize: 21, lineHeight: 28, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 23 },
  muted: { fontSize: 14, lineHeight: 21 },
  button: {
    minHeight: 50,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontWeight: '600', fontSize: 14, textAlign: 'center' },
  panel: { borderWidth: 1, borderRadius: 16, padding: 20, gap: 14 },
  notice: {
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  input: {
    minHeight: 50,
    padding: 13,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 15,
  },
  chip: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 24,
    flexDirection: 'row',
    gap: 7,
    alignItems: 'center',
  },
  check: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  between: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  empty: { alignItems: 'center', paddingVertical: 40, gap: 16 },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    marginVertical: 8,
  },
});
