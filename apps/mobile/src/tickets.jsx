import React, { useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import {
  NEEDS,
  REQUEST_STATUS,
  TICKET_STATUS,
  eventDate,
  eventTime,
  money,
  orderTotal,
} from '@temuramah/shared';
import { useDemo } from './store';
import { supabase } from './supabase';
import { LoginPanel } from './auth';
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
  Empty,
  useTheme,
  s,
} from './ui';
export function CheckoutScreen() {
  const { id } = useLocalSearchParams();
  const { data, update, signedIn } = useDemo();
  const [quantity, setQuantity] = useState(1),
    [needs, setNeeds] = useState(null),
    [consent, setConsent] = useState(false),
    [saveProfile, setSaveProfile] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  if (!data) return <Loading />;
  const event = data.events.find((item) => item.id === id);
  if (!event)
    return (
      <Screen>
        <Empty title="Acara tidak ditemukan" />
      </Screen>
    );
  const choices =
    needs || Array.from({ length: quantity }, () => [...data.profileNeeds]);
  const total = orderTotal(event.price, event.serviceFee, quantity);
  async function buy() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const { data: result, error: paymentError } = await supabase.functions.invoke('create-checkout', { body: { eventId: id, quantity, needs: choices, consent } });
      if (paymentError) throw paymentError;
      if (!result?.redirectUrl) throw new Error(result?.error || 'Sesi pembayaran tidak tersedia.');
      if (saveProfile) await update((current) => ({ ...current, profileNeeds: [...choices[0]] }));
      router.push({ pathname: '/payment', params: { url: result.redirectUrl } });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Screen>
      <Heading>{event.name}</Heading>
      <Muted>{eventDate(event.startsAt, event.timeZone)} · Regular</Muted>
      <Notice>
        Pembayaran diproses melalui Midtrans Sandbox. Tiket muncul setelah pembayaran dikonfirmasi.
      </Notice>
      {!signedIn ? (
        <LoginPanel />
      ) : (
        <>
          <Panel>
            <View style={s.between}>
              <Body>Jumlah tiket</Body>
              <View style={s.row}>
                <Button
                  secondary
                  disabled={quantity === 1}
                  accessibilityLabel="Kurangi jumlah tiket"
                  onPress={() => {
                    setQuantity(quantity - 1);
                    setNeeds(choices.slice(0, -1));
                  }}
                >
                  −
                </Button>
                <Body style={{ fontSize: 21, fontWeight: '700' }}>
                  {quantity}
                </Body>
                <Button
                  secondary
                  disabled={quantity === 5}
                  accessibilityLabel="Tambah jumlah tiket"
                  onPress={() => {
                    setQuantity(quantity + 1);
                    setNeeds([...choices, [...data.profileNeeds]]);
                  }}
                >
                  +
                </Button>
              </View>
            </View>
            <Muted>Maksimal 5 tiket. Setiap tiket memiliki QR sendiri.</Muted>
          </Panel>
          <Heading small>Kebutuhan akses (opsional)</Heading>
          <Muted>
            Lewati jika tidak diperlukan. Pilihan ini dibagikan kepada penyelenggara setelah Anda menyetujui.
          </Muted>
          {choices.map((selected, index) => (
            <Panel key={index}>
              <Heading small>Tiket {index + 1}</Heading>
              {NEEDS.map((need) => (
                <Check
                  key={need.id}
                  label={need.label}
                  checked={selected.includes(need.id)}
                  onPress={() =>
                    setNeeds(
                      choices.map((value, i) =>
                        i === index
                          ? value.includes(need.id)
                            ? value.filter((x) => x !== need.id)
                            : [...value, need.id]
                          : value,
                      ),
                    )
                  }
                />
              ))}
            </Panel>
          ))}
          {choices.some((value) => value.length > 0) && (
            <Panel>
              <Notice>
                Kebutuhan akan dibagikan hanya kepada penyelenggara acara ini
                untuk mempersiapkan dukungan.
              </Notice>
              <Check
                label="Saya setuju membagikan kebutuhan di atas kepada penyelenggara acara ini."
                checked={consent}
                onPress={() => setConsent(!consent)}
              />
              <Check
                label="Simpan pilihan tiket pertama sebagai preferensi saya."
                checked={saveProfile}
                onPress={() => setSaveProfile(!saveProfile)}
              />
            </Panel>
          )}
          <Panel>
            <Heading small>Rincian biaya</Heading>
            <View style={s.between}>
              <Muted>{quantity} × tiket Regular</Muted>
              <Body>{money(total.subtotal)}</Body>
            </View>
            <View style={s.between}>
              <Muted>{quantity} × biaya layanan</Muted>
              <Body>{money(total.fee)}</Body>
            </View>
            <View style={s.divider} />
            <View style={s.between}>
              <Heading small>Total</Heading>
              <Heading small>{money(total.total)}</Heading>
            </View>
            {!!error && <Notice error>{error}</Notice>}
            <Button disabled={busy} onPress={buy}>
              {busy ? 'Menyiapkan pembayaran…' : 'Lanjut ke pembayaran'}
            </Button>
            <Button secondary disabled={busy} onPress={() => router.back()}>
              Batalkan pemesanan
            </Button>
          </Panel>
        </>
      )}
    </Screen>
  );
}
export function TicketsScreen() {
  const { data, signedIn, user, refresh, error } = useDemo();
  const [refreshing, setRefreshing] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState('');
  async function refreshTickets() {
    if (refreshing) return;
    setRefreshing(true);
    setRefreshMessage('');
    const success = await refresh();
    setRefreshMessage(success ? 'Status tiket sudah diperbarui.' : 'Gagal memperbarui status tiket. Periksa koneksi lalu coba lagi.');
    setRefreshing(false);
  }
  if (!data) return <Loading />;
  if (!signedIn)
    return (
      <Screen>
        <Empty title="Masuk untuk melihat tiket">
          Kartu komunikasi tetap dapat digunakan tanpa akun.
        </Empty>
        <LoginPanel />
        <Button secondary onPress={() => router.push('/communication')}>
          Kartu komunikasi
        </Button>
      </Screen>
    );
  const tickets = data.tickets.filter(
    (ticket) => ticket.userId === user?.id,
  );
  const pendingOrders = data.orders.filter((order) => order.status === 'Pending' && !data.orders.some((other) => other.event_id === order.event_id && other.status === 'Paid' && Date.parse(other.created_at) > Date.parse(order.created_at)));
  return (
    <Screen>
      <Heading>Perjalanan dimulai di sini.</Heading>
      <Muted>Tiket tersimpan di perangkat untuk digunakan tanpa koneksi.</Muted>
      <Notice>
        Status diperbarui {eventDate(data.updatedAt)} pukul {eventTime(data.updatedAt)} WIB. Muat ulang untuk memeriksa pembayaran terbaru.
      </Notice>
      <Button secondary disabled={refreshing} onPress={refreshTickets}>{refreshing ? 'Memperbarui status…' : 'Perbarui status tiket'}</Button>
      {!!refreshMessage && <Notice error={!!error}>{refreshMessage}</Notice>}
      {pendingOrders.map((order) => (
        <Notice key={order.id}>Pembayaran menunggu konfirmasi Midtrans. Perbarui status setelah pembayaran selesai.</Notice>
      ))}
      {!tickets.length && (
        <Empty title="Belum ada tiket">
          Jelajahi acara dan pesan tiket pertama Anda.
        </Empty>
      )}
      {tickets.map((ticket) => {
        const event = data.events.find((item) => item.id === ticket.eventId);
        return (
          <Panel key={ticket.id}>
            <View style={s.between}>
              <Muted>
                Regular · pesanan{' '}
                {
                  tickets.filter((item) => item.orderId === ticket.orderId)
                    .length
                }{' '}
                tiket
              </Muted>
              <Body style={{ fontWeight: '600', fontSize: 12 }}>
                {TICKET_STATUS[ticket.status]}
              </Body>
            </View>
            <Heading small>{event?.name}</Heading>
            <Muted>
              {event && eventDate(event.startsAt, event.timeZone)} ·{' '}
              {event?.city}
            </Muted>
            <Body style={{ fontWeight: '600' }}>{ticket.code}</Body>
            <Button
              icon="qr-code-outline"
              onPress={() => router.push(`/tickets/${ticket.id}`)}
            >
              Buka tiket
            </Button>
            <Button
              secondary
              icon="map-outline"
              onPress={() => router.push(`/map/${ticket.eventId}`)}
            >
              Denah lokasi
            </Button>
          </Panel>
        );
      })}
    </Screen>
  );
}
export function TicketScreen() {
  const { id } = useLocalSearchParams();
  const { data, signedIn, user } = useDemo();
  const { width } = useWindowDimensions();
  const c = useTheme();
  if (!data) return <Loading />;
  const ticket = data.tickets.find(
    (item) => item.id === id && item.userId === user?.id,
  );
  if (!ticket || !signedIn)
    return (
      <Screen>
        <Empty title="Tiket tidak tersedia" />
        <Button onPress={() => router.replace('/(tabs)/tickets')}>
          Ke tiket saya
        </Button>
      </Screen>
    );
  const event = data.events.find((item) => item.id === ticket.eventId);
  const request = data.requests.find((item) => item.ticketId === id);
  const valid =
    ticket.status === 'Valid' &&
    event?.status === 'Published' &&
    Date.parse(event.endsAt) > Date.now();
  return (
    <Screen>
      <Notice>
        Tunjukkan QR ini saat check-in. Status tiket diperbarui melalui akun Anda.
      </Notice>
      <Panel style={{ alignItems: 'center', paddingVertical: 28 }}>
        <View
          style={[
            s.row,
            {
              paddingHorizontal: 12,
              paddingVertical: 6,
              backgroundColor: c.soft,
              borderRadius: 6,
            },
          ]}
        >
          <Ionicons
            name={
              valid ? 'checkmark-circle-outline' : 'information-circle-outline'
            }
            size={18}
            color={c.ink}
          />
          <Body style={{ fontWeight: '600' }}>
            {TICKET_STATUS[ticket.status]}
          </Body>
        </View>
        <Heading small>{event?.name}</Heading>
        <Muted>
          {event && eventDate(event.startsAt, event.timeZone)} ·{' '}
          {event?.venueName}
        </Muted>
        {valid ? (
          <View
            accessible
            accessibilityLabel={`Kode QR tiket ${ticket.code}`}
            style={{ padding: 20, backgroundColor: '#fff', marginVertical: 10 }}
          >
            <QRCode
              value={ticket.code}
              size={Math.min(240, width - 120)}
              color="#000000"
              backgroundColor="#ffffff"
              quietZone={4}
            />
          </View>
        ) : (
          <Notice>
            QR tidak tersedia untuk tiket atau acara dengan status ini.
          </Notice>
        )}
        <Body
          style={{
            fontSize: 19,
            fontWeight: '700',
            letterSpacing: 1,
            textAlign: 'center',
          }}
        >
          {ticket.code}
        </Body>
        <Muted>Regular · 1 pengunjung</Muted>
        <Body style={{ textAlign: 'center' }}>
          Tunjukkan kode QR kepada petugas di area Registrasi.
        </Body>
        {ticket.usedAt && (
          <Muted>Check-in: {eventTime(ticket.usedAt)} WIB</Muted>
        )}
      </Panel>
      {request && (
        <Panel>
          <Heading small>Permintaan akses</Heading>
          <Body style={{ fontWeight: '600' }}>
            {REQUEST_STATUS[request.status]}
          </Body>
          {request.needs.map((need) => (
            <Muted key={need}>
              {NEEDS.find((item) => item.id === need)?.label}
            </Muted>
          ))}
        </Panel>
      )}
      <Button
        icon="chatbubbles-outline"
        onPress={() => router.push('/communication')}
      >
        Kartu komunikasi
      </Button>
      <Button
        secondary
        icon="map-outline"
        onPress={() => router.push(`/map/${ticket.eventId}`)}
      >
        Buka denah lokasi
      </Button>
      <Muted>
        Diperbarui {eventDate(data.updatedAt)}. Sambungkan internet untuk melihat status terbaru.
      </Muted>
    </Screen>
  );
}
