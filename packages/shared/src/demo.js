import { ACCESSIBILITY } from './index.js';

const checklist = (unavailable) =>
  Object.fromEntries(
    ACCESSIBILITY.map((feature) => [
      feature.id,
      {
        available: !unavailable.includes(feature.id),
        note:
          feature.id === 'interpreter'
            ? 'Tersedia pada sesi pembukaan dan diskusi.'
            : '',
      },
    ]),
  );
export function createDemoData() {
  const events = [
    {
      id: 'ruang-bersama',
      name: 'Ruang Bersama Festival',
      description:
        'Satu ruang untuk bertemu, berkarya, dan menikmati musik bersama. Temukan pertunjukan, lokakarya kreatif, dan percakapan tentang kota yang lebih inklusif.',
      city: 'Jakarta',
      venueName: 'Taman Ismail Marzuki',
      address: 'Jl. Cikini Raya No. 73, Jakarta Pusat',
      startsAt: '2027-02-20T03:00:00.000Z',
      endsAt: '2027-02-20T14:00:00.000Z',
      timeZone: 'Asia/Jakarta',
      price: 125000,
      serviceFee: 5000,
      capacity: 500,
      status: 'Published',
      accessibility: checklist([]),
      color: '#dcebd8',
      category: 'Festival',
      organizerId: 'demo-organizer',
      ticketCategory: 'Regular',
    },
    {
      id: 'cerita-kota',
      name: 'Cerita Kota: Seni & Kita',
      description:
        'Pameran karya seniman lokal dan lokakarya kolase. Nikmati seni dengan ritme Anda sendiri, ditemani informasi visual di setiap ruang.',
      city: 'Bandung',
      venueName: 'Ruang Dini',
      address: 'Jl. Anggrek No. 46, Bandung',
      startsAt: '2027-03-06T02:00:00.000Z',
      endsAt: '2027-03-06T10:00:00.000Z',
      timeZone: 'Asia/Jakarta',
      price: 75000,
      serviceFee: 5000,
      capacity: 150,
      status: 'Published',
      accessibility: checklist(['interpreter']),
      color: '#eadff2',
      category: 'Seni & budaya',
      organizerId: 'demo-organizer',
      ticketCategory: 'Regular',
    },
    {
      id: 'senja-inklusif',
      name: 'Senja Inklusif',
      description:
        'Pertemuan komunitas dengan musik akustik dan diskusi. Acara ini masih disiapkan oleh penyelenggara.',
      city: 'Yogyakarta',
      venueName: 'Ruang Komunitas',
      address: 'Jl. Kaliurang, Yogyakarta',
      startsAt: '2027-04-10T08:00:00.000Z',
      endsAt: '2027-04-10T13:00:00.000Z',
      timeZone: 'Asia/Jakarta',
      price: 50000,
      serviceFee: 5000,
      capacity: 100,
      status: 'Draft',
      accessibility: {},
      color: '#f3dfc0',
      category: 'Komunitas',
      organizerId: 'demo-organizer',
      ticketCategory: 'Regular',
    },
  ];
  const areas = events
    .filter((event) => event.status === 'Published')
    .flatMap((event) => [
      {
        id: `${event.id}-registration`,
        eventId: event.id,
        name: 'Registrasi',
        type: 'registration',
        accessible: true,
        openingHours: '09.00–21.00',
        facilities: ['Akses tanpa tangga', 'Meja informasi'],
        geometry: { x: 0.05, y: 0.72, width: 0.25, height: 0.2 },
      },
      {
        id: `${event.id}-main`,
        eventId: event.id,
        name: 'Panggung bersama',
        type: 'main',
        accessible: true,
        openingHours: '10.00–21.00',
        facilities: ['Akses tanpa tangga', 'Titik juru bahasa'],
        geometry: { x: 0.3, y: 0.08, width: 0.4, height: 0.32 },
      },
      {
        id: `${event.id}-quiet`,
        eventId: event.id,
        name: 'Ruang tenang',
        type: 'quiet',
        accessible: true,
        openingHours: '10.00–21.00',
        facilities: ['Air minum', 'Pengisian daya'],
        geometry: { x: 0.75, y: 0.48, width: 0.2, height: 0.22 },
      },
      {
        id: `${event.id}-restroom`,
        eventId: event.id,
        name: 'Toilet aksesibel',
        type: 'accessible-restroom',
        accessible: true,
        openingHours: '09.00–21.00',
        facilities: ['Akses tanpa tangga'],
        geometry: { x: 0.05, y: 0.08, width: 0.2, height: 0.2 },
      },
      {
        id: `${event.id}-priority`,
        eventId: event.id,
        name: 'Duduk prioritas',
        type: 'priority',
        accessible: true,
        openingHours: '10.00–21.00',
        facilities: ['Tempat duduk prioritas'],
        geometry: { x: 0.3, y: 0.46, width: 0.4, height: 0.2 },
      },
      {
        id: `${event.id}-food`,
        eventId: event.id,
        name: 'Makan & minum',
        type: 'food',
        accessible: true,
        openingHours: '10.00–20.00',
        facilities: ['Air minum'],
        geometry: { x: 0.4, y: 0.75, width: 0.3, height: 0.18 },
      },
    ]);
  const sessions = events
    .filter((event) => event.status === 'Published')
    .flatMap((event) => [
      {
        id: `${event.id}-opening`,
        eventId: event.id,
        name: 'Pembukaan & temu komunitas',
        startsAt: event.startsAt,
        endsAt: new Date(Date.parse(event.startsAt) + 3600000).toISOString(),
        areaId: `${event.id}-main`,
      },
      {
        id: `${event.id}-talk`,
        eventId: event.id,
        name: 'Percakapan: ruang untuk semua',
        startsAt: new Date(Date.parse(event.startsAt) + 7200000).toISOString(),
        endsAt: new Date(Date.parse(event.startsAt) + 10800000).toISOString(),
        areaId: `${event.id}-main`,
      },
    ]);
  const tickets = Array.from({ length: 8 }, (_, i) => ({
    id: `ticket-${i + 1}`,
    code: `TR-2027-${String(i + 1).padStart(6, '0')}`,
    orderId: `order-${Math.floor(i / 2) + 1}`,
    eventId: i < 6 ? 'ruang-bersama' : 'cerita-kota',
    userId: i < 2 ? 'demo-visitor' : `demo-visitor-${i}`,
    status: i === 2 ? 'Used' : 'Valid',
    usedAt: i === 2 ? '2027-02-20T03:15:00.000Z' : null,
    purchasedAt: '2026-12-21T06:00:00.000Z',
    ticketCategory: 'Regular',
  }));
  const requests = [
    {
      id: 'request-1',
      ticketId: 'ticket-1',
      needs: ['text', 'priority'],
      status: 'Received',
      createdAt: '2026-12-21T06:00:00.000Z',
      updatedAt: '2026-12-21T06:00:00.000Z',
    },
    {
      id: 'request-2',
      ticketId: 'ticket-4',
      needs: ['wheelchair', 'companion'],
      status: 'Received',
      createdAt: '2026-12-20T06:00:00.000Z',
      updatedAt: '2026-12-20T06:00:00.000Z',
    },
    {
      id: 'request-3',
      ticketId: 'ticket-5',
      needs: ['interpreter'],
      status: 'Confirmed',
      createdAt: '2026-12-19T06:00:00.000Z',
      updatedAt: '2026-12-20T06:00:00.000Z',
    },
  ];
  return {
    version: 1,
    events,
    areas,
    sessions,
    tickets,
    requests,
    changes: [],
    wishlist: [],
    profileNeeds: [],
    updatedAt: new Date().toISOString(),
  };
}
