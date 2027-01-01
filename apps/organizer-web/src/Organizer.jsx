'use client';
import { useState } from 'react';
import {
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  LayoutDashboard,
  Accessibility,
  ScanLine,
  Ticket,
  Plus,
  Search,
  LogOut,
  Check,
  Menu,
  HeartHandshake,
  ChevronRight,
  CircleHelp,
  PanelLeftClose,
  PanelLeftOpen,
  Trash2,
  X,
} from 'lucide-react';
import { money, eventDate, eventTime } from '@temuramah/shared';
import { useDemoStore } from './services/demo-store';
import { supabase } from './services/supabase';
import { Button } from './components/ui/button';
import { Badge, Empty } from './components/common';
import EventEditor from './features/EventEditor';
import MapEditor from './features/MapEditor';
import Schedule from './features/Schedule';
import Requests from './features/Requests';
import CheckIn from './features/CheckIn';

const navigation = [
  { label: 'Ruang kerja', items: [
    ['overview', 'Ringkasan', LayoutDashboard],
    ['events', 'Acara saya', CalendarDays],
  ] },
  { label: 'Operasional', items: [
    ['requests', 'Permintaan akses', Accessibility],
    ['checkin', 'Check-in', ScanLine],
    ['tickets', 'Daftar tiket', Ticket],
  ] },
];
const navigationItems = navigation.flatMap((group) => group.items);
export default function Organizer() {
  const { data, update, removeEvent, storageError, user, configured, refresh } = useDemoStore();
  const [page, setPage] = useState('overview');
  const [eventId, setEventId] = useState(null);
  const [tab, setTab] = useState('details');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [register, setRegister] = useState(false);
  const [menu, setMenu] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [deletingEventId, setDeletingEventId] = useState(null);
  if (!configured || !user) return (
    <main className="sign-in">
      <HeartHandshake size={44} />
      <h1>Selamat datang di TemuRamah.</h1>
      <p>Ruang kerja penyelenggara untuk acara yang lebih inklusif.</p>
      {!configured ? <div className="notice">{storageError}</div> : <form onSubmit={async (e) => {
        e.preventDefault();
        const { error: authError } = register ? await supabase.auth.signUp({ email, password }) : await supabase.auth.signInWithPassword({ email, password });
        setError(authError?.message || (register ? 'Periksa email untuk mengaktifkan akun.' : ''));
      }}>
        <label>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Kata sandi<input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {error && <div className="notice error" role="alert">{error}</div>}
        <Button type="submit">{register ? 'Daftar' : 'Masuk'} <ArrowRight size={18} /></Button>
        <Button type="button" variant="ghost" onClick={() => setRegister(!register)}>{register ? 'Sudah punya akun? Masuk' : 'Buat akun penyelenggara'}</Button>
      </form>}
    </main>
  );
  if (!data)
    return (
      <main className="loading" role="status">
        Menyiapkan ruang acara Anda…
      </main>
    );
  const event = data.events.find((item) => item.id === eventId) || data.events[0];
  const pending = data.requests.filter(
    (request) => request.status === 'Received',
  ).length;
  function navigate(next) {
    setPage(next);
    setMenu(false);
    setError('');
    setMessage('');
    setQuery('');
  }
  async function commit(next, success = 'Perubahan tersimpan.') {
    try {
      await update(next);
      setMessage(success);
      setError('');
      return true;
    } catch (e) {
      setError(e.message);
      setMessage('');
      return false;
    }
  }
  function openEvent(id, nextTab = 'details') {
    setEventId(id);
    setTab(nextTab);
    navigate('editor');
  }
  async function createEvent() {
    const start = Date.now() + 86400000;
    const draft = {
      id: crypto.randomUUID(),
      organizerId: user.id,
      name: 'Acara baru',
      description: '',
      startsAt: new Date(start).toISOString(),
      endsAt: new Date(start + 7 * 3600000).toISOString(),
      timeZone: 'Asia/Jakarta',
      city: '',
      venueName: '',
      address: '',
      price: 50000,
      serviceFee: 5000,
      capacity: 100,
      status: 'Draft',
      accessibility: {},
      facilityCatalog: [],
      ticketCategory: 'Regular',
      color: '#f2e2b2',
    };
    if (
      await commit(
        { ...data, events: [...data.events, draft] },
        'Draf baru dibuat. Lengkapi detailnya sebelum terbit.',
      )
    )
      openEvent(draft.id);
  }
  async function deleteEvent(item) {
    if (data.tickets.some((ticket) => ticket.eventId === item.id)) {
      setError('Acara dengan tiket terjual tidak dapat dihapus. Batalkan acara jika diperlukan.');
      return;
    }
    if (!window.confirm(`Hapus "${item.name}" secara permanen?\n\nArea, sesi, dan gambar acara juga akan dihapus. Tindakan ini tidak dapat dibatalkan.`)) return;
    setDeletingEventId(item.id);
    try {
      const { imageCleanupFailed } = await removeEvent(item.id);
      if (eventId === item.id) setEventId(null);
      setError('');
      setMessage(imageCleanupFailed
        ? 'Acara dihapus, tetapi beberapa gambar belum dapat dibersihkan dari penyimpanan.'
        : 'Acara berhasil dihapus.');
    } catch (deleteError) {
      setError(deleteError.message);
      setMessage('');
    } finally {
      setDeletingEventId(null);
    }
  }
  const eventTickets = data.tickets.filter(
    (ticket) => ticket.eventId === event?.id,
  );
  const nextEvent = [...data.events]
    .filter((item) => item.status === 'Published')
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))[0];
  const visibleEvents = [...data.events]
    .filter(
      (item) =>
        `${item.name} ${item.city}`
          .toLowerCase()
          .includes(query.toLowerCase()) &&
        (filter === 'all' || item.status === filter),
    )
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  function eventTable() {
    return visibleEvents.length ? (
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Acara / lokasi</th>
              <th>Tanggal</th>
              <th>Status</th>
              <th>Tiket</th>
              <th>
                <span className="sr-only">Kelola</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleEvents.map((item) => (
              <tr key={item.id}>
                <td>
                  <button
                    className="event-link"
                    onClick={() => openEvent(item.id)}
                  >
                    <span
                      className="event-mark"
                      style={{ background: item.color || '#e9edf1' }}
                    >
                      <Ticket size={23} />
                    </span>
                    <span>
                      <strong>{item.name}</strong>
                      <small>{item.city || 'Kota belum diisi'}</small>
                    </span>
                  </button>
                </td>
                <td>
                  {eventDate(item.startsAt, item.timeZone)}
                  <small>
                    {eventTime(item.startsAt, item.timeZone)}{' '}
                    {item.timeZone === 'Asia/Jakarta'
                      ? 'WIB'
                      : item.timeZone === 'Asia/Makassar'
                        ? 'WITA'
                        : 'WIT'}
                  </small>
                </td>
                <td>
                  <Badge status={item.status} />
                </td>
                <td>
                  <strong>
                    {
                      data.tickets.filter(
                        (ticket) => ticket.eventId === item.id,
                      ).length
                    }
                  </strong>
                  <small>dari {item.capacity}</small>
                </td>
                <td>
                  <div className="event-row-actions">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Kelola ${item.name}`}
                      onClick={() => openEvent(item.id)}
                    >
                      <ArrowUpRight size={20} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="event-delete-button"
                      aria-label={`Hapus ${item.name}`}
                      title={`Hapus ${item.name}`}
                      disabled={deletingEventId === item.id}
                      onClick={() => deleteEvent(item)}
                    >
                      <Trash2 size={17} />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (
      <Empty title="Tidak ada acara yang cocok">
        Coba nama atau status lain, atau buat acara baru.
      </Empty>
    );
  }
  return (
    <div className={`app-shell ${sidebarCollapsed ? 'sidebar-is-collapsed' : ''}`}>
      <a className="skip-link" href="#main">
        Lewati ke konten
      </a>
      {menu && <button className="sidebar-backdrop" aria-label="Tutup navigasi" onClick={() => setMenu(false)} />}
      <aside className={`sidebar ${menu ? 'open' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-brand-row">
          <a className="brand" href="/" aria-label="TemuRamah beranda">
            <span className="brand-icon"><HeartHandshake size={20} /></span>
            <span className="brand-name">temuramah<span className="brand-dot">.</span></span>
          </a>
          <button className="sidebar-close" aria-label="Tutup navigasi" onClick={() => setMenu(false)}><X size={18} /></button>
        </div>
        <div className="workspace-card">
          <span className="workspace-monogram">RB</span>
          <span className="workspace-copy"><strong>Ruang Bersama</strong><small>Workspace penyelenggara</small></span>
        </div>
        <nav aria-label="Navigasi utama">
          {navigation.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-group-label">{group.label}</div>
              {group.items.map(([key, label, Icon]) => {
                const active = page === key || (key === 'events' && page === 'editor');
                return (
                  <button key={key} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined} title={sidebarCollapsed ? label : undefined} onClick={() => navigate(key)}>
                    <Icon size={18} strokeWidth={1.8} />
                    <span>{label}</span>
                    {key === 'requests' && pending > 0 && <b>{pending}</b>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="account">
            <span className="avatar">RB</span>
            <div className="account-copy">
              <strong>Ruang Bersama</strong>
              <small>{user.email}</small>
            </div>
            <button
              aria-label="Keluar dari akun"
              onClick={() => supabase.auth.signOut()}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <div className="topbar">
          <button
            className="mobile-menu"
            aria-label="Buka navigasi"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            <Menu size={22} />
          </button>
          <button className="desktop-sidebar-toggle" aria-label={sidebarCollapsed ? 'Perluas navigasi' : 'Ciutkan navigasi'} aria-expanded={!sidebarCollapsed} onClick={() => setSidebarCollapsed(!sidebarCollapsed)}>
            {sidebarCollapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
          </button>
          <div className="breadcrumb">
            Ruang Bersama <ChevronRight size={14} />
            <span>
              {page === 'editor'
                ? event?.name || 'Kelola acara'
                : navigationItems.find((item) => item[0] === page)?.[1]}
            </span>
          </div>
          <span className="demo-pill">
            <span />
            Terhubung ke Supabase
          </span>
          <span className="top-avatar" aria-label="Ruang Bersama">RB</span>
        </div>
        <main id="main" className="main" tabIndex={-1}>
          {(error || storageError) && (
            <div className="notice error" role="alert">
              {error || storageError}
            </div>
          )}
          {message && (
            <div className="notice success" role="status">
              <Check size={18} />
              {message}
              <button
                aria-label="Tutup pemberitahuan"
                onClick={() => setMessage('')}
              >
                Tutup
              </button>
            </div>
          )}
          {(page === 'overview' || page === 'events') && (
            <>
              <div className="page-actions">
                <Button onClick={createEvent}>
                  <Plus size={18} />
                  Buat acara
                </Button>
              </div>
              {page === 'overview' && (
                <div className="stats">
                  {[
                    [
                      'Acara terbit',
                      data.events.filter((item) => item.status === 'Published')
                        .length,
                      CalendarDays,
                    ],
                    ['Tiket terjual', data.tickets.length, Ticket],
                    [
                      'Sudah check-in',
                      data.tickets.filter((item) => item.status === 'Used')
                        .length,
                      ScanLine,
                    ],
                    ['Menunggu respons', pending, Accessibility],
                  ].map(([label, value, Icon]) => (
                    <div key={label}>
                      <div className="stat-label">
                        <Icon size={18} />
                        {label}
                      </div>
                      <strong>{String(value).padStart(2, '0')}</strong>
                    </div>
                  ))}
                </div>
              )}
              <div className={page === 'overview' ? 'dashboard-grid' : ''}>
                <section className="panel events-panel">
                  <div className="section-heading">
                    <h2>
                      Acara Anda <span>{data.events.length}</span>
                    </h2>
                    {page === 'overview' && (
                      <button
                        className="text-button"
                        onClick={() => navigate('events')}
                      >
                        Lihat semua <ArrowRight size={16} />
                      </button>
                    )}
                  </div>
                  <div className="toolbar">
                    <div className="search">
                      <Search size={18} />
                      <input
                        aria-label="Cari acara atau kota"
                        placeholder="Cari acara atau kota…"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                      />
                    </div>
                    <select
                      aria-label="Filter status acara"
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                    >
                      <option value="all">Semua status</option>
                      <option value="Published">Terbit</option>
                      <option value="Draft">Draf</option>
                      <option value="Postponed">Ditunda</option>
                      <option value="Cancelled">Dibatalkan</option>
                      <option value="Ended">Selesai</option>
                    </select>
                  </div>
                  {eventTable()}
                  <div className="table-footer">
                    {visibleEvents.length} acara · diurutkan berdasarkan tanggal
                  </div>
                </section>
                {page === 'overview' && (
                  <aside className="overview-side">
                    <section className="attention">
                      <Accessibility size={25} />
                      <h2>Perlu perhatian</h2>
                      <p>
                        <strong>{pending} permintaan akses</strong> menunggu
                        respons Anda.
                      </p>
                      <Button onClick={() => navigate('requests')}>
                        Tinjau permintaan <ArrowRight size={17} />
                      </Button>
                    </section>
                    {nextEvent && (
                      <section className="upcoming">
                        <div className="section-heading">
                          <h2>Acara berikutnya</h2>
                          <CalendarDays size={18} />
                        </div>
                        <div className="date-block">
                          <strong>
                            {new Intl.DateTimeFormat('id-ID', {
                              day: '2-digit',
                              timeZone: nextEvent.timeZone,
                            }).format(new Date(nextEvent.startsAt))}
                          </strong>
                          <span>
                            {new Intl.DateTimeFormat('id-ID', {
                              month: 'long',
                              year: 'numeric',
                              timeZone: nextEvent.timeZone,
                            }).format(new Date(nextEvent.startsAt))}
                          </span>
                        </div>
                        <h3>{nextEvent.name}</h3>
                        <p>
                          {nextEvent.venueName}
                          <br />
                          {nextEvent.city} ·{' '}
                          {eventTime(nextEvent.startsAt, nextEvent.timeZone)}{' '}
                          WIB
                        </p>
                        <button
                          className="text-button"
                          onClick={() => openEvent(nextEvent.id)}
                        >
                          Buka detail acara <ArrowUpRight size={16} />
                        </button>
                      </section>
                    )}
                  </aside>
                )}
              </div>
              <div className="demo-note">
                <CircleHelp size={17} />
                <p>
                  Perubahan acara tersimpan ke akun Anda dan terlihat oleh pengunjung setelah diterbitkan.
                </p>
              </div>
            </>
          )}
          {page === 'editor' && event && (
            <>
              <div className="page-actions"><Badge status={event.status} /></div>
              <div
                className="tabs"
                role="tablist"
                aria-label="Pengaturan acara"
              >
                {[
                  ['details', 'Detail acara'],
                  ['accessibility', 'Aksesibilitas'],
                  ['map', 'Denah lokasi'],
                  ['schedule', 'Jadwal sesi'],
                ].map(([key, label]) => (
                  <button
                    role="tab"
                    aria-selected={tab === key}
                    key={key}
                    onClick={() => setTab(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {(tab === 'details' || tab === 'accessibility') && (
                <EventEditor
                  key={`${eventId}-${tab}`}
                  event={event}
                  data={data}
                  commit={commit}
                  section={tab}
                  setTab={setTab}
                />
              )}
              {tab === 'map' && (
                <MapEditor
                  key={eventId}
                  event={event}
                  data={data}
                  commit={commit}
                  setTab={setTab}
                />
              )}
              {tab === 'schedule' && (
                <Schedule
                  key={eventId}
                  event={event}
                  data={data}
                  commit={commit}
                />
              )}
            </>
          )}
          {['requests', 'checkin', 'tickets'].includes(page) && (
            <>
              <label className="event-selector">
                Acara
                <select
                  value={event?.id || ''}
                  onChange={(e) => setEventId(e.target.value)}
                >
                  {data.events.map((item) => (
                    <option value={item.id} key={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              {page === 'requests' && (
                <Requests eventId={event?.id} data={data} commit={commit} />
              )}
              {page === 'checkin' && event && (
                <CheckIn
                  key={eventId}
                  event={event}
                  data={data}
                  commit={commit}
                  refresh={refresh}
                />
              )}
              {page === 'tickets' && (
                <section className="panel">
                  <div className="section-heading">
                    <h2>{eventTickets.length} tiket terjual</h2>
                    <span>
                      {Math.max(
                        0,
                        (event?.capacity || 0) - eventTickets.length,
                      )}{' '}
                      tersedia
                    </span>
                  </div>
                  <div className="search">
                    <Search size={18} />
                    <input
                      aria-label="Cari kode tiket"
                      placeholder="Cari kode tiket…"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Kode tiket</th>
                          <th>Status</th>
                          <th>Pembelian</th>
                          <th>Check-in</th>
                          <th>Permintaan</th>
                        </tr>
                      </thead>
                      <tbody>
                        {eventTickets
                          .filter((ticket) =>
                            ticket.code
                              .toLowerCase()
                              .includes(query.toLowerCase()),
                          )
                          .map((ticket) => (
                            <tr key={ticket.id}>
                              <td>
                                <strong>{ticket.code}</strong>
                                <small>Regular</small>
                              </td>
                              <td>
                                <Badge status={ticket.status} />
                              </td>
                              <td>{eventDate(ticket.purchasedAt)}</td>
                              <td>
                                {ticket.usedAt
                                  ? eventTime(ticket.usedAt)
                                  : 'Belum hadir'}
                              </td>
                              <td>
                                {data.requests.some(
                                  (request) => request.ticketId === ticket.id,
                                )
                                  ? 'Ada permintaan'
                                  : 'Tidak ada'}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                  {!eventTickets.filter((ticket) =>
                    ticket.code.toLowerCase().includes(query.toLowerCase()),
                  ).length && <Empty title="Tiket tidak ditemukan" />}
                </section>
              )}
            </>
          )}
        </main>
        <footer className="footer">
          <span>TemuRamah · Ruang untuk semua.</span>
          <span>Dashboard penyelenggara</span>
        </footer>
      </div>
    </div>
  );
}
