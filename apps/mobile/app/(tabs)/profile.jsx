import React, { useState } from 'react';
import { router } from 'expo-router';
import { NEEDS } from '@temuramah/shared';
import { useDemo } from '../../src/store';
import { LoginPanel } from '../../src/auth';
import { supabase } from '../../src/supabase';
import {
  Screen,
  Heading,
  Body,
  Muted,
  Button,
  Panel,
  Notice,
  Check,
  Loading,
} from '../../src/ui';
export default function Profile() {
  const { data, update, signedIn, user } = useDemo();
  const [message, setMessage] = useState('');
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
    } catch {
      setMessage('Preferensi belum tersimpan. Coba kembali.');
    }
  }
  return (
    <Screen>
      <Heading>Profil Anda</Heading>
      <Panel>
        <Heading small>
          {signedIn ? user.email : 'Anda belum masuk'}
        </Heading>
        {signedIn ? <Button secondary onPress={() => supabase.auth.signOut()}>Keluar</Button> : <LoginPanel />}
      </Panel>
      <Heading small>Preferensi akses</Heading>
      <Muted>
        Pilihan ini hanya mengisi formulir pemesanan berikutnya. Persetujuan
        berbagi tetap diminta untuk setiap pemesanan.
      </Muted>
      <Notice>Preferensi ini hanya digunakan untuk mengisi pemesanan berikutnya.</Notice>
      {!!message && <Notice>{message}</Notice>}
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
      <Button
        icon="chatbubbles-outline"
        onPress={() => router.push('/communication')}
      >
        Buka kartu komunikasi
      </Button>
      <Muted>
        TemuRamah 0.1 · Android
      </Muted>
    </Screen>
  );
}
