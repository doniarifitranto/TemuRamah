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
import { Reveal, Touch } from './motion';
import EventCover from './EventCover';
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
  const ended = Date.parse(event.endsAt) <= Date.now();
  return (
    <Panel style={{ padding: 0, overflow: 'hidden' }}>
      <Touch
        accessibilityRole="button"
        accessibilityLabel={`Lihat ${event.name}, ${eventDate(event.startsAt, event.timeZone)}, ${event.venueName}, ${event.city}, ${money(event.price)}${ended ? ', selesai' : ''}. ${ACCESSIBILITY.filter((feature) => event.accessibility[feature.id]?.available).map((feature) => feature.label).join(', ')}`}
        onPress={() => router.push(`/events/${event.id}`)}
      >
        <EventCover event={event} height={220} />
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
            <Body style={{ color: c.ground, fontSize: 14 }}>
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
            <Body style={{ color: c.ground, fontSize: 14, marginTop: 6 }}>
              {event.city} · {eventTime(event.startsAt, event.timeZone)}
            </Body>
          </View>
          <Ionicons name="arrow-forward" size={21} color={c.ground} />
        </View>
      </Touch>
      <View style={{ padding: 18, gap: 14 }}>
        <View style={s.between}>
          <View style={{ flex: 1 }}>
            <Body style={{ fontWeight: '700', fontSize: 18 }}>{ended ? 'Selesai' : money(event.price)}</Body>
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
              <Muted style={{ fontSize: 14 }}>{feature.label}</Muted>
            </View>
          ))}
        </View>
      </View>
    </Panel>
  );
}
export function HomeScreen() {
  const { data, update, error, signedIn } = useDemo();
  const c = useTheme();
  const [search, setSearch] = useState(''),
    [city, setCity] = useState(''),
    [date, setDate] = useState(''),
    [features, setFeatures] = useState([]),
    [savedOnly, setSavedOnly] = useState(false),
    [filtersOpen, setFiltersOpen] = useState(false),
    [problem, setProblem] = useState('');
  if (!data) return <Loading top />;
  const now = Date.now();
  const availableEvents = data.events.filter((event) => Date.parse(event.endsAt) > now);
  const events = filterEvents(availableEvents, {
    search,
    city,
    date,
    features,
  }).filter((event) => !savedOnly || data.wishlist.includes(event.id));
  const upcoming = events;
  const savedEvents = availableEvents.filter((event) => event.status === 'Published' && data.wishlist.includes(event.id));
  const activeTickets = data.tickets.filter((ticket) => ticket.status === 'Valid' && Date.parse(data.events.find((event) => event.id === ticket.eventId)?.endsAt) > Date.now());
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
      <Screen top tab>
        <Reveal style={[s.between, { paddingTop: 8, paddingBottom: 4 }]}>
          <View>
            <Muted>SELAMAT DATANG DI</Muted>
            <Heading>TemuRamah</Heading>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Buka profil" onPress={() => router.push('/(tabs)/profile')} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="person-outline" size={23} color={c.ink} />
          </Pressable>
        </Reveal>
        <Input icon="search-outline" placeholder="Cari acara atau kota" value={search} onChangeText={setSearch} returnKeyType="search" accessibilityLabel="Cari acara atau kota" style={{ borderWidth: 0, borderRadius: 14 }} />
        {!!(error || problem) && <Notice error>{error || problem}</Notice>}
        <View style={s.between}>
          <Heading small>Acara mendatang</Heading>
          <Pressable accessibilityRole="button" onPress={() => setFiltersOpen(true)} style={{ minHeight: 48, justifyContent: 'center' }}><Body style={{ fontWeight: '700', textDecorationLine: 'underline' }}>Filter</Body></Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingBottom: 6 }}>
          {upcoming.slice(0, 6).map((event, index) => (
            <Reveal key={event.id} delay={Math.min(index * 55, 220)}>
              <Touch accessibilityRole="button" accessibilityLabel={`Lihat ${event.name}, ${eventDate(event.startsAt, event.timeZone)}, ${event.city}`} onPress={() => router.push(`/events/${event.id}`)} style={{ width: 168, backgroundColor: c.surface, borderRadius: 16, overflow: 'hidden' }}>
                <EventCover event={event} index={index} height={106} />
                <View style={{ padding: 13, gap: 5, minHeight: 103 }}><Body numberOfLines={2} style={{ fontWeight: '700', lineHeight: 21 }}>{event.name}</Body><Muted numberOfLines={1}>{event.city} · {eventTime(event.startsAt, event.timeZone)}</Muted><Body style={{ fontWeight: '700' }}>{money(event.price)}</Body></View>
              </Touch>
            </Reveal>
          ))}
        </ScrollView>
        {!upcoming.length && <Empty title="Belum ada acara mendatang">Coba cari acara lain atau periksa kembali nanti.</Empty>}
        {signedIn && <>
          <View style={s.between}><Heading small>Acara tersimpan</Heading><Pressable accessibilityRole="button" onPress={() => setSavedOnly(true)}><Body style={{ fontWeight: '700', textDecorationLine: 'underline' }}>Lihat semua</Body></Pressable></View>
          {savedEvents.length ? savedEvents.slice(0, 1).map((event) => <EventCard key={event.id} event={event} saved onSave={() => save(event.id)} />) : <Muted>Simpan acara yang ingin Anda kunjungi.</Muted>}
          <View style={s.between}><Heading small>Tiket aktif</Heading><Pressable accessibilityRole="button" onPress={() => router.push('/(tabs)/tickets')}><Body style={{ fontWeight: '700', textDecorationLine: 'underline' }}>Lihat semua</Body></Pressable></View>
          {activeTickets.length ? activeTickets.slice(0, 1).map((ticket) => <Pressable key={ticket.id} accessibilityRole="button" onPress={() => router.push(`/tickets/${ticket.id}`)} style={{ backgroundColor: c.surface, borderRadius: 16, borderWidth: 1, borderColor: c.line, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}><Ionicons name="ticket-outline" size={28} color={c.ink} /><View style={{ flex: 1 }}><Body style={{ fontWeight: '700' }}>{data.events.find((event) => event.id === ticket.eventId)?.name}</Body><Muted>Lihat tiket dan kode QR</Muted></View><Ionicons name="arrow-forward" size={20} color={c.ink} /></Pressable>) : <Muted>Tiket mendatang akan muncul di sini.</Muted>}
        </>}
        <Button secondary icon="options-outline" onPress={() => setFiltersOpen(!filtersOpen)}>{filtersOpen ? 'Tutup filter' : 'Filter acara'}</Button>
        {filtersOpen && <Panel>
        <View style={s.wrap}>
          {['', ...new Set(availableEvents.filter((event) => event.status === 'Published').map((event) => event.city).filter(Boolean))].map((value) => (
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
        </Panel>}
        <View style={s.between}>
          <Heading small>
            {savedOnly ? 'Acara tersimpan' : 'Acara tersedia'}
          </Heading>
          <Chip
            label="Tersimpan"
            selected={savedOnly}
            onPress={() => setSavedOnly(!savedOnly)}
            icon="bookmark-outline"
          />
        </View>
        {events.length ? (
          events.map((event, index) => (
            <Reveal key={event.id} delay={Math.min(index * 45, 180)}><EventCard
              key={event.id}
              event={event}
              saved={data.wishlist.includes(event.id)}
              onSave={() => save(event.id)}
            /></Reveal>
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
      </Screen>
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
  const ended = Date.parse(event.endsAt) <= Date.now();
  return (
    <Screen scroll={false}>
      <ScrollView contentContainerStyle={{ paddingBottom: 28 }}>
      <EventCover event={event} height={240} />
      <View style={{ padding: 20, gap: 20, width: '100%', maxWidth: 840, alignSelf: 'center' }}>
      <View style={{ gap: 10 }}>
        <Muted style={{ fontWeight: '700', letterSpacing: 1 }}>ACARA · {event.category || 'UMUM'}</Muted>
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
        <Body style={{ fontSize: 19, fontWeight: '700' }}>{money(event.price)} <Muted>/ tiket</Muted></Body>
      </View>
      {ended && <Notice>Acara telah berakhir. Pemesanan tiket ditutup.</Notice>}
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
      </View>
      </ScrollView>
      <View style={{ backgroundColor: c.surface, borderTopWidth: 1, borderTopColor: c.line, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 10, gap: 8 }}>
        <View style={s.between}>
          <View><Muted>Total per tiket</Muted><Body style={{ fontSize: 19, fontWeight: '700' }}>{money(event.price + event.serviceFee)}</Body></View>
          <Muted>Termasuk biaya layanan</Muted>
        </View>
        <Button dark icon="ticket-outline" disabled={event.status !== 'Published' || ended} onPress={() => router.push(`/checkout/${id}`)}>
          {ended ? 'Acara telah berakhir' : 'Pesan tiket'}
        </Button>
      </View>
    </Screen>
  );
}
