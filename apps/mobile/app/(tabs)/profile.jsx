import React, { useState } from 'react';
import { Platform } from 'react-native';
import { router } from 'expo-router';
import { NEEDS, COMMUNICATION_CARDS } from '@temuramah/shared';
import { useDemo } from '../../src/store';
import { supabase } from '../../src/supabase';
import { usePinnedIdentity } from '../../src/identity';
import {
  Screen,
  Heading,
  Body,
  Muted,
  Button,
  Panel,
  Notice,
  Check,
  Chip,
  Loading,
} from '../../src/ui';
export default function Profile() {
  const { data, update, signedIn, user, remindersEnabled, remindersReady, reminderError, setReminders } = useDemo();
  const [message, setMessage] = useState('');
  const [messageError, setMessageError] = useState(false);
  const { pinnedId, pin } = usePinnedIdentity();
  if (!data) return <Loading />;
  async function toggle(id) {
    try {
      await update((current) => ({
        ...current,
        profileNeeds: current.profileNeeds.includes(id)
          ? current.profileNeeds.filter((x) => x !== id)
          : [...current.profileNeeds, id],
      }));
      setMessage('Preferensi tersimpan.');
      setMessageError(false);
    } catch {
      setMessage('Preferensi belum tersimpan. Coba kembali.');
      setMessageError(true);
    }
  }
  return (
    <Screen tab>
      <Heading>Profil Anda</Heading>
      <Panel>
        <Heading small>
          {signedIn ? user.email : 'Anda belum masuk'}
        </Heading>
        {signedIn ? <Button secondary onPress={() => supabase.auth.signOut()}>Keluar</Button> : <Button onPress={() => router.push({ pathname: '/auth', params: { next: 'profile' } })}>Masuk atau daftar</Button>}
      </Panel>
      {!!message && <Notice error={messageError}>{message}</Notice>}
      {signedIn && <>
      <Heading small>Preferensi akses</Heading>
      <Muted>
        Pilihan ini hanya mengisi formulir pemesanan berikutnya. Persetujuan
        berbagi tetap diminta untuk setiap pemesanan.
      </Muted>
      <Panel>
        {NEEDS.map((need) => (
          <Check
            label={need.label}
            key={need.id}
            checked={data.profileNeeds.includes(need.id)}
            onPress={() => toggle(need.id)}
          />
        ))}
      </Panel>
      {Platform.OS !== 'web' && <>
        <Heading small>Pengingat acara</Heading>
        <Muted>Terima pengingat bergetar 1 jam sebelum acara dan 10 menit sebelum sesi pada tiket Anda. Perubahan jadwal baru juga akan diberi tanda saat aplikasi dibuka.</Muted>
        <Panel>
          {remindersReady ? <Check
            label="Notifikasi dan getar"
            checked={remindersEnabled}
            onPress={async () => {
              try {
                await setReminders(!remindersEnabled);
                setMessage(!remindersEnabled ? 'Pengingat acara diaktifkan.' : 'Pengingat acara dinonaktifkan.');
                setMessageError(false);
              } catch (problem) { setMessage(problem.message); setMessageError(true); }
            }}
          /> : <Muted>Memeriksa pengaturan notifikasi…</Muted>}
          {!!reminderError && <Notice error>{reminderError}</Notice>}
        </Panel>
      </>}
      </>}
      <Heading small>Kartu identitas cepat</Heading>
      <Muted>Pilih pesan yang terbuka saat Anda mengetuk “Butuh bantuan?”. Tersimpan di perangkat ini.</Muted>
      <Panel>
        {COMMUNICATION_CARDS.filter((card) => ['nonverbal', 'deaf'].includes(card.id)).map((card) => (
          <Chip key={card.id} label={card.title} selected={pinnedId === card.id} onPress={async () => {
            try { await pin(card.id); setMessage('Kartu identitas cepat tersimpan.'); setMessageError(false); }
            catch { setMessage('Kartu belum tersimpan. Coba kembali.'); setMessageError(true); }
          }} />
        ))}
      </Panel>
      <Muted>TemuRamah 0.1</Muted>
    </Screen>
  );
}
