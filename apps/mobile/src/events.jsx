import React, { useRef, useState } from 'react';
import { View, Pressable, ScrollView, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  FACILITY_CATEGORIES,
  eventFacilities,
  filterEvents,
  money,
  eventDate,
  eventTime,
} from '@temuramah/shared';
import { useDemo } from './store';
import { groupTicketsByOrder } from './ticket-groups';
import { Reveal, Touch } from './motion';
import EventCover from './EventCover';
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
export function EventCard({ event, saved, onSave, index = 0, last = false }) {
  const c = useTheme();
  const total = event.price + (event.serviceFee || 0);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: last ? 0 : 1, borderBottomColor: c.line }}>
      <Touch
        accessibilityRole="button"
        accessibilityLabel={`Lihat ${event.name}, ${eventDate(event.startsAt, event.timeZone)}, ${event.city}, total ${money(total)} per tiket`}
        onPress={() => router.push(`/events/${event.id}`)}
        style={{ flex: 1, minWidth: 0, minHeight: 112, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}
      >
        <View style={{ width: 88, height: 88, borderRadius: 12, overflow: 'hidden', backgroundColor: c.accentSurface }}>
          <EventCover event={event} index={index} height={88} fit="cover" />
        </View>
        <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
          <Muted numberOfLines={1}>{eventDate(event.startsAt, event.timeZone)} · {event.city}</Muted>
          <Body numberOfLines={2} style={{ color: c.ink, fontSize: 16, lineHeight: 21, fontWeight: '700' }}>{event.name}</Body>
          <Body numberOfLines={1} style={{ color: c.accent, fontSize: 13, fontWeight: '700' }}>Total {money(total)} / tiket</Body>
        </View>
      </Touch>
      <Pressable accessibilityRole="button" accessibilityLabel={saved ? `Hapus ${event.name} dari tersimpan` : `Simpan ${event.name}`} onPress={onSave} style={{ minWidth: 48, minHeight: 48, marginRight: 8, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={22} color={saved ? c.accent : c.muted} />
      </Pressable>
    </View>
  );
}

function EventList({ events, wishlist, onSave }) {
  return <Panel style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
    {events.map((event, index) => <EventCard key={event.id} event={event} index={index} last={index === events.length - 1} saved={wishlist.includes(event.id)} onSave={() => onSave(event.id)} />)}
  </Panel>;
}

function FeaturedEventCard({ event, index, width }) {
  const c = useTheme();
  return <Touch
    accessibilityRole="button"
    accessibilityLabel={`Lihat ${event.name}, ${eventDate(event.startsAt, event.timeZone)}, ${event.city}`}
    onPress={() => router.push(`/events/${event.id}`)}
    style={{ width, backgroundColor: c.surface, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: c.line }}
  >
    <EventCover event={event} index={index} height={184} fit="cover" />
    <View style={{ padding: 15, gap: 5, minHeight: 96 }}>
      <Muted numberOfLines={1}>{eventDate(event.startsAt, event.timeZone)} · {event.city}</Muted>
      <Body numberOfLines={2} style={{ fontWeight: '700', lineHeight: 21 }}>{event.name}</Body>
      <Body style={{ color: c.accent, fontSize: 13, fontWeight: '700' }}>{money(event.price)} / tiket</Body>
    </View>
  </Touch>;
}

function categoryIcon(label) {
  const name = label.toLocaleLowerCase('id-ID');
  if (/musik|festival|konser/.test(name)) return 'musical-notes-outline';
  if (/seni|budaya|kreatif/.test(name)) return 'color-palette-outline';
  if (/komunitas|sosial/.test(name)) return 'people-outline';
  if (/olahraga|sport/.test(name)) return 'fitness-outline';
  if (/teknologi|tech/.test(name)) return 'hardware-chip-outline';
  if (/makanan|kuliner/.test(name)) return 'restaurant-outline';
  return 'calendar-outline';
}

function TrendingEventCard({ event, index, width }) {
  const c = useTheme();
  return <Touch
    accessibilityRole="button"
    accessibilityLabel={`Lihat ${event.name}, ${eventDate(event.startsAt, event.timeZone)}`}
    onPress={() => router.push(`/events/${event.id}`)}
    style={{ width, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, borderRadius: 16, overflow: 'hidden' }}
  >
    <EventCover event={event} index={index} height={116} fit="cover" />
    <View style={{ padding: 13, minHeight: 73, gap: 3 }}>
      <Body numberOfLines={2} style={{ fontWeight: '700', fontSize: 14, lineHeight: 19 }}>{event.name}</Body>
      <Muted numberOfLines={1}>{eventDate(event.startsAt, event.timeZone)} · {event.city}</Muted>
    </View>
  </Touch>;
}

export function HomeScreen() {
  const { data, update, error, signedIn, user } = useDemo();
  const c = useTheme();
  const { width } = useWindowDimensions();
  const featuredScroll = useRef(null);
  const [search, setSearch] = useState(''),
    [city, setCity] = useState(''),
    [date, setDate] = useState(''),
    [category, setCategory] = useState(''),
    [features, setFeatures] = useState([]),
    [savedOnly, setSavedOnly] = useState(false),
    [filtersOpen, setFiltersOpen] = useState(false),
    [activeSlide, setActiveSlide] = useState(0),
    [showAll, setShowAll] = useState(false),
    [problem, setProblem] = useState('');
  if (!data) return <Loading top />;
  const now = Date.now();
  const availableEvents = data.events.filter((event) => event.status === 'Published' && Date.parse(event.endsAt) > now);
  const categories = [...new Set(availableEvents.map((event) => event.category).filter(Boolean))];
  const cities = [...new Set(availableEvents.map((event) => event.city).filter(Boolean))];
  const events = filterEvents(availableEvents, {
    search,
    city,
    date,
    features,
  }).filter((event) => (!category || event.category === category) && (!savedOnly || data.wishlist.includes(event.id)));
  const upcoming = events;
  const featuredEvents = upcoming.slice(0, 5);
  const trendingEvents = upcoming.slice(1, 7);
  const contentWidth = Math.max(180, Math.min(width, 840) - 40);
  const featuredWidth = Math.min(480, Math.max(160, contentWidth - 48));
  const featuredStep = featuredWidth + 12;
  const currentSlide = Math.min(activeSlide, Math.max(0, featuredEvents.length - 1));
  const showResults = showAll || Boolean(search || city || date || category || features.length || savedOnly);
  const savedEvents = availableEvents.filter((event) => event.status === 'Published' && data.wishlist.includes(event.id));
  const activeBookings = groupTicketsByOrder(data.tickets, data.events, now).filter((booking) => booking.upcoming);
  const toggle = (id) =>
    setFeatures((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );
  function resetBrowse() {
    setSearch('');
    setCity('');
    setDate('');
    setCategory('');
    setFeatures([]);
    setSavedOnly(false);
    setFiltersOpen(false);
    setShowAll(false);
    setActiveSlide(0);
  }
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
        <Reveal style={[s.between, { paddingTop: 8, paddingBottom: 2, gap: 12 }]}>
          <View style={{ flex: 1 }}>
            <PageHeader title="Jelajah acara" subtitle={new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())} />
          </View>
          <NotificationBell />
          <Pressable accessibilityRole="button" accessibilityLabel="Buka profil" onPress={() => router.push('/(tabs)/profile')} style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: c.accentSurface, alignItems: 'center', justifyContent: 'center' }}>
            {signedIn ? <Body style={{ color: c.accent, fontSize: 20, fontWeight: '700' }}>{(user?.user_metadata?.full_name || user?.email || 'A').charAt(0).toUpperCase()}</Body> : <Ionicons name="person-outline" size={23} color={c.accent} />}
          </Pressable>
        </Reveal>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1 }}><Input icon="search-outline" placeholder="Cari acara atau kota" value={search} onChangeText={(value) => { setSearch(value); setActiveSlide(0); }} returnKeyType="search" accessibilityLabel="Cari acara atau kota" style={{ borderWidth: 0, borderRadius: 16, backgroundColor: c.surface }} /></View>
          <Pressable accessibilityRole="button" accessibilityLabel="Filter acara" onPress={() => setFiltersOpen((open) => !open)} style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="options-outline" size={23} color={c.onAccent} />
          </Pressable>
        </View>
        {!!(error || problem) && <Notice error>{error || problem}</Notice>}
        {filtersOpen && <Panel>
          <Heading small>Filter acara</Heading>
          <View style={s.wrap}>
            {['', ...cities].map((value) => <Chip key={value} label={value || 'Semua kota'} selected={city === value} onPress={() => { setCity(value); setActiveSlide(0); }} />)}
          </View>
          <Input label="Tanggal acara (YYYY-MM-DD, opsional)" placeholder="YYYY-MM-DD" value={date} onChangeText={(value) => { setDate(value); setActiveSlide(0); }} keyboardType="numbers-and-punctuation" maxLength={10} />
          <Heading small>Akses yang Anda butuhkan</Heading>
          <View style={s.wrap}>
            {[
              ['wheelchair', 'Kursi roda'],
              ['language', 'Isyarat / teks'],
              ['quiet', 'Area tenang'],
              ['restroom', 'Toilet aksesibel'],
            ].map(([id, label]) => <Chip key={id} label={label} selected={features.includes(id)} onPress={() => { toggle(id); setActiveSlide(0); }} icon={featureIcons[id] || 'chatbox-outline'} />)}
          </View>
        </Panel>}
        {!showResults && <>
        {!!featuredEvents.length && <>
          <View style={{ gap: 0 }}>
          <ScrollView
            key={`${search}|${city}|${date}|${category}|${features.join(',')}|${savedOnly}`}
            ref={featuredScroll}
            horizontal
            accessibilityLabel="Acara pilihan"
            showsHorizontalScrollIndicator={false}
            decelerationRate="fast"
            snapToInterval={featuredStep}
            snapToAlignment="start"
            onMomentumScrollEnd={(e) => setActiveSlide(Math.max(0, Math.min(featuredEvents.length - 1, Math.round(e.nativeEvent.contentOffset.x / featuredStep))))}
            contentContainerStyle={{ gap: 12, paddingHorizontal: (contentWidth - featuredWidth) / 2, paddingBottom: 3 }}
          >
            {featuredEvents.map((event, index) => <FeaturedEventCard key={event.id} event={event} index={index} width={featuredWidth} />)}
          </ScrollView>
          {featuredEvents.length > 1 && <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
            {featuredEvents.map((event, index) => <Pressable key={event.id} accessibilityRole="button" accessibilityLabel={`Tampilkan acara pilihan ${index + 1}: ${event.name}`} accessibilityState={{ selected: currentSlide === index }} onPress={() => { setActiveSlide(index); featuredScroll.current?.scrollTo({ x: index * featuredStep, animated: true }); }} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: currentSlide === index ? 20 : 7, height: 7, borderRadius: 7, backgroundColor: currentSlide === index ? c.accent : c.line }} />
            </Pressable>)}
          </View>}
          </View>
        </>}
        {!upcoming.length && <Empty title="Belum ada acara mendatang">Coba cari acara lain atau periksa kembali nanti.</Empty>}
        {!!categories.length && <>
          <View style={s.between}><Heading small>Kategori</Heading><Pressable accessibilityRole="button" onPress={() => { setCategory(''); setShowAll(true); setActiveSlide(0); }} style={{ minHeight: 48, justifyContent: 'center' }}><Body style={{ color: c.accent, fontWeight: '700' }}>Lihat semua</Body></Pressable></View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingBottom: 3 }}>
            {categories.map((value) => <Pressable key={value} accessibilityRole="button" accessibilityLabel={`Kategori ${value}`} accessibilityState={{ selected: category === value }} onPress={() => { setCategory(category === value ? '' : value); setActiveSlide(0); }} style={{ width: 76, minHeight: 91, alignItems: 'center', gap: 7 }}>
              <View style={{ width: 52, height: 52, borderRadius: 12, backgroundColor: category === value ? c.accentSurface : c.surface, borderWidth: 1, borderColor: category === value ? c.accent : c.line, alignItems: 'center', justifyContent: 'center' }}><Ionicons name={categoryIcon(value)} size={25} color={category === value ? c.accent : c.ink} /></View>
              <Body numberOfLines={2} style={{ textAlign: 'center', color: category === value ? c.accent : c.ink, fontSize: 12, lineHeight: 16, fontWeight: category === value ? '700' : '500' }}>{value}</Body>
            </Pressable>)}
          </ScrollView>
        </>}
        {!!trendingEvents.length && <>
          <View style={s.between}><Heading small>Acara lainnya</Heading><Pressable accessibilityRole="button" onPress={() => setShowAll(true)} style={{ minHeight: 48, justifyContent: 'center' }}><Body style={{ color: c.accent, fontWeight: '700' }}>Lihat semua</Body></Pressable></View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingBottom: 4 }}>
            {trendingEvents.map((event, index) => <TrendingEventCard key={event.id} event={event} index={index + 1} width={Math.min(240, Math.max(168, contentWidth - 96))} />)}
          </ScrollView>
        </>}
        {signedIn && (savedEvents.length > 0 || activeBookings.length > 0) && <>
          {!!savedEvents.length && <>
          <View style={s.between}><Heading small>Acara tersimpan</Heading><Pressable accessibilityRole="button" onPress={() => setSavedOnly(true)} style={{ minHeight: 48, justifyContent: 'center' }}><Body style={{ color: c.accent, fontWeight: '700' }}>Lihat semua ({savedEvents.length})</Body></Pressable></View>
          <EventList events={savedEvents.slice(0, 2)} wishlist={data.wishlist} onSave={save} />
          </>}
          {!!activeBookings.length && <>
          <View style={s.between}><Heading small>Tiket aktif</Heading><Pressable accessibilityRole="button" onPress={() => router.push('/(tabs)/tickets')}><Body style={{ fontWeight: '700', textDecorationLine: 'underline' }}>Lihat semua</Body></Pressable></View>
          {activeBookings.slice(0, 1).map((booking) => <Pressable key={booking.id} accessibilityRole="button" onPress={() => router.push(`/tickets/${booking.tickets[0].id}`)} style={{ backgroundColor: c.surface, borderRadius: 16, borderWidth: 1, borderColor: c.line, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}><Ionicons name="ticket-outline" size={28} color={c.ink} /><View style={{ flex: 1 }}><Body style={{ fontWeight: '700' }}>{booking.event?.name}</Body><Muted>{booking.tickets.length} tiket · Lihat kode QR</Muted></View><Ionicons name="arrow-forward" size={20} color={c.ink} /></Pressable>)}
          </>}
        </>}
        {!!events.length && <Button secondary onPress={() => setShowAll(true)}>Lihat semua acara</Button>}
        </>}
        {showResults && <>
          <View style={s.between}>
            <View style={{ flex: 1, gap: 2 }}>
              <Heading small>{savedOnly ? 'Acara tersimpan' : category || (search ? 'Hasil pencarian' : 'Semua acara')}</Heading>
              <Muted>{events.length} acara</Muted>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Kembali ke Jelajah" onPress={resetBrowse} style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Ionicons name="arrow-back" size={17} color={c.accent} />
              <Body style={{ color: c.accent, fontWeight: '700' }}>Kembali</Body>
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Chip label="Tersimpan" selected={savedOnly} onPress={() => { setSavedOnly(!savedOnly); setActiveSlide(0); }} icon="bookmark-outline" /></View>
          {events.length ? <Reveal><EventList events={events} wishlist={data.wishlist} onSave={save} /></Reveal> : <Empty title="Belum ada yang cocok">Coba kurangi filter atau cari kota lain.</Empty>}
        </>}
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
  const facilities = eventFacilities(event, data.areas);
  return (
    <Screen scroll={false}>
      <ScrollView contentContainerStyle={{ paddingBottom: 28 }}>
      <EventCover event={event} height={240} />
      <View style={{ padding: 20, gap: 20, width: '100%', maxWidth: 840, alignSelf: 'center' }}>
      <View style={{ gap: 10 }}>
        <PageHeader title={event.name} subtitle={event.category || 'Acara'} />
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
      <Heading small>Fasilitas</Heading>
      <Panel>
        {FACILITY_CATEGORIES.map((category) => {
          const items = facilities.filter((facility) => facility.category === category.id);
          return items.length ? <View key={category.id} style={{ gap: 8, paddingVertical: 6 }}>
            <Body style={{ fontWeight: '700' }}>{category.label}</Body>
            {items.map((facility) => <View key={facility.id} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
              <Ionicons name="checkmark-circle-outline" color={c.accent} size={19} />
              <View style={{ flex: 1 }}><Body>{facility.name}</Body>{!!facility.note && <Muted>{facility.note}</Muted>}</View>
            </View>)}
          </View> : null;
        })}
        {!facilities.length && <Muted>Informasi fasilitas belum ditambahkan penyelenggara.</Muted>}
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
