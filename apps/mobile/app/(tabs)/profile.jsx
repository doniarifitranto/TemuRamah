import React, { useState } from 'react';
import { Platform, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { NEEDS, COMMUNICATION_CARDS } from '@temuramah/shared';
import { useDemo } from '../../src/store';
import { supabase } from '../../src/supabase';
import { usePinnedIdentity } from '../../src/identity';
import { Touch } from '../../src/motion';
import { PageHeader } from '../../src/page-header';
import { Body, colors, Loading, Muted, Notice, useTheme } from '../../src/ui';

const needIcons = {
  text: 'chatbox-ellipses-outline',
  wheelchair: 'accessibility-outline',
  priority: 'person-outline',
  assistance: 'hand-left-outline',
  interpreter: 'hand-right-outline',
  captioning: 'text-outline',
  companion: 'people-outline',
};

function SettingRow({ icon, title, subtitle, onPress, selected, expanded, last = false, disabled = false, danger = false }) {
  const c = useTheme();
  const isToggle = typeof selected === 'boolean';
  return <Touch
    accessibilityRole={isToggle ? 'checkbox' : 'button'}
    accessibilityLabel={title}
    accessibilityState={isToggle ? { checked: selected, disabled } : { disabled, expanded: expanded ?? undefined }}
    disabled={disabled}
    onPress={onPress}
    style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 16, paddingVertical: 11, borderBottomWidth: last ? 0 : 1, borderBottomColor: c.line, opacity: disabled ? 0.55 : 1 }}
  >
    <View style={{ width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: c.soft }}>
      <Ionicons name={icon} size={19} color={danger ? c.error : c.ink} />
    </View>
    <View style={{ flex: 1, gap: 2 }}>
      <Text style={{ color: danger ? c.error : c.ink, fontSize: 14, fontWeight: '600' }}>{title}</Text>
      {!!subtitle && <Text style={{ color: c.muted, fontSize: 12, lineHeight: 17 }}>{subtitle}</Text>}
    </View>
    <Ionicons
      name={isToggle ? (selected ? 'checkmark-circle' : 'ellipse-outline') : expanded ? 'chevron-down' : 'chevron-forward'}
      size={isToggle ? 23 : 17}
      color={isToggle && selected ? c.accent : c.muted}
    />
  </Touch>;
}

function SettingGroup({ children }) {
  const c = useTheme();
  return <View style={{ backgroundColor: c.surface, borderColor: c.line, borderWidth: 1, borderRadius: 22, overflow: 'hidden' }}>{children}</View>;
}

