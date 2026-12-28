import { useState } from 'react';
import { Save, Send, CheckCircle, Info } from 'lucide-react';
import {
  ACCESSIBILITY,
  TIME_ZONES,
  money,
  validateEvent,
} from '@temuramah/shared';
import { saveDemoEvent, demoId } from '@temuramah/shared/actions';
import { Button } from '../components/ui/button';
import { Field } from '../components/common';
import { supabase } from '../services/supabase';
export function toLocalInput(value, zone) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(new Date(value))
      .map((part) => [part.type, part.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
export function fromLocalInput(value, zone) {
  return new Date(
    `${value}${zone === 'Asia/Jayapura' ? '+09:00' : zone === 'Asia/Makassar' ? '+08:00' : '+07:00'}`,
  ).toISOString();
}
export default function EventEditor({ event, data, commit, section, setTab }) {
  const [draft, setDraft] = useState(event);
  const [priceInput, setPriceInput] = useState(String(event.price ?? ''));
  const [errors, setErrors] = useState([]);
  const [imageError, setImageError] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const set = (key, value) =>
    setDraft((current) => ({ ...current, [key]: value }));
  const sold = data.tickets.some((ticket) => ticket.eventId === event.id);
  async function uploadImage(file) {
    if (!file) return;
    setImageError('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setImageError('Gunakan JPG, PNG, atau WebP berukuran maksimal 5 MB.');
      return;
    }
    setUploadingImage(true);
    try {
      const extension = file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : 'webp';
      const path = `${event.id}/${crypto.randomUUID()}.${extension}`;
      const { error } = await supabase.storage.from('event-covers').upload(path, file, { contentType: file.type });
      if (error) throw error;
      set('imageUrl', supabase.storage.from('event-covers').getPublicUrl(path).data.publicUrl);
    } catch (error) {
      setImageError(error.message);
    } finally {
      setUploadingImage(false);
    }
  }
  async function save(publish = false) {
    const next = { ...draft, status: publish ? 'Published' : draft.status };
    const issues = validateEvent(next, data.areas, {
      publish: publish || next.status === 'Published',
    });
    setErrors(issues);
    if (issues.length) return;
    const changedPlace = ['startsAt', 'endsAt', 'venueName', 'address'].some(
      (key) => next[key] !== event[key],
    );
    if (
      event.status === 'Published' &&
      changedPlace &&
      !window.confirm(
        'Pengunjung akan melihat perubahan waktu/lokasi ini. Terbitkan perubahan?',
      )
    )
      return;
    await commit(
      (current) => {
        const result = saveDemoEvent(current, next);
        return changedPlace && event.status === 'Published'
          ? {
              ...result,
              changes: [
                ...result.changes,
                {
                  id: demoId('change'),
                  eventId: event.id,
                  message: 'Waktu atau lokasi acara diperbarui.',
                  publishedAt: new Date().toISOString(),
                },
              ],
            }
          : result;
      },
      publish ? 'Acara diterbitkan.' : 'Informasi acara tersimpan.',
    );
  }
  async function changeStatus(status) {
    const message =
      status === 'Cancelled'
        ? `${event.name} dibatalkan. Informasi pengembalian dana akan menyusul.`
        : `${event.name} ditunda. Tanggal baru akan diumumkan.`;
    if (
      !window.confirm(
        `Pratinjau pemberitahuan:\n\n${message}\n\nSimpan status ini?`,
      )
    )
      return;
    const next = { ...event, status };
    if (
      await commit({
        ...data,
        events: data.events.map((item) => (item.id === event.id ? next : item)),
        changes: [
          ...data.changes,
          {
            id: demoId('change'),
            eventId: event.id,
            message,
            publishedAt: new Date().toISOString(),
          },
        ],
      })
    )
      setDraft(next);
  }
  return (
    <section className="panel form-panel">
      <div className="section-heading">
        <div>
          <h2>
            {section === 'details'
              ? 'Informasi utama'
              : 'Fasilitas aksesibilitas'}
          </h2>
          <p>
            {section === 'details'
              ? 'Informasi ini membantu pengunjung mempersiapkan kehadirannya.'
              : 'Jawab keenam fasilitas sesuai kondisi nyata. Tidak tersedia juga merupakan informasi penting.'}
          </p>
        </div>
      </div>
      {!!errors.length && (
        <div className="notice error" role="alert">
          <strong>Periksa informasi berikut:</strong>
          <ul>
            {errors.map((error, index) => (
              <li key={index}>
                <button
                  className="text-button"
                  onClick={() =>
                    error.field === 'map'
                      ? setTab('map')
                      : error.field === 'accessibility'
                        ? setTab('accessibility')
                        : document.getElementById(error.field)?.focus()
                  }
                >
                  {error.message}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        {section === 'details' ? (
          <>
            <div className="form-grid">
              <Field label="Nama acara">
                <input
                  id="name"
                  required
                  maxLength={120}
                  value={draft.name}
                  onChange={(e) => set('name', e.target.value)}
                />
              </Field>
              <Field label="Kota">
                <input
                  id="city"
                  required
                  value={draft.city}
                  onChange={(e) => set('city', e.target.value)}
                  placeholder="Contoh: Jakarta"
                />
              </Field>
              <Field label="Mulai">
                <input
                  id="startsAt"
                  type="datetime-local"
                  required
                  value={toLocalInput(draft.startsAt, draft.timeZone)}
                  onChange={(e) =>
                    e.target.value &&
                    set(
                      'startsAt',
                      fromLocalInput(e.target.value, draft.timeZone),
                    )
                  }
                />
              </Field>
              <Field label="Selesai">
                <input
                  type="datetime-local"
                  required
                  value={toLocalInput(draft.endsAt, draft.timeZone)}
                  onChange={(e) =>
                    e.target.value &&
                    set(
                      'endsAt',
                      fromLocalInput(e.target.value, draft.timeZone),
                    )
                  }
                />
              </Field>
              <Field label="Zona waktu">
                <select
                  id="timeZone"
                  value={draft.timeZone}
                  onChange={(e) => set('timeZone', e.target.value)}
                >
                  {TIME_ZONES.map((zone) => (
                    <option value={zone.id} key={zone.id}>
                      {zone.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Nama tempat">
                <input
                  id="venueName"
                  required
                  value={draft.venueName}
                  onChange={(e) => set('venueName', e.target.value)}
                />
              </Field>
            </div>
            <Field label="Alamat lengkap">
              <input
                id="address"
                required
                value={draft.address}
                onChange={(e) => set('address', e.target.value)}
              />
            </Field>
            <Field label="Tentang acara">
              <textarea
                id="description"
                required
                rows={4}
                value={draft.description}
                onChange={(e) => set('description', e.target.value)}
              />
            </Field>
            <Field label="Gambar sampul acara" hint="JPG, PNG, atau WebP, maksimal 5 MB. Simpan perubahan setelah unggah.">
              <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploadingImage} onChange={(e) => uploadImage(e.target.files?.[0])} />
            </Field>
            {uploadingImage && <p role="status">Mengunggah gambar…</p>}
            {imageError && <p className="inline-warning" role="alert">{imageError}</p>}
            {draft.imageUrl && <img src={draft.imageUrl} alt={`Pratinjau sampul ${draft.name}`} style={{ width: '100%', maxWidth: 480, aspectRatio: '3 / 2', objectFit: 'cover', borderRadius: 12 }} />}
            <h3>Tiket Regular</h3>
            <div className="form-grid">
              <Field
                label="Harga tiket (IDR)"
                hint={
                  sold
                    ? 'Harga terkunci karena sudah ada tiket terjual.'
                    : 'Harga per tiket, belum termasuk biaya layanan.'
                }
              >
                <input
                  id="price"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  required
                  disabled={sold}
                  value={priceInput}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
                    const price = Number(digits);
                    if (!Number.isSafeInteger(price)) return;
                    setPriceInput(digits);
                    set('price', price);
                  }}
                />
              </Field>
              <Field label="Kapasitas pengunjung">
                <input
                  id="capacity"
                  type="number"
                  min={Math.max(
                    1,
                    data.tickets.filter((ticket) => ticket.eventId === event.id)
                      .length,
                  )}
                  step="1"
                  required
                  value={draft.capacity}
                  onChange={(e) => set('capacity', Number(e.target.value))}
                />
              </Field>
            </div>
            <div className="price-summary">
              <span>
                Harga tiket <strong>{money(draft.price || 0)}</strong>
              </span>
              <span>
                Biaya layanan <strong>{money(draft.serviceFee)}</strong>
              </span>
              <span>
                Total per pengunjung{' '}
                <strong>{money((draft.price || 0) + draft.serviceFee)}</strong>
              </span>
            </div>
          </>
        ) : (
          <div className="checklist">
            {ACCESSIBILITY.map((feature) => {
              const answer = draft.accessibility[feature.id];
              const areaType =
                feature.id === 'quiet'
                  ? 'quiet'
                  : feature.id === 'restroom'
                    ? 'accessible-restroom'
                    : null;
              return (
                <fieldset key={feature.id}>
                  <legend>
                    <CheckCircle size={20} />
                    {feature.label}
                  </legend>
                  <p>{feature.criterion}</p>
                  <div className="radio-row">
                    {[
                      [true, 'Tersedia'],
                      [false, 'Tidak tersedia'],
                    ].map(([value, label]) => (
                      <label key={label}>
                        <input
                          type="radio"
                          name={feature.id}
                          checked={answer?.available === value}
                          onChange={() =>
                            set('accessibility', {
                              ...draft.accessibility,
                              [feature.id]: {
                                note: answer?.note || '',
                                available: value,
                              },
                            })
                          }
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                  <Field
                    label={`Catatan ${feature.label.toLowerCase()} (opsional)`}
                  >
                    <input
                      value={answer?.note || ''}
                      onChange={(e) =>
                        set('accessibility', {
                          ...draft.accessibility,
                          [feature.id]: { ...answer, note: e.target.value },
                        })
                      }
                      placeholder="Detail yang perlu diketahui pengunjung"
                    />
                  </Field>
                  {answer?.available &&
                    areaType &&
                    !data.areas.some(
                      (area) =>
                        area.eventId === event.id && area.type === areaType,
                    ) && (
                      <p className="inline-warning">
                        <Info size={16} />
                        Fasilitas belum ditandai pada denah.{' '}
                        <button
                          type="button"
                          className="text-button"
                          onClick={() => setTab('map')}
                        >
                          Buka denah
                        </button>
                      </p>
                    )}
                </fieldset>
              );
            })}
          </div>
        )}
        <div className="form-actions">
          <Button type="submit">
            <Save size={17} />
            Simpan perubahan
          </Button>
          {draft.status !== 'Published' && (
            <Button type="button" variant="outline" onClick={() => save(true)}>
              <Send size={17} />
              Terbitkan acara
            </Button>
          )}
        </div>
      </form>
      {event.status === 'Published' && section === 'details' && (
        <div className="danger-zone">
          <div>
            <h3>Perubahan pelaksanaan</h3>
            <p>Pratinjau pemberitahuan ditampilkan sebelum konfirmasi.</p>
          </div>
          <Button variant="outline" onClick={() => changeStatus('Postponed')}>
            Tunda acara
          </Button>
          <Button
            variant="destructive"
            onClick={() => changeStatus('Cancelled')}
          >
            Batalkan acara
          </Button>
        </div>
      )}
    </section>
  );
}
