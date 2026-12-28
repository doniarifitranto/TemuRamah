import React, { useState } from 'react';
import { Platform, Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { colors } from './ui';
import { PageHeader } from './page-header';
import { configured, supabase } from './supabase';
import { useAuthFeedback } from './auth-feedback';
import { emailError, passwordErrors } from './auth-validation';

WebBrowser.maybeCompleteAuthSession();

const dimText = '#b5bec6';
const fieldColor = '#252e37';
const fieldBorder = '#35414a';

function FormField({ label, value, onChangeText, onBlur, error, password, visible, onToggleVisible, ...props }) {
  return <View style={{ gap: 8 }}>
    <Text style={{ color: colors.surface, fontSize: 13, fontWeight: '600' }}>{label}</Text>
    <View style={{ justifyContent: 'center' }}>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        onBlur={onBlur}
        placeholderTextColor="#8f9aa4"
        secureTextEntry={password && !visible}
        style={{ minHeight: 54, paddingHorizontal: 18, paddingRight: password ? 58 : 18, borderRadius: 18, backgroundColor: fieldColor, borderColor: error ? colors.error : fieldBorder, borderWidth: 1, color: colors.surface, fontSize: 15 }}
        {...props}
      />
      {password && <Pressable
        accessibilityRole="togglebutton"
        accessibilityState={{ checked: !!visible }}
        accessibilityLabel={visible ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
        onPress={onToggleVisible}
        style={{ position: 'absolute', right: 5, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
      >
        <Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={21} color={dimText} />
      </Pressable>}
    </View>
    {!!error && <Text accessibilityLiveRegion="polite" style={{ color: '#ffb4a8', fontSize: 12, lineHeight: 18 }}>{error}</Text>}
  </View>;
}

function AuthButton({ label, onPress, disabled, secondary = false, icon }) {
  return <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    accessibilityState={{ disabled: !!disabled }}
    disabled={disabled}
    onPress={onPress}
    style={{ minHeight: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, backgroundColor: secondary ? '#252e37' : colors.accent, opacity: disabled ? 0.55 : 1 }}
  >
    {icon && <Ionicons name={icon} size={19} color={secondary ? colors.surface : colors.ink} />}
    <Text style={{ color: secondary ? colors.surface : colors.ink, fontSize: 15, fontWeight: '700' }}>{label}</Text>
  </Pressable>;
}

export function LoginPanel() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [register, setRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const showFeedback = useAuthFeedback();
  const invalidEmail = emailError(email);
  const invalidPassword = passwordErrors(password, register);

  function report(variant, label, description, keepVisible = false) {
    showFeedback(variant, label, description);
    setMessage(keepVisible ? { text: description || label, error: variant === 'danger' } : null);
  }

  function switchMode() {
    setRegister(!register);
    setTouched({ email: false, password: false });
    setMessage(null);
  }

  async function emailAuth() {
    if (busy) return;
    setTouched({ email: true, password: true });
    setMessage(null);
    if (invalidEmail || invalidPassword.length) return;
    setBusy(true);
    try {
      const redirectTo = Platform.OS === 'web' ? window.location.origin : 'temuramah://auth';
      const { data, error } = register
        ? await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: redirectTo } })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      if (register && !data.session) {
        report('success', 'Pendaftaran berhasil', 'Periksa email untuk mengaktifkan akun, lalu masuk.', true);
      } else {
        report('success', register ? 'Akun berhasil dibuat' : 'Berhasil masuk', 'Selamat datang di TemuRamah.');
      }
    } catch (error) {
      const description = error?.message === 'Invalid login credentials'
        ? 'Email atau kata sandi salah. Periksa kembali lalu coba lagi.'
        : error?.message || 'Terjadi kesalahan. Coba lagi.';
      report('danger', register ? 'Pendaftaran gagal' : 'Gagal masuk', description, true);
    } finally {
      setBusy(false);
    }
  }

  async function googleAuth() {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const redirectTo = Platform.OS === 'web' ? window.location.origin : 'temuramah://auth';
      const { data, error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo, skipBrowserRedirect: true } });
      if (error) throw error;
      if (Platform.OS === 'web') { window.location.assign(data.url); return; }
      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      if (result.type !== 'success') return;
      const params = new URLSearchParams(result.url.split('#')[1] || result.url.split('?')[1] || '');
      if (params.get('error')) throw new Error(params.get('error_description') || params.get('error'));
      const access_token = params.get('access_token'), refresh_token = params.get('refresh_token');
      if (!access_token || !refresh_token) throw new Error('Google tidak mengembalikan sesi.');
      const session = await supabase.auth.setSession({ access_token, refresh_token });
      if (session.error) throw session.error;
      report('success', 'Berhasil masuk', 'Selamat datang di TemuRamah.');
    } catch (error) {
      report('danger', 'Gagal masuk dengan Google', error?.message || 'Terjadi kesalahan. Coba lagi.', true);
    } finally {
      setBusy(false);
    }
  }

  return <View style={{ flex: 1, gap: 18 }}>
    <PageHeader dark center title={register ? 'Buat akun Anda' : 'Masuk ke akun Anda'} subtitle={register ? 'Daftar untuk menyimpan tiket dan mengikuti acara.' : 'Masuk untuk melihat tiket dan melanjutkan pemesanan acara.'} style={{ marginBottom: 8 }} />
    {!configured ? <Text style={{ color: '#ffb4a8' }}>Konfigurasi layanan akun belum tersedia.</Text> : <>
      <FormField
        label="Email"
        placeholder="nama@email.com"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={(value) => { setEmail(value); setMessage(null); }}
        onBlur={() => setTouched((current) => ({ ...current, email: true }))}
        error={touched.email ? invalidEmail : ''}
      />
      <View style={{ gap: 8 }}>
        <FormField
          label="Kata sandi"
          placeholder="Masukkan kata sandi"
          password
          visible={showPassword}
          onToggleVisible={() => setShowPassword((current) => !current)}
          value={password}
          onChangeText={(value) => { setPassword(value); setMessage(null); }}
          onBlur={() => setTouched((current) => ({ ...current, password: true }))}
          error={touched.password ? invalidPassword[0] : ''}
        />
        {register && <Text style={{ color: dimText, fontSize: 12, lineHeight: 18 }}>Minimal 8 karakter, diawali huruf kapital, dan mengandung karakter khusus.</Text>}
        {touched.password && invalidPassword.slice(1).map((error) => <Text key={error} style={{ color: '#ffb4a8', fontSize: 12, lineHeight: 18 }}>{error}</Text>)}
      </View>
      {!!message && <Text accessibilityLiveRegion="polite" style={{ color: message.error ? '#ffb4a8' : colors.accent, fontSize: 13, lineHeight: 19 }}>{message.text}</Text>}
      <AuthButton label={busy ? 'Memproses…' : register ? 'Daftar' : 'Masuk'} onPress={emailAuth} disabled={busy} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginVertical: 4 }}>
        <View style={{ height: 1, flex: 1, backgroundColor: fieldBorder }} />
        <Text style={{ color: dimText, fontSize: 13 }}>atau</Text>
        <View style={{ height: 1, flex: 1, backgroundColor: fieldBorder }} />
      </View>
      <AuthButton label="Masuk dengan Google" onPress={googleAuth} disabled={busy} secondary icon="logo-google" />
      <View style={{ flex: 1, minHeight: 28 }} />
      <Pressable accessibilityRole="button" onPress={switchMode} disabled={busy} style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: dimText, fontSize: 13 }}>{register ? 'Sudah punya akun? ' : 'Belum punya akun? '}<Text style={{ color: colors.accent, fontWeight: '700' }}>{register ? 'Masuk' : 'Daftar'}</Text></Text>
      </Pressable>
    </>}
  </View>;
}