export default function Profile() {
  const { data, update, signedIn, user, remindersEnabled, remindersReady, reminderError, setReminders } = useDemo();
  const { pinnedId, pin } = usePinnedIdentity();
  const c = useTheme();
  const [message, setMessage] = useState('');
  const [messageError, setMessageError] = useState(false);
  const [accessOpen, setAccessOpen] = useState(false);
  const [identityOpen, setIdentityOpen] = useState(false);
  if (!data) return <Loading top />;

  const storedName = user?.user_metadata?.full_name || user?.user_metadata?.name;
  const displayName = signedIn
    ? (typeof storedName === 'string' && storedName.trim() ? storedName.trim() : user?.email?.split('@')[0] || 'Pengunjung')
    : 'Selamat datang';
  const selectedNeeds = data.profileNeeds?.length || 0;
  const identityCards = COMMUNICATION_CARDS.filter((card) => ['nonverbal', 'deaf'].includes(card.id));

  function showMessage(text, error = false) {
    setMessage(text);
    setMessageError(error);
  }

  async function toggleNeed(id) {
    try {
      await update((current) => ({
        ...current,
        profileNeeds: current.profileNeeds.includes(id)
          ? current.profileNeeds.filter((item) => item !== id)
          : [...current.profileNeeds, id],
      }));
      showMessage('Preferensi akses tersimpan.');
    } catch {
      showMessage('Preferensi belum tersimpan. Coba kembali.', true);
    }
  }

  async function toggleReminders() {
    try {
      await setReminders(!remindersEnabled);
      showMessage(!remindersEnabled ? 'Pengingat acara diaktifkan.' : 'Pengingat acara dinonaktifkan.');
    } catch (problem) {
      showMessage(problem.message, true);
    }
  }

  async function chooseIdentity(id) {
    try {
      await pin(id);
      showMessage('Kartu identitas cepat tersimpan.');
    } catch {
      showMessage('Kartu belum tersimpan. Coba kembali.', true);
    }
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) showMessage('Gagal keluar dari akun. Coba kembali.', true);
  }

  return <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: colors.brandDeep }}>
    <StatusBar style="light" />
    <ScrollView style={{ flex: 1, backgroundColor: c.ground }} contentContainerStyle={{ paddingBottom: 160 }}>
      <View style={{ backgroundColor: colors.brandDeep, paddingHorizontal: 22, paddingTop: 26, paddingBottom: 20, gap: 24 }}>
        <PageHeader dark title="Profil saya" />
        <View style={{ minHeight: 82, flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 15, paddingVertical: 13, borderRadius: 22, backgroundColor: '#29333b', borderColor: '#46515a', borderWidth: 1 }}>
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: colors.ink, fontSize: 21, fontWeight: '700' }}>{displayName.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text numberOfLines={1} style={{ color: colors.surface, fontSize: 16, fontWeight: '700' }}>{displayName}</Text>
            <Text numberOfLines={1} style={{ color: '#bdc7ce', fontSize: 12 }}>{signedIn ? user.email : 'Masuk untuk menyimpan tiket dan preferensi'}</Text>
          </View>
          <Ionicons name={signedIn ? 'checkmark-circle-outline' : 'person-outline'} size={21} color={colors.accent} />
        </View>
        {!signedIn && <Touch accessibilityRole="button" accessibilityLabel="Masuk atau daftar" onPress={() => router.push({ pathname: '/auth', params: { next: 'profile' } })} style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: colors.accent }}>
          <Text style={{ color: colors.ink, fontSize: 14, fontWeight: '700' }}>Masuk atau daftar</Text>
        </Touch>}
      </View>
      <Svg width="100%" height={19} viewBox="0 0 390 19" preserveAspectRatio="none" style={{ backgroundColor: c.ground }} accessible={false}>
        <Path d="M0 0H390V8C365 18 342 4 318 10S270 17 244 9S196 18 170 10S120 17 94 9S45 18 19 10L0 13Z" fill={colors.brandDeep} />
      </Svg>

      <View style={{ paddingHorizontal: 20, paddingTop: 18, gap: 24 }}>
        <Touch accessibilityRole="button" accessibilityLabel="Buka kartu komunikasi" onPress={() => router.push('/communication')} style={{ minHeight: 94, borderRadius: 22, padding: 17, flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: c.surface, borderColor: c.line, borderWidth: 1 }}>
          <View style={{ width: 54, height: 54, borderRadius: 18, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="chatbubbles-outline" size={26} color={c.onAccent} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Body style={{ fontWeight: '700', fontSize: 15 }}>Kartu komunikasi</Body>
            <Muted style={{ fontSize: 12, lineHeight: 17 }}>Tunjukkan pesan cepat saat Anda membutuhkan bantuan.</Muted>
          </View>
          <Ionicons name="arrow-forward" size={19} color={c.muted} />
        </Touch>

        {!!message && <Notice error={messageError}>{message}</Notice>}

        {signedIn && <View style={{ gap: 11 }}>
          <Text accessibilityRole="header" style={{ color: c.ink, fontSize: 17, fontWeight: '700' }}>Pengaturan acara</Text>
          <SettingGroup>
            <SettingRow
              icon="accessibility-outline"
              title="Preferensi akses"
              subtitle={`${selectedNeeds} kebutuhan dipilih untuk formulir pemesanan`}
              expanded={accessOpen}
              onPress={() => setAccessOpen(!accessOpen)}
              last={Platform.OS === 'web' && !accessOpen}
            />
            {accessOpen && <>
              <View style={{ paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.line }}>
                <Muted style={{ fontSize: 12, lineHeight: 18 }}>Pilihan ini mengisi formulir berikutnya. Persetujuan berbagi tetap diminta setiap kali memesan.</Muted>
              </View>
              {NEEDS.map((need, index) => <SettingRow
                key={need.id}
                icon={needIcons[need.id] || 'checkmark-outline'}
                title={need.label}
                selected={data.profileNeeds.includes(need.id)}
                onPress={() => toggleNeed(need.id)}
                last={Platform.OS === 'web' && index === NEEDS.length - 1}
              />)}
            </>}
            {Platform.OS !== 'web' && <SettingRow
              icon="notifications-outline"
              title="Notifikasi dan getar"
              subtitle="Pengingat acara dan perubahan jadwal"
              selected={remindersEnabled}
              disabled={!remindersReady}
              onPress={toggleReminders}
              last
            />}
          </SettingGroup>
          {!!reminderError && <Notice error>{reminderError}</Notice>}
        </View>}

        <View style={{ gap: 11 }}>
          <Text accessibilityRole="header" style={{ color: c.ink, fontSize: 17, fontWeight: '700' }}>Kartu identitas cepat</Text>
          <Muted style={{ fontSize: 12, lineHeight: 18 }}>Pilih pesan untuk tombol “Butuh bantuan?”. Tersimpan di perangkat ini.</Muted>
          <SettingGroup>
            <SettingRow
              icon="id-card-outline"
              title="Pesan yang ditampilkan"
              subtitle={identityCards.find((card) => card.id === pinnedId)?.title || 'Belum dipilih'}
              expanded={identityOpen}
              onPress={() => setIdentityOpen(!identityOpen)}
              last={!identityOpen}
            />
            {identityOpen && identityCards.map((card, index) => <SettingRow
              key={card.id}
              icon={card.id === 'deaf' ? 'ear-outline' : 'chatbubble-ellipses-outline'}
              title={card.title}
              selected={pinnedId === card.id}
              onPress={() => chooseIdentity(card.id)}
              last={index === identityCards.length - 1}
            />)}
          </SettingGroup>
        </View>

        {signedIn && <SettingGroup>
          <SettingRow icon="log-out-outline" title="Keluar dari akun" onPress={signOut} danger last />
        </SettingGroup>}
        <Text style={{ color: c.muted, textAlign: 'center', fontSize: 12 }}>TemuRamah 0.1</Text>
      </View>
    </ScrollView>
  </SafeAreaView>;
}
