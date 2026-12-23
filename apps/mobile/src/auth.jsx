import React, { useState } from 'react';
import { Platform } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { Button, Heading, Input, Muted, Notice, Panel } from './ui';
import { configured, supabase } from './supabase';

WebBrowser.maybeCompleteAuthSession();
export function LoginPanel() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [register, setRegister] = useState(false);
  const [message, setMessage] = useState('');
  async function emailAuth() {
    const redirectTo = Platform.OS === 'web' ? window.location.origin : 'temuramah://auth';
    const { error } = register ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: redirectTo } }) : await supabase.auth.signInWithPassword({ email, password });
    setMessage(error?.message || (register ? 'Periksa email untuk mengaktifkan akun.' : ''));
  }
  async function googleAuth() {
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
    } catch (error) { setMessage(error.message); }
  }
  return <Panel>
    <Heading small>Masuk untuk melanjutkan</Heading>
    {!configured ? <Notice error>Isi EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_ANON_KEY.</Notice> : <>
      <Button onPress={googleAuth}>Masuk dengan Google</Button>
      <Muted>Atau gunakan email</Muted>
      <Input label="Email" placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <Input label="Kata sandi" placeholder="Kata sandi" secureTextEntry value={password} onChangeText={setPassword} />
      <Button onPress={emailAuth} disabled={!email || password.length < 8}>{register ? 'Daftar' : 'Masuk'}</Button>
      <Button secondary onPress={() => setRegister(!register)}>{register ? 'Sudah punya akun? Masuk' : 'Buat akun'}</Button>
      {!!message && <Notice error>{message}</Notice>}
    </>}
  </Panel>;
}
