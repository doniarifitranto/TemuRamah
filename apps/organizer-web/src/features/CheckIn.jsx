import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ScanLine,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  WifiOff,
} from 'lucide-react';
import { NEEDS, eventTime } from '@temuramah/shared';
import { supabase } from '../services/supabase';
import { Button } from '../components/ui/button';
import { Field } from '../components/common';
export default function CheckIn({ event, data, refresh }) {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [camera, setCamera] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const scanner = useRef(null),
    locked = useRef(false),
    mounted = useRef(true);
  const dataRef = useRef(data);
  dataRef.current = data;
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (scanner.current?.isScanning) scanner.current.stop().catch(() => {});
    };
  }, []);
  async function scan(value) {
    if (locked.current) return;
    locked.current = true;
    if (
      event.status !== 'Published' ||
      Date.parse(event.endsAt) <= Date.now()
    ) {
      setResult({
        result: 'Unavailable',
        message: 'Acara tidak menerima check-in.',
      });
      return;
    }
    const { data: outcome, error } = await supabase.rpc('check_in', { p_event_id: event.id, p_code: value });
    if (error) { setResult({ result: 'Error', message: error.message }); return; }
    const ticket = dataRef.current.tickets.find((item) => item.code === value.trim().toUpperCase());
    setResult({ result: outcome.result, message: { Valid: 'Tiket valid. Selamat datang!', AlreadyUsed: 'Tiket sudah digunakan.', WrongEvent: 'Tiket untuk acara lain.', NotFound: 'Tiket tidak ditemukan.', EventUnavailable: 'Acara tidak menerima check-in.' }[outcome.result] || outcome.result,
      ticket: ticket ? { ...ticket, usedAt: outcome.usedAt || ticket.usedAt } : null, needs: outcome.needs || [] });
    if (outcome.result === 'Valid') refresh();
    if (scanner.current?.isScanning) scanner.current.pause(true);
  }
  async function startCamera() {
    setCameraError('');
    setCamera(true);
    locked.current = false;
    setResult(null);
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      if (!mounted.current) return;
      scanner.current = new Html5Qrcode('qr-reader');
      await scanner.current.start(
        { facingMode: 'environment' },
        { fps: 8, qrbox: { width: 240, height: 240 } },
        scan,
        () => {},
      );
      if (!mounted.current && scanner.current.isScanning)
        await scanner.current.stop();
    } catch {
      if (mounted.current) {
        setCamera(false);
        setCameraError(
          'Kamera tidak dapat dibuka. Izinkan kamera di pengaturan browser dan gunakan HTTPS atau localhost. Anda tetap dapat memasukkan kode tiket.',
        );
      }
    }
  }
  async function stopCamera() {
    try {
      if (scanner.current?.isScanning) await scanner.current.stop();
    } catch {
      setCameraError(
        'Kamera belum dapat dihentikan. Tutup halaman bila indikator kamera tetap aktif.',
      );
    }
    setCamera(false);
  }
  const needs = result?.needs || [];
  return (
    <div className="checkin-layout">
      <section className="panel">
        <div className="section-heading">
          <h2>Check-in pengunjung</h2>
          <span>
            {
              data.tickets.filter(
                (ticket) =>
                  ticket.eventId === event.id && ticket.status === 'Used',
              ).length
            }{' '}
            /{' '}
            {
              data.tickets.filter((ticket) => ticket.eventId === event.id)
                .length
            }{' '}
            hadir
          </span>
        </div>
        <div className="scanner-box">
          <div id="qr-reader" />
          {!camera && (
            <div className="scanner-placeholder">
              <ScanLine size={64} strokeWidth={1} />
              <h3>Siap memindai tiket</h3>
              <p>Posisikan QR pengunjung di depan kamera.</p>
            </div>
          )}
        </div>
        {cameraError && (
          <p className="notice error" role="alert">
            {cameraError}
          </p>
        )}
        <Button variant="outline" onClick={camera ? stopCamera : startCamera}>
          <Camera size={18} />
          {camera ? 'Matikan kamera' : 'Aktifkan kamera'}
        </Button>
        <div className="divider">atau masukkan kode tiket</div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            locked.current = false;
            scan(code);
          }}
        >
          <Field label="Kode tiket">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              placeholder="TR-2027-000001"
              autoCapitalize="characters"
              autoComplete="off"
              maxLength={40}
            />
          </Field>
          <Button type="submit">
            Periksa tiket <ArrowRight size={17} />
          </Button>
        </form>
        <p className="hint">
          Pemindaian kedua pada tiket yang sama akan menampilkan sudah digunakan.
        </p>
      </section>
      <section
        className={`panel scan-result ${result?.result === 'Valid' ? 'valid' : ''}`}
        aria-live="polite"
      >
        {result ? (
          <>
            {result.result === 'Valid' ? (
              <CheckCircle2 size={58} />
            ) : result.result === 'Offline' ? (
              <WifiOff size={58} />
            ) : (
              <AlertCircle size={58} />
            )}
            <h2>{result.message}</h2>
            {result.ticket && (
              <>
                <strong className="ticket-code">{result.ticket.code}</strong>
                {result.ticket.usedAt && (
                  <p>Check-in pertama: {eventTime(result.ticket.usedAt)} WIB</p>
                )}
              </>
            )}
            {needs.length > 0 && (
              <div className="scan-needs">
                <h3>Siapkan untuk pengunjung ini</h3>
                <ul>
                  {needs.map((id) => (
                    <li key={id}>
                      {NEEDS.find((need) => need.id === id)?.label}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Button
              onClick={() => {
                locked.current = false;
                setResult(null);
                setCode('');
                if (scanner.current?.isScanning) {
                  try {
                    scanner.current.resume();
                  } catch {}
                }
              }}
            >
              Pengunjung berikutnya <ArrowRight size={18} />
            </Button>
          </>
        ) : (
          <>
            <ScanLine size={45} />
            <h2>Hasil akan muncul di sini</h2>
            <p>Status dan kebutuhan akses tampil dengan teks yang jelas.</p>
            <small>Validasi dilakukan langsung pada database.</small>
          </>
        )}
      </section>
    </div>
  );
}
