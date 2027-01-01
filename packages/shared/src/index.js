export const ACCESSIBILITY = [
  {
    id: 'wheelchair',
    label: 'Akses kursi roda',
    criterion:
      'Jalur tanpa anak tangga menghubungkan pintu masuk, area utama, registrasi, dan toilet aksesibel.',
  },
  {
    id: 'interpreter',
    label: 'Juru bahasa isyarat',
    criterion:
      'Juru bahasa isyarat telah dipesan. Sebutkan sesi yang didukung pada catatan.',
  },
  {
    id: 'captioning',
    label: 'Teks / takarir',
    criterion:
      'Konten lisan tersedia dalam teks. Sebutkan sesi yang didukung pada catatan.',
  },
  {
    id: 'quiet',
    label: 'Area tenang',
    criterion:
      'Ruang dengan kebisingan lebih rendah tersedia selama acara dan ditandai pada denah.',
  },
  {
    id: 'restroom',
    label: 'Toilet aksesibel',
    criterion:
      'Toilet tanpa anak tangga dan dengan ruang kursi roda tersedia pada denah.',
  },
  {
    id: 'visual',
    label: 'Pengumuman visual',
    criterion:
      'Pengumuman dan peringatan darurat disampaikan secara visual, bukan hanya suara.',
  },
];
export const NEEDS = [
  { id: 'text', label: 'Komunikasi melalui teks' },
  { id: 'wheelchair', label: 'Ruang kursi roda' },
  { id: 'priority', label: 'Tempat duduk prioritas' },
  { id: 'assistance', label: 'Bantuan petugas' },
  { id: 'interpreter', label: 'Juru bahasa isyarat' },
  { id: 'captioning', label: 'Teks / takarir' },
  { id: 'companion', label: 'Pendamping' },
];
export const AREA_TYPES = [
  ['registration', 'Registrasi'],
  ['main', 'Panggung utama'],
  ['seating', 'Tempat duduk'],
  ['priority', 'Tempat duduk prioritas'],
  ['restroom', 'Toilet'],
  ['accessible-restroom', 'Toilet aksesibel'],
  ['quiet', 'Area tenang'],
  ['food', 'Makanan & minuman'],
  ['first-aid', 'Pertolongan pertama'],
  ['entrance', 'Pintu masuk / keluar'],
  ['other', 'Lainnya'],
].map(([id, label]) => ({ id, label }));
export const FACILITY_CATEGORIES = [
  { id: 'existing', label: 'Fasilitas tempat' },
  { id: 'event', label: 'Fasilitas acara' },
  { id: 'accessible', label: 'Fasilitas aksesibilitas' },
];
const legacyAccessKeys = {
  'Akses tanpa tangga': 'wheelchair',
  'Juru bahasa isyarat': 'interpreter',
  'Titik juru bahasa': 'interpreter',
  'Teks / takarir': 'captioning',
  'Area tenang': 'quiet',
  'Toilet aksesibel': 'restroom',
  'Pengumuman visual': 'visual',
};
export function eventFacilities(event, areas = []) {
  if (Array.isArray(event.facilityCatalog)) return event.facilityCatalog;
  const names = new Set(areas.filter((area) => area.eventId === event.id).flatMap((area) => area.facilities || []));
  for (const feature of ACCESSIBILITY) if (event.accessibility?.[feature.id]?.available) names.add(feature.label);
  return [...names].map((name) => ({
    id: name,
    name,
    category: event.accessibility?.[legacyAccessKeys[name]]?.available ? 'accessible' : 'existing',
    accessibilityKey: event.accessibility?.[legacyAccessKeys[name]]?.available ? legacyAccessKeys[name] : null,
    note: event.accessibility?.[legacyAccessKeys[name]]?.available ? event.accessibility[legacyAccessKeys[name]].note || '' : '',
  }));
}
export function accessibilityFromFacilities(facilities) {
  return Object.fromEntries(ACCESSIBILITY.map((feature) => {
    const matches = facilities.filter((facility) => facility.category === 'accessible' && facility.accessibilityKey === feature.id);
    return [feature.id, {
      available: matches.length > 0,
      note: [...new Set(matches.map((facility) => facility.note?.trim()).filter(Boolean))].join(' · '),
    }];
  }));
}
export const TIME_ZONES = [
  { id: 'Asia/Jakarta', label: 'WIB' },
  { id: 'Asia/Makassar', label: 'WITA' },
  { id: 'Asia/Jayapura', label: 'WIT' },
];
export const EVENT_STATUS = {
  Draft: 'Draf',
  Published: 'Terbit',
  Postponed: 'Ditunda',
  Cancelled: 'Dibatalkan',
  Ended: 'Selesai',
};
export const REQUEST_STATUS = {
  Received: 'Diterima',
  Confirmed: 'Dikonfirmasi',
  "Can't accommodate": 'Belum dapat dipenuhi',
};
export const TICKET_STATUS = {
  Valid: 'Berlaku',
  Used: 'Sudah digunakan',
  Refunded: 'Dikembalikan',
  Cancelled: 'Dibatalkan',
};
export const COMMUNICATION_CARDS = [
  {
    id: 'nonverbal',
    title: 'Saya tidak dapat berbicara',
    message:
      'Saya tidak dapat berbicara. Mohon tulis atau ketik untuk berkomunikasi dengan saya.',
  },
  {
    id: 'deaf',
    title: 'Saya tuli',
    message:
      'Saya tuli. Mohon tulis atau ketik untuk berkomunikasi dengan saya.',
  },
  {
    id: 'toilet',
    title: 'Toilet aksesibel',
    message: 'Permisi, di mana toilet aksesibel?',
  },
  {
    id: 'seat',
    title: 'Butuh tempat duduk',
    message: 'Permisi, saya membutuhkan tempat duduk.',
  },
  {
    id: 'help',
    title: 'Butuh bantuan',
    message: 'Permisi, saya membutuhkan bantuan petugas.',
  },
  { id: 'price', title: 'Tanyakan harga', message: 'Permisi, berapa harganya?' },
  {
    id: 'reply',
    title: 'Mohon tulis jawaban',
    message: 'Mohon tuliskan jawabannya.',
  },
];
export const money = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
export function eventDate(value, timeZone = 'Asia/Jakarta') {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone,
  }).format(new Date(value));
}
export function eventTime(value, timeZone = 'Asia/Jakarta') {
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone,
  }).format(new Date(value));
}
export function orderTotal(price, serviceFee, quantity) {
  if (
    ![price, serviceFee, quantity].every(Number.isSafeInteger) ||
    price < 1 ||
    serviceFee < 0 ||
    quantity < 1 ||
    quantity > 5
  )
    throw new Error(
      'Pilih 1–5 tiket. Harga dan biaya harus bilangan bulat yang valid.',
    );
  const subtotal = price * quantity;
  const fee = serviceFee * quantity;
  if (!Number.isSafeInteger(subtotal + fee))
    throw new Error('Total melebihi batas yang didukung.');
  return { subtotal, fee, total: subtotal + fee, quantity };
}
export function validateEvent(event, areas = [], { publish = false } = {}) {
  const errors = [];
  if (event.facilityCatalog !== undefined) {
    const facilities = event.facilityCatalog;
    const names = new Set();
    const ids = new Set();
    if (!Array.isArray(facilities)) errors.push({ field: 'facilityCatalog', message: 'Daftar fasilitas tidak valid.' });
    else for (const facility of facilities) {
      const name = facility?.name?.trim();
      const normalized = name?.toLocaleLowerCase('id-ID');
      if (!facility?.id || !name || name.length > 80 || !FACILITY_CATEGORIES.some((category) => category.id === facility.category) || (facility.accessibilityKey && (facility.category !== 'accessible' || !ACCESSIBILITY.some((feature) => feature.id === facility.accessibilityKey))) || names.has(normalized) || ids.has(facility.id)) {
        errors.push({ field: 'facilityCatalog', message: 'Periksa nama, kelompok, dan label dukungan fasilitas. Nama tidak boleh sama.' });
        break;
      }
      names.add(normalized);
      ids.add(facility.id);
    }
  }
  for (const [key, label] of [
    ['name', 'Nama acara'],
    ['description', 'Deskripsi'],
    ['city', 'Kota'],
    ['venueName', 'Nama tempat'],
    ['address', 'Alamat'],
  ]) {
    if (typeof event[key] !== 'string' || !event[key].trim())
      errors.push({ field: key, message: `${label} wajib diisi.` });
  }
  if (!Number.isSafeInteger(event.price) || event.price <= 0)
    errors.push({
      field: 'price',
      message: 'Harga harus bilangan bulat di atas 0.',
    });
  if (!Number.isSafeInteger(event.capacity) || event.capacity <= 0)
    errors.push({
      field: 'capacity',
      message: 'Kapasitas harus bilangan bulat di atas 0.',
    });
  if (!TIME_ZONES.some((zone) => zone.id === event.timeZone))
    errors.push({ field: 'timeZone', message: 'Pilih WIB, WITA, atau WIT.' });
  if (
    !Number.isFinite(Date.parse(event.startsAt)) ||
    !Number.isFinite(Date.parse(event.endsAt)) ||
    Date.parse(event.endsAt) <= Date.parse(event.startsAt)
  )
    errors.push({
      field: 'startsAt',
      message: 'Waktu selesai harus setelah waktu mulai.',
    });
  if (publish) {
    for (const feature of ACCESSIBILITY)
      if (typeof event.accessibility?.[feature.id]?.available !== 'boolean')
        errors.push({
          field: 'accessibility',
          message: `Jawab fasilitas ${feature.label}.`,
        });
    if (
      !areas.some(
        (area) => area.eventId === event.id && area.type === 'registration',
      )
    )
      errors.push({
        field: 'map',
        message: 'Tambahkan area Registrasi pada denah.',
      });
  }
  return errors;
}
export function validateArea(area) {
  if (!area.name?.trim() || !AREA_TYPES.some((type) => type.id === area.type))
    return 'Nama dan jenis area wajib diisi.';
  const { x, y, width, height } = area.geometry || {};
  if (
    ![x, y, width, height].every(Number.isFinite) ||
    x < 0 ||
    y < 0 ||
    width <= 0 ||
    height <= 0 ||
    x + width > 1.000001 ||
    y + height > 1.000001
  )
    return 'Area harus berada di dalam denah.';
  return null;
}
export function validateSession(session, event, areas) {
  if (!session.name?.trim()) return 'Nama sesi wajib diisi.';
  const start = Date.parse(session.startsAt),
    end = Date.parse(session.endsAt);
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start >= end ||
    start < Date.parse(event.startsAt) ||
    end > Date.parse(event.endsAt)
  )
    return 'Waktu sesi harus berada dalam waktu acara.';
  if (
    !areas.some(
      (area) => area.id === session.areaId && area.eventId === event.id,
    )
  )
    return 'Pilih area pada denah acara ini.';
  return null;
}
export function filterEvents(
  events,
  { search = '', city = '', date = '', features = [] } = {},
) {
  const query = search.trim().toLocaleLowerCase('id-ID');
  return events.filter((event) => {
    const localDate = new Intl.DateTimeFormat('en-CA', {
      timeZone: event.timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(event.startsAt));
    return (
      event.status === 'Published' &&
      `${event.name} ${event.city}`
        .toLocaleLowerCase('id-ID')
        .includes(query) &&
      (!city || event.city === city) &&
      (!date || localDate === date) &&
      features.every((id) =>
        id === 'language'
          ? event.accessibility.interpreter?.available ||
            event.accessibility.captioning?.available
          : event.accessibility[id]?.available,
      )
    );
  });
}
export function validateNeeds(needs, consent) {
  if (
    !Array.isArray(needs) ||
    needs.some((id) => !NEEDS.some((need) => need.id === id))
  )
    return 'Pilihan kebutuhan tidak valid.';
  if (needs.length && !consent)
    return 'Persetujuan diperlukan untuk membagikan kebutuhan kepada penyelenggara acara ini.';
  return null;
}
// shortcut: demo state only; production check-in must use the atomic database RPC.
export function demoCheckIn(
  tickets,
  code,
  eventId,
  online = true,
  now = new Date().toISOString(),
) {
  if (!online)
    return {
      result: 'Offline',
      message: 'Tidak ada koneksi. Tiket belum diperiksa.',
    };
  const ticket = tickets.find(
    (item) => item.code === code.trim().toUpperCase(),
  );
  if (!ticket) return { result: 'NotFound', message: 'Tiket tidak ditemukan.' };
  if (ticket.eventId !== eventId)
    return { result: 'WrongEvent', message: 'Tiket untuk acara lain.' };
  if (ticket.status === 'Used')
    return { result: 'AlreadyUsed', message: 'Already Used', ticket };
  if (ticket.status !== 'Valid')
    return {
      result: ticket.status,
      message: TICKET_STATUS[ticket.status] || 'Status tidak valid.',
    };
  return {
    result: 'Valid',
    message: 'Check-in berhasil',
    ticket: { ...ticket, status: 'Used', usedAt: now },
  };
}
