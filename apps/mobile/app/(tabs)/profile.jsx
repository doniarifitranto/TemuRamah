import React, { useState } from 'react';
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
  const { data, update, signedIn, user } = useDemo();
  const [message, setMessage] = useState('');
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
    } catch {
      setMessage('Preferensi belum tersimpan. Coba kembali.');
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
      {!!message && <Notice>{message}</Notice>}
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
      </>}
      <Heading small>Kartu identitas cepat</Heading>
      <Muted>Pilih pesan yang terbuka saat Anda mengetuk “Butuh bantuan?”. Tersimpan di perangkat ini.</Muted>
      <Panel>
        {COMMUNICATION_CARDS.filter((card) => ['nonverbal', 'deaf'].includes(card.id)).map((card) => (
          <Chip key={card.id} label={card.title} selected={pinnedId === card.id} onPress={async () => {
            try { await pin(card.id); setMessage('Kartu identitas cepat tersimpan.'); }
            catch { setMessage('Kartu belum tersimpan. Coba kembali.'); }
          }} />
        ))}
      </Panel>
      <Muted>TemuRamah 0.1</Muted>
    </Screen>
  );
}
