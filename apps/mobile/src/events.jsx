import React, { useState } from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  ACCESSIBILITY,
  filterEvents,
  money,
  eventDate,
  eventTime,
} from '@temuramah/shared';
import { useDemo } from './store';
import {
  Screen,
  Heading,
  Body,
  Muted,
  Button,
  Panel,
  Notice,
  Input,
  Chip,
  Loading,
  Empty,
  useTheme,
  s,
} from './ui';
export const featureIcons = {
  wheelchair: 'accessibility-outline',
  interpreter: 'hand-left-outline',
  captioning: 'chatbox-ellipses-outline',
  quiet: 'volume-low-outline',
  restroom: 'people-outline',
  visual: 'eye-outline',
};
export function EventCard({ event, saved, onSave }) {
  const c = useTheme();
  return (
    <Panel style={{ padding: 0, overflow: 'hidden' }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Lihat ${event.name}`}
        onPress={() => router.push(`/events/${event.id}`)}
      >
        <View
          style={{
            backgroundColor: c.ink,
            padding: 22,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 18,
          }}
        >
          <View
            style={{
              borderRightWidth: 1,
              borderRightColor: c.muted,
              paddingRight: 18,
            }}
          >
            <Body
              style={{
                color: c.ground,
                fontSize: 34,
                lineHeight: 40,
                fontWeight: '700',
              }}
            >
              {new Intl.DateTimeFormat('id-ID', {
                day: '2-digit',
                timeZone: event.timeZone,
              }).format(new Date(event.startsAt))}
            </Body>
            <Body style={{ color: c.ground, fontSize: 12 }}>
              {new Intl.DateTimeFormat('id-ID', {
                month: 'short',
                timeZone: event.timeZone,
              }).format(new Date(event.startsAt))}
            </Body>
          </View>
          <View style={{ flex: 1 }}>
            <Body
              style={{
                color: c.ground,
                fontSize: 21,
                lineHeight: 28,
                fontWeight: '600',
              }}
            >
              {event.name}
            </Body>
            <Body style={{ color: c.ground, fontSize: 12, marginTop: 6 }}>
              {event.city} · {event.category || 'Acara'}
            </Body>
          </View>
          <Ionicons name="arrow-forward" size={21} color={c.ground} />
        </View>
      </Pressable>
      <View style={{ padding: 18, gap: 14 }}>
        <View style={s.between}>
          <View style={{ flex: 1 }}>
            <Body style={{ fontWeight: '600' }}>{money(event.price)}</Body>
            <Muted>+ {money(event.serviceFee)} biaya layanan / tiket</Muted>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={saved ? 'Hapus dari tersimpan' : 'Simpan acara'}
            onPress={onSave}
            style={{
              minWidth: 48,
              minHeight: 48,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons
              name={saved ? 'bookmark' : 'bookmark-outline'}
              size={23}
              color={c.ink}
            />
          </Pressable>
        </View>
        <View style={s.wrap}>
          {ACCESSIBILITY.filter(
            (feature) => event.accessibility[feature.id]?.available,
          ).map((feature) => (
            <View key={feature.id} style={[s.row, { gap: 5, marginRight: 7 }]}>
              <Ionicons
                name={featureIcons[feature.id]}
                size={16}
                color={c.muted}
              />
              <Muted style={{ fontSize: 11 }}>{feature.label}</Muted>
            </View>
          ))}
        </View>
      </View>
    </Panel>
  );
}
export function HomeScreen() {
  const { data, update, error } = useDemo();
  const c = useTheme();
  const [search, setSearch] = useState(''),
    [city, setCity] = useState(''),
    [date, setDate] = useState(''),
    [features, setFeatures] = useState([]),
    [savedOnly, setSavedOnly] = useState(false),
    [problem, setProblem] = useState('');
  if (!data) return <Loading />;
  const events = filterEvents(data.events, {
    search,
    city,
    date,
    features,
  }).filter((event) => !savedOnly || data.wishlist.includes(event.id));
  const toggle = (id) =>
    setFeatures((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );
  async function save(id) {
    try {
      await update((current) => ({
        ...current,
        wishlist: current.wishlist.includes(id)
          ? current.wishlist.filter((x) => x !== id)
          : [...current.wishlist, id],
      }));
    } catch (e) {
      setProblem(e.message);
    }
  }
  return (
    <View style={{ flex: 1, backgroundColor: c.ground }}>
      <Screen>
        <View style={{ gap: 8 }}>
          <Heading>Temukan ruang{'\n'}untuk Anda.</Heading>
          <Muted>Acara seru, dengan akses yang Anda butuhkan.</Muted>
        </View>
        <Notice>Temukan acara yang sudah diterbitkan oleh penyelenggara.</Notice>
        {!!(error || problem) && <Notice error>{error || problem}</Notice>}
        <Input
          label="Cari acara atau kota"
          placeholder="Musik, seni, atau kota Anda…"
          value={search}
          onChangeText={setSearch}
        />
        <View style={s.wrap}>
          {['', ...new Set(data.events.map((event) => event.city).filter(Boolean))].map((value) => (
            <Chip
              key={value}
              label={value || 'Semua kota'}
              selected={city === value}
              onPress={() => setCity(value)}
            />
          ))}
        </View>
        <Input
          label="Tanggal acara (YYYY-MM-DD, opsional)"
          placeholder="YYYY-MM-DD"
          value={date}
          onChangeText={setDate}
          keyboardType="numbers-and-punctuation"
          maxLength={10}
        />
        <Heading small>Akses yang Anda butuhkan</Heading>
        <View style={s.wrap}>
          {[
            ['wheelchair', 'Kursi roda'],
            ['language', 'Isyarat / teks'],
            ['quiet', 'Area tenang'],
            ['restroom', 'Toilet aksesibel'],
          ].map(([id, label]) => (
            <Chip
              key={id}
              label={label}
              selected={features.includes(id)}
              onPress={() => toggle(id)}
              icon={featureIcons[id] || 'chatbox-outline'}
            />
          ))}
        </View>
        <View style={s.between}>
          <Heading small>
            {savedOnly ? 'Acara tersimpan' : 'Jelajahi acara'}
          </Heading>
          <Chip
            label="Tersimpan"
            selected={savedOnly}
            onPress={() => setSavedOnly(!savedOnly)}
            icon="bookmark-outline"
          />
        </View>
        {events.length ? (
          events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              saved={data.wishlist.includes(event.id)}
              onSave={() => save(event.id)}
            />
          ))
        ) : (
          <Empty title="Belum ada yang cocok">
            Coba kurangi filter atau cari kota lain.
          </Empty>
        )}
        {search || city || date || features.length || savedOnly ? (
          <Button
            secondary
            onPress={() => {
              setSearch('');
              setCity('');
              setDate('');
              setFeatures([]);
              setSavedOnly(false);
            }}
          >
            Hapus semua filter
          </Button>
        ) : null}
        <View style={{ height: 65 }} />
      </Screen>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Butuh bantuan, buka kartu komunikasi"
        onPress={() => router.push('/communication')}
        style={{
          position: 'absolute',
          right: 20,
          bottom: 18,
          backgroundColor: c.accent,
          paddingHorizontal: 20,
          minHeight: 54,
          borderRadius: 28,
          flexDirection: 'row',
          gap: 9,
          alignItems: 'center',
          borderWidth: 1,
          borderColor: '#b9963c',
        }}
      >
        <Ionicons name="chatbubbles-outline" size={21} color={c.onAccent} />
        <Body style={{ color: c.onAccent, fontWeight: '600' }}>
          Butuh bantuan?
        </Body>
      </Pressable>
    </View>
  );
}
export function EventScreen() {
  const { id } = useLocalSearchParams();
  const { data, update } = useDemo();
  const c = useTheme();
  const [error, setError] = useState('');
  if (!data) return <Loading />;
  const event = data.events.find((item) => item.id === id);
  if (!event)
    return (
      <Screen>
        <Empty title="Acara tidak ditemukan" />
        <Button onPress={() => router.back()}>Kembali</Button>
      </Screen>
    );
  const sessions = data.sessions
    .filter((session) => session.eventId === id)
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  return (
    <Screen>
      <View style={{ gap: 10 }}>
        <Heading>{event.name}</Heading>
        <Muted>
          {eventDate(event.startsAt, event.timeZone)} ·{' '}
          {eventTime(event.startsAt, event.timeZone)}{' '}
          {event.timeZone === 'Asia/Jakarta'
            ? 'WIB'
            : event.timeZone === 'Asia/Makassar'
              ? 'WITA'
              : 'WIT'}
        </Muted>
        <View style={s.row}>
          <Ionicons name="location-outline" color={c.ink} size={20} />
          <Body>
            {event.venueName}, {event.city}
          </Body>
        </View>
      </View>
      <Notice>Pemesanan menggunakan Midtrans Sandbox.</Notice>
      {!!error && <Notice error>{error}</Notice>}
      {data.changes
        .filter((change) => change.eventId === id)
        .map((change) => (
          <Notice key={change.id}>
            {change.message}
            {change.startsAt
              ? ` · ${eventTime(change.startsAt, event.timeZone)}`
              : ''}
          </Notice>
        ))}
      <Body>{event.description}</Body>
      <Heading small>Fasilitas aksesibilitas</Heading>
      <Panel>
        {ACCESSIBILITY.map((feature) => (
          <View key={feature.id} style={{ gap: 4, paddingVertical: 6 }}>
            <View style={s.row}>
              <Ionicons
                name={featureIcons[feature.id]}
                color={c.ink}
                size={21}
              />
              <Body style={{ flex: 1, fontWeight: '600' }}>
                {feature.label}
              </Body>
              <Ionicons
                name={
                  event.accessibility[feature.id]?.available
                    ? 'checkmark-circle-outline'
                    : 'close-circle-outline'
                }
                size={21}
                color={c.ink}
              />
            </View>
            <Muted>
              {event.accessibility[feature.id]?.available
                ? 'Tersedia'
                : 'Tidak tersedia'}
              {event.accessibility[feature.id]?.note
                ? ` · ${event.accessibility[feature.id].note}`
                : ''}
            </Muted>
          </View>
        ))}
      </Panel>
      <Heading small>Lokasi & denah</Heading>
      <Panel>
        <Body style={{ fontWeight: '600' }}>{event.venueName}</Body>
        <Muted>{event.address}</Muted>
        <Button
          secondary
          icon="map-outline"
          onPress={() => router.push(`/map/${id}`)}
        >
          Lihat denah lokasi
        </Button>
        <Muted>Denah area statis, bukan petunjuk arah langsung.</Muted>
      </Panel>
      <Heading small>Jadwal acara</Heading>
      {sessions.map((session) => (
        <Panel key={session.id}>
          <View style={s.row}>
            <Ionicons name="time-outline" size={20} color={c.ink} />
            <Body style={{ fontWeight: '600' }}>
              {eventTime(session.startsAt, event.timeZone)}–
              {eventTime(session.endsAt, event.timeZone)}
            </Body>
          </View>
          <Body style={{ fontWeight: '600' }}>{session.name}</Body>
          <Button
            secondary
            icon="location-outline"
            onPress={() =>
              router.push({
                pathname: '/map/[id]',
                params: { id, area: session.areaId },
              })
            }
          >
            {data.areas.find((area) => area.id === session.areaId)?.name ||
              'Lihat area'}
          </Button>
        </Panel>
      ))}
      <Panel>
        <Heading small>Tiket Regular</Heading>
        <View style={s.between}>
          <Muted>Harga tiket</Muted>
          <Body>{money(event.price)}</Body>
        </View>
        <View style={s.between}>
          <Muted>Biaya layanan</Muted>
          <Body>{money(event.serviceFee)}</Body>
        </View>
        <View style={s.between}>
          <Body style={{ fontWeight: '700' }}>Total per tiket</Body>
          <Heading small>{money(event.price + event.serviceFee)}</Heading>
        </View>
        <Button
          icon="ticket-outline"
          disabled={
            event.status !== 'Published' ||
            Date.parse(event.endsAt) <= Date.now()
          }
          onPress={() => router.push(`/checkout/${id}`)}
        >
          Pesan tiket
        </Button>
      </Panel>
      <Button
        secondary
        icon={data.wishlist.includes(id) ? 'bookmark' : 'bookmark-outline'}
        onPress={async () => {
          try {
            await update((current) => ({
              ...current,
              wishlist: current.wishlist.includes(id)
                ? current.wishlist.filter((x) => x !== id)
                : [...current.wishlist, id],
            }));
          } catch (e) {
            setError(e.message);
          }
        }}
      >
        {data.wishlist.includes(id) ? 'Hapus dari tersimpan' : 'Simpan acara'}
      </Button>
    </Screen>
  );
}
