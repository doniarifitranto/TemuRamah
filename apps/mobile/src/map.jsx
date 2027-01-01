import React, { useState } from 'react';
import { View, Pressable } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Svg, {
  Defs,
  Pattern,
  Path,
  Rect,
  G,
  Text as SvgText,
  Circle,
  Image as SvgImage,
} from 'react-native-svg';
import { AREA_TYPES, FACILITY_CATEGORIES, eventFacilities } from '@temuramah/shared';
import { useDemo } from './store';
import { PageHeader } from './page-header';
import {
  Screen,
  Heading,
  Body,
  Muted,
  Button,
  Panel,
  Notice,
  Chip,
  Loading,
  Empty,
  useTheme,
  s,
} from './ui';
const icons = {
  registration: 'ticket-outline',
  main: 'musical-notes-outline',
  quiet: 'volume-low-outline',
  'accessible-restroom': 'accessibility-outline',
  priority: 'people-outline',
  food: 'restaurant-outline',
};
export default function MapScreen() {
  const { id, area: initialArea } = useLocalSearchParams();
  const { data } = useDemo();
  const c = useTheme();
  const [filter, setFilter] = useState('all'),
    [selected, setSelected] = useState(initialArea || null),
    [highContrast, setHighContrast] = useState(true);
  if (!data) return <Loading />;
  const event = data.events.find((item) => item.id === id);
  const areas = data.areas.filter((area) => area.eventId === id);
  const facilities = event ? eventFacilities(event, areas) : [];
  const visible = areas.filter(
    (area) =>
      filter === 'all' ||
      (filter === 'accessible' && area.accessible) ||
      (filter === 'quiet' && area.type === 'quiet'),
  );
  const area = areas.find((item) => item.id === selected);
  return (
    <Screen>
      <PageHeader title="Denah lokasi" subtitle={event?.venueName} />
      <Notice>
        Denah area statis. Tidak menunjukkan posisi Anda atau petunjuk arah
        langsung.
      </Notice>
      <View style={s.wrap}>
        {[
          ['all', 'Semua'],
          ['accessible', 'Aksesibel'],
          ['quiet', 'Area tenang'],
        ].map(([value, label]) => (
          <Chip
            key={value}
            label={label}
            selected={filter === value}
            onPress={() => {
              setFilter(value);
              setSelected(null);
            }}
          />
        ))}
      </View>
      <Chip
        label="Kontras denah tinggi"
        selected={highContrast}
        onPress={() => setHighContrast(!highContrast)}
      />
      <View
        style={{
          backgroundColor: highContrast ? '#12384c' : '#eaf4fa',
          borderRadius: 10,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: c.line,
          aspectRatio: 1.3,
        }}
      >
        <Svg width="100%" height="100%" viewBox="-40 -30 1080 760">
          <Defs>
            {AREA_TYPES.map((type, i) => (
              <Pattern
                key={type.id}
                id={`p${i}`}
                width={20}
                height={20}
                patternUnits="userSpaceOnUse"
              >
                {i % 4 === 0 && <Path d="M0 0L20 20M-5 15L5 25M15 -5L25 5" stroke="#52626b" strokeWidth={highContrast ? 3 : 2} />}
                {i % 4 === 1 && <Path d="M0 5H20M0 15H20" stroke="#52626b" strokeWidth={highContrast ? 3 : 2} />}
                {i % 4 === 2 && <Circle cx={10} cy={10} r={highContrast ? 4 : 3} fill="#52626b" />}
                {i % 4 === 3 && <Path d="M5 0V20M15 0V20" stroke="#52626b" strokeWidth={highContrast ? 3 : 2} />}
              </Pattern>
            ))}
          </Defs>
          {event?.mapImageUrl && (
            <SvgImage
              href={{ uri: event.mapImageUrl }}
              x={0}
              y={0}
              width={1000}
              height={700}
              preserveAspectRatio="xMidYMid meet"
              opacity={highContrast ? 0.45 : 1}
            />
          )}
          {visible.map((item) => {
            const typeIndex = AREA_TYPES.findIndex(
              (type) => type.id === item.type,
            );
            const number = areas.findIndex((x) => x.id === item.id) + 1;
            const g = item.geometry;
            return (
              <G
                key={item.id}
                onPress={() => setSelected(item.id)}
                accessible
                accessibilityRole="button"
                accessibilityLabel={`${number}. ${item.name}`}
              >
                <Rect
                  x={g.x * 1000}
                  y={g.y * 700}
                  width={g.width * 1000}
                  height={g.height * 700}
                  rx={8}
                  fill={
                    selected === item.id
                      ? highContrast
                        ? '#12384c'
                        : '#eaf4fa'
                      : '#ffffff'
                  }
                  fillOpacity={event?.mapImageUrl ? selected === item.id ? 0.92 : 0.84 : 1}
                  stroke="#20262b"
                  strokeWidth={selected === item.id ? 5 : 2}
                />
                <Rect
                  x={g.x * 1000}
                  y={g.y * 700}
                  width={g.width * 1000}
                  height={g.height * 700}
                  fill={`url(#p${typeIndex})`}
                />
                <SvgText
                  x={(g.x + g.width / 2) * 1000}
                  y={(g.y + g.height / 2) * 700 + 10}
                  textAnchor="middle"
                  fontSize={40}
                  fontWeight="700"
                  fill={
                    selected === item.id && highContrast ? '#ffffff' : '#20262b'
                  }
                >
                  {number}
                </SvgText>
                {g.width > 0.14 && <SvgText x={(g.x + g.width / 2) * 1000} y={(g.y + g.height / 2) * 700 + 40} textAnchor="middle" fontSize={21} fontWeight="600" fill={selected === item.id && highContrast ? '#ffffff' : '#20262b'}>{item.name.length > 19 ? `${item.name.slice(0, 17)}…` : item.name}</SvgText>}
              </G>
            );
          })}
        </Svg>
      </View>
      <Muted>
        Nomor dan pola membedakan area tanpa mengandalkan warna. Pilih area pada
        denah atau daftar di bawah.
      </Muted>
      {!visible.length && <Empty title="Tidak ada area sesuai filter" />}
      {visible.map((item) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Pilih ${item.name}`}
          key={item.id}
          onPress={() => setSelected(item.id)}
          style={{
            minHeight: 56,
            padding: 14,
            borderWidth: 1,
            borderColor: c.line,
            borderRadius: 8,
            backgroundColor: selected === item.id ? c.soft : c.surface,
            flexDirection: 'row',
            gap: 12,
            alignItems: 'center',
          }}
        >
          <Body style={{ fontWeight: '700', width: 22 }}>
            {areas.findIndex((x) => x.id === item.id) + 1}
          </Body>
          <Ionicons
            name={icons[item.type] || 'location-outline'}
            size={22}
            color={c.ink}
          />
          <Body style={{ flex: 1 }}>{item.name}</Body>
          {selected === item.id && (
            <Ionicons name="checkmark" size={20} color={c.ink} />
          )}
        </Pressable>
      ))}
      {area && (
        <Panel>
          <Heading small>{area.name}</Heading>
          <Muted>
            {AREA_TYPES.find((type) => type.id === area.type)?.label}
          </Muted>
          <View style={s.row}>
            <Ionicons name="time-outline" color={c.ink} size={20} />
            <Body>{area.openingHours || 'Jam operasional belum diisi'}</Body>
          </View>
          <Body>
            {area.accessible
              ? 'Dapat diakses tanpa tangga'
              : 'Akses tanpa tangga belum tersedia'}
          </Body>
          {FACILITY_CATEGORIES.map((category) => {
            const items = (area.facilities || []).map((id) => facilities.find((facility) => facility.id === id)).filter((facility) => facility?.category === category.id);
            return items.length ? <View key={category.id} style={{ gap: 4 }}>
              <Muted style={{ fontWeight: '700' }}>{category.label}</Muted>
              {items.map((facility) => <Body key={facility.id}>• {facility.name}</Body>)}
            </View> : null;
          })}
        </Panel>
      )}
      <Button
        icon="chatbubbles-outline"
        onPress={() => router.push('/communication')}
      >
        Kartu komunikasi
      </Button>
    </Screen>
  );
}
