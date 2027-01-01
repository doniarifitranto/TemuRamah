import React, { useState } from 'react';
import { View, ScrollView, Pressable, Text, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import QRCode from 'react-native-qrcode-svg';
import { useKeepAwake } from 'expo-keep-awake';
import { Ionicons } from '@expo/vector-icons';
import { FunctionsHttpError } from '@supabase/supabase-js';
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
import { groupTicketsByOrder } from './ticket-groups';
import { BrandHero } from './brand-hero';
import { PageHeader } from './page-header';
import NotificationBell from './NotificationBell';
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
  Empty,
  useTheme,
  s,
} from './ui';
function ActiveTicketQr({ code, width }) {
  useKeepAwake();
  return <View accessible accessibilityLabel={`Kode QR tiket ${code}`} style={{ padding: 20, backgroundColor: '#fff', marginVertical: 10 }}>
    <QRCode value={code} size={Math.min(240, width - 120)} color="#000000" backgroundColor="#ffffff" quietZone={4} />
  </View>;
}
export function CheckoutScreen() {
  const { id } = useLocalSearchParams();
  const { data, update, signedIn } = useDemo();
  const c = useTheme();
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
      if (paymentError) {
        if (paymentError instanceof FunctionsHttpError) {
          const details = await paymentError.context.json().catch(() => null);
          throw new Error(details?.error || paymentError.message);
        }
        throw paymentError;
      }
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
    <Screen scroll={false}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.screen, { paddingBottom: 28 }]}>
      <PageHeader title="Pesan tiket" subtitle={event.name} />
      <Muted>{eventDate(event.startsAt, event.timeZone)} · Regular</Muted>
      <View style={{ alignSelf: 'flex-start', borderRadius: 18, backgroundColor: c.soft, paddingHorizontal: 12, paddingVertical: 6 }}><Muted>Mode uji coba Midtrans</Muted></View>
      <Muted>Tiket muncul setelah pembayaran dikonfirmasi.</Muted>
      {!signedIn ? (
        <Panel>
          <Heading small>Masuk untuk melanjutkan</Heading>
          <Muted>Masuk atau buat akun sebelum memilih jumlah tiket dan kebutuhan akses.</Muted>
          <Button onPress={() => router.push({ pathname: '/auth', params: { next: 'checkout', id } })}>Masuk atau daftar</Button>
        </Panel>
      ) : (
        <>
          <Panel>
            <View style={s.between}>
              <Body>Jumlah tiket</Body>
              <View style={s.row}>
                <Pressable
                  disabled={quantity === 1}
                  accessibilityRole="button"
                  accessibilityLabel="Kurangi jumlah tiket"
                  onPress={() => {
                    setQuantity(quantity - 1);
                    setNeeds(choices.slice(0, -1));
                  }}
                  style={{ width: 48, height: 48, borderRadius: 14, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center', opacity: quantity === 1 ? 0.5 : 1 }}
                ><Ionicons name="remove" size={22} color={c.ink} /></Pressable>
                <Body style={{ fontSize: 21, fontWeight: '700' }}>
                  {quantity}
                </Body>
                <Pressable
                  disabled={quantity === 5}
                  accessibilityRole="button"
                  accessibilityLabel="Tambah jumlah tiket"
                  onPress={() => {
                    setQuantity(quantity + 1);
                    setNeeds([...choices, [...data.profileNeeds]]);
                  }}
                  style={{ width: 48, height: 48, borderRadius: 14, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center', opacity: quantity === 5 ? 0.5 : 1 }}
                ><Ionicons name="add" size={22} color={c.ink} /></Pressable>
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
          </Panel>
          <Pressable accessibilityRole="button" onPress={() => router.back()} style={{ minHeight: 48, justifyContent: 'center', alignItems: 'center' }}><Muted style={{ textDecorationLine: 'underline' }}>Batal dan kembali ke acara</Muted></Pressable>
        </>
      )}
      </ScrollView>
      {signedIn && <View style={{ backgroundColor: c.surface, borderTopWidth: 1, borderTopColor: c.line, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 10, gap: 8 }}>
        {!!error && <Notice error>{error}</Notice>}
        <View style={s.between}><Muted>Total {quantity} tiket</Muted><Body style={{ fontSize: 20, fontWeight: '700' }}>{money(total.total)}</Body></View>
        <Button disabled={busy || (choices.some((value) => value.length > 0) && !consent)} onPress={buy}>
          {busy ? 'Menyiapkan pembayaran…' : 'Lanjut ke pembayaran'}
        </Button>
        {choices.some((value) => value.length > 0) && !consent && <Muted>Setujui pembagian kebutuhan akses untuk melanjutkan.</Muted>}
      </View>}
    </Screen>
  );
}
function TicketBookingCard({ group }) {
  const c = useTheme();
  const { event, tickets } = group;
  const disrupted = event?.status === 'Cancelled' || event?.status === 'Postponed';
  const validCount = tickets.filter((ticket) => ticket.status === 'Valid').length;
  let status = TICKET_STATUS[tickets[0].status];
  if (event?.status === 'Cancelled') status = 'Acara dibatalkan';
  else if (event?.status === 'Postponed') status = 'Acara ditunda';
  else if (!group.upcoming && Date.parse(event?.endsAt) <= Date.now()) status = 'Acara selesai';
  else if (validCount === tickets.length) status = 'Berlaku';
  else if (validCount > 0) status = `${validCount} dari ${tickets.length} berlaku`;
  else if (tickets.every((ticket) => ticket.status === 'Used')) status = 'Sudah digunakan';

  return <Panel>
    <View style={s.between}>
      <Muted>Regular · pesanan</Muted>
      <View style={{ backgroundColor: c.soft, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 }}>
        <Body style={{ fontSize: 12, fontWeight: '700' }}>{tickets.length} tiket</Body>
      </View>
    </View>
    <Heading small>{event?.name || 'Acara'}</Heading>
    <Muted>{event ? `${eventDate(event.startsAt, event.timeZone)} · ${event.city}` : 'Acara tidak tersedia'}</Muted>
    <View style={{ alignSelf: 'flex-start', backgroundColor: disrupted ? c.errorSurface : c.accentSurface, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 }}>
      <Body style={{ color: disrupted ? c.error : c.accent, fontWeight: '700', fontSize: 13 }}>{status}</Body>
    </View>
    <Button icon="qr-code-outline" accessibilityLabel={`${group.upcoming ? 'Buka' : 'Lihat detail'} ${tickets.length} tiket untuk ${event?.name || 'acara'}`} onPress={() => router.push(`/tickets/${tickets[0].id}`)}>
      {group.upcoming ? 'Buka' : 'Lihat detail'} {tickets.length > 1 ? `${tickets.length} tiket` : 'tiket'}
    </Button>
    <Button secondary icon="map-outline" onPress={() => router.push(`/map/${tickets[0].eventId}`)}>
      Denah lokasi
    </Button>
  </Panel>;
}

export function TicketsScreen() {
  const { data, signedIn, user, refresh, error } = useDemo();
  const c = useTheme();
  const { height } = useWindowDimensions();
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
  if (!data) return <Loading top />;
  if (!signedIn)
    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: c.ground }}>
        <StatusBar style="auto" />
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <BrandHero height={Math.min(420, Math.max(290, height * 0.5))} />
          <View style={{ flex: 1, marginTop: -18, paddingHorizontal: 28, paddingTop: 32, paddingBottom: 32, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: c.ground, alignItems: 'center', justifyContent: 'space-between', gap: 26 }}>
            <PageHeader center title="Tiket Anda, siap saat dibutuhkan" subtitle="Masuk untuk melihat tiket, status pembayaran, dan detail acara Anda." style={{ maxWidth: 300 }} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Masuk atau daftar untuk melihat tiket"
              onPress={() => router.push({ pathname: '/auth', params: { next: 'tickets' } })}
              style={{ minHeight: 56, width: '100%', borderRadius: 16, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}
            >
              <Text style={{ color: c.onAccent, fontSize: 15, fontWeight: '700' }}>Masuk atau daftar</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  const tickets = data.tickets.filter(
    (ticket) => ticket.userId === user?.id,
  );
  const bookings = groupTicketsByOrder(tickets, data.events);
  const pendingOrders = data.orders.filter((order) => order.status === 'Pending' && !data.orders.some((other) => other.event_id === order.event_id && other.status === 'Paid' && Date.parse(other.created_at) > Date.parse(order.created_at)));
  return (
    <Screen top tab refreshing={refreshing} onRefresh={refreshTickets}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}><PageHeader title="Tiket saya" subtitle="Tiket tersimpan di perangkat untuk digunakan tanpa koneksi." style={{ flex: 1 }} /><NotificationBell /></View>
      <Muted>Tarik ke bawah untuk memperbarui. Terakhir diperbarui {eventDate(data.updatedAt)} pukul {eventTime(data.updatedAt)} WIB.</Muted>
      {!!refreshMessage && <Notice error={!!error}>{refreshMessage}</Notice>}
      {pendingOrders.map((order) => (
        <Notice key={order.id}>Pembayaran menunggu konfirmasi Midtrans. Tarik ke bawah setelah pembayaran selesai.</Notice>
      ))}
      {!tickets.length && (
        <Empty title="Belum ada tiket">
          Jelajahi acara dan pesan tiket pertama Anda.
        </Empty>
      )}
      {[
        ['Akan datang', bookings.filter((booking) => booking.upcoming)],
        ['Riwayat', bookings.filter((booking) => !booking.upcoming)],
      ].map(([section, sectionBookings]) => sectionBookings.length > 0 && <React.Fragment key={section}>
        <Heading small>{section}</Heading>
        {sectionBookings.map((booking) => <TicketBookingCard key={booking.id} group={booking} />)}
      </React.Fragment>)}
    </Screen>
  );
}
export function TicketScreen() {
  const { id } = useLocalSearchParams();
  const { data, signedIn, user } = useDemo();
  const { width } = useWindowDimensions();
  const c = useTheme();
  const [selectedTicketId, setSelectedTicketId] = useState(id);
  React.useEffect(() => setSelectedTicketId(id), [id]);
  if (!data) return <Loading />;
  const openedTicket = data.tickets.find(
    (item) => item.id === id && item.userId === user?.id,
  );
  if (!openedTicket || !signedIn)
    return (
      <Screen>
        <Empty title="Tiket tidak tersedia" />
        <Button onPress={() => router.replace('/(tabs)/tickets')}>
          Ke tiket saya
        </Button>
      </Screen>
    );
  const orderTickets = data.tickets
    .filter((item) => (openedTicket.orderId ? item.orderId === openedTicket.orderId : item.id === openedTicket.id) && item.userId === user.id)
    .sort((a, b) => a.code.localeCompare(b.code));
  const ticket = orderTickets.find((item) => item.id === selectedTicketId) || openedTicket;
  const ticketNumber = orderTickets.findIndex((item) => item.id === ticket.id) + 1;
  const event = data.events.find((item) => item.id === ticket.eventId);
  const request = data.requests.find((item) => item.ticketId === ticket.id);
  const valid =
    ticket.status === 'Valid' &&
    event?.status === 'Published' &&
    Date.parse(event.endsAt) > Date.now();
  return (
    <Screen>
      <PageHeader title="Detail tiket" subtitle={event?.name} />
      {orderTickets.length > 1 && <Panel>
        <View style={s.between}>
          <Heading small>{orderTickets.length} tiket dalam pesanan ini</Heading>
          <Muted>Tiket {ticketNumber} dari {orderTickets.length}</Muted>
        </View>
        <View style={s.wrap}>
          {orderTickets.map((item, index) => <Chip
            key={item.id}
            label={`Tiket ${index + 1}`}
            selected={ticket.id === item.id}
            onPress={() => setSelectedTicketId(item.id)}
          />)}
        </View>
      </Panel>}
      {valid && <Notice>Tunjukkan QR ini saat check-in. Status tiket diperbarui melalui akun Anda.</Notice>}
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
              valid ? 'checkmark-circle-outline' : ticket.status === 'Used' ? 'checkmark-done-circle-outline' : 'information-circle-outline'
            }
            size={18}
            color={c.ink}
          />
          <Body style={{ fontWeight: '600' }}>
            {ticket.status === 'Used' ? 'Sudah digunakan' : TICKET_STATUS[ticket.status]}
          </Body>
        </View>
        {ticket.usedAt && <Muted>Tiket sudah digunakan pada {eventTime(ticket.usedAt)} WIB.</Muted>}
        <Heading small>{event?.name}</Heading>
        <Muted>
          {event && eventDate(event.startsAt, event.timeZone)} ·{' '}
          {event?.venueName}
        </Muted>
        {valid ? (
          <ActiveTicketQr code={ticket.code} width={width} />
        ) : ticket.status !== 'Used' ? (
          <Notice>
            QR tidak tersedia untuk tiket atau acara dengan status ini.
          </Notice>
        ) : null}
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
        {valid && <Body style={{ textAlign: 'center' }}>Tunjukkan kode QR kepada petugas di area Registrasi.</Body>}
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
