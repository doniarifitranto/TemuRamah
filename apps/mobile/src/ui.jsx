import React from 'react';
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  useColorScheme,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createButton } from '@gluestack-ui/core/button/creator';
import { Ionicons } from '@expo/vector-icons';
export const colors = {
  ink: '#232a31',
  muted: '#5d6873',
  ground: '#f6f7f8',
  surface: '#ffffff',
  line: '#d8dfe4',
  accent: '#f4cf69',
  onAccent: '#232a31',
  error: '#943d33',
  soft: '#f8e9bb',
};
export function useTheme() {
  return useColorScheme() === 'dark'
    ? {
        ...colors,
        ink: '#f4f6f7',
        muted: '#bec8d0',
        ground: '#151b20',
        surface: '#232b32',
        line: '#4a5661',
        error: '#ffb4a8',
        soft: '#4b4024',
      }
    : colors;
}
const PrimitiveButton = createButton({
  Root: Pressable,
  Text,
  Group: View,
  Spinner: ActivityIndicator,
  Icon: View,
});
export function Button({
  children,
  onPress,
  secondary = false,
  disabled,
  icon,
  style,
  accessibilityLabel,
}) {
  const c = useTheme();
  return (
    <PrimitiveButton
      onPress={onPress}
      isDisabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={
        accessibilityLabel ||
        (typeof children === 'string' ? children : undefined)
      }
      accessibilityState={{ disabled: !!disabled }}
      style={[
        s.button,
        {
          backgroundColor: secondary ? c.surface : c.accent,
          borderColor: secondary ? c.line : c.accent,
          opacity: disabled ? 0.45 : 1,
        },
        style,
      ]}
    >
      {icon && (
        <Ionicons
          name={icon}
          size={19}
          color={secondary ? c.ink : c.onAccent}
          accessible={false}
        />
      )}
      <PrimitiveButton.Text
        style={[s.buttonText, { color: secondary ? c.ink : c.onAccent }]}
      >
        {children}
      </PrimitiveButton.Text>
    </PrimitiveButton>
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
export function Muted({ children, style }) {
  const c = useTheme();
  return <Text style={[s.muted, { color: c.muted }, style]}>{children}</Text>;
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
export function Screen({ children, scroll = true }) {
  const c = useTheme();
  return (
    <SafeAreaView
      edges={['bottom', 'left', 'right']}
      style={{ flex: 1, backgroundColor: c.ground }}
    >
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={s.screen}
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
      style={[s.notice, { backgroundColor: c.soft, borderColor: c.line }]}
    >
      <Ionicons
        name={error ? 'alert-circle-outline' : 'information-circle-outline'}
        size={20}
        color={c.ink}
      />
      <Body style={{ flex: 1, fontSize: 13 }}>{children}</Body>
    </View>
  );
}
export function Input({ label, style, ...props }) {
  const c = useTheme();
  return (
    <View style={{ gap: 8, marginVertical: 8 }}>
      {label && (
        <Body style={{ fontSize: 13, fontWeight: '600' }}>{label}</Body>
      )}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.muted}
        {...props}
        style={[
          s.input,
          { color: c.ink, backgroundColor: c.surface, borderColor: c.line },
          style,
        ]}
      />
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
          backgroundColor: selected ? c.accent : c.surface,
          borderColor: selected ? c.accent : c.line,
        },
      ]}
    >
      {icon && (
        <Ionicons name={icon} size={17} color={selected ? c.onAccent : c.ink} />
      )}
      <Text
        style={{
          fontSize: 13,
          fontWeight: selected ? '600' : '400',
          color: selected ? c.onAccent : c.ink,
        }}
      >
        {label}
      </Text>
      {selected && <Ionicons name="checkmark" size={16} color={c.onAccent} />}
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
export function Loading() {
  return (
    <Screen>
      <ActivityIndicator size="large" />
      <Muted>Memuat data acara…</Muted>
    </Screen>
  );
}
export function Empty({ title, children }) {
  return (
    <View style={s.empty}>
      <Ionicons name="calendar-outline" size={36} color="#7b8792" />
      <Heading small>{title}</Heading>
      <Muted>{children}</Muted>
    </View>
  );
}
export const s = StyleSheet.create({
  screen: {
    padding: 20,
    gap: 20,
    paddingBottom: 32,
    width: '100%',
    maxWidth: 840,
    alignSelf: 'center',
  },
  h1: { fontSize: 30, lineHeight: 37, fontWeight: '700', letterSpacing: -0.5 },
  h2: { fontSize: 21, lineHeight: 28, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 23 },
  muted: { fontSize: 13, lineHeight: 21 },
  button: {
    minHeight: 50,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontWeight: '600', fontSize: 14, textAlign: 'center' },
  panel: { borderWidth: 1, borderRadius: 12, padding: 20, gap: 14 },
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
    borderBottomColor: '#d8dfe4',
    marginVertical: 8,
  },
});
