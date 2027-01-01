import { useState } from 'react';
import { Plus, Clock, MapPin, Pencil, Trash2, Send } from 'lucide-react';
import { eventTime } from '@temuramah/shared';
import { demoId, saveDemoSession } from '@temuramah/shared/actions';
import { toLocalInput, fromLocalInput } from './EventEditor';
import { Field, Empty } from '../components/common';
import { Button } from '../components/ui/button';
export default function Schedule({ event, data, commit }) {
  const [draft, setDraft] = useState(null);
  const areas = data.areas.filter((area) => area.eventId === event.id);
  const sessions = data.sessions
    .filter((session) => session.eventId === event.id)
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  async function save(e) {
    e.preventDefault();
    const previous = sessions.find((session) => session.id === draft.id);
    const changed = !previous || ['name', 'startsAt', 'endsAt', 'areaId'].some((key) => previous[key] !== draft[key]);
    const publish = event.status === 'Published' && changed;
    if (
      previous && publish &&
      !window.confirm(
        `Pratinjau perubahan:\n${draft.name}\n${eventTime(draft.startsAt, event.timeZone)} · ${areas.find((area) => area.id === draft.areaId)?.name}\n\nTerbitkan perubahan jadwal?`,
      )
    )
      return;
    if (
      await commit(
        (current) => saveDemoSession(current, draft, publish),
        'Jadwal tersimpan.',
      )
    )
      setDraft(null);
  }
  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <h2>Jadwal sesi</h2>
          <p>
            Waktu ditampilkan sesuai zona acara. Sesi harus berada dalam waktu
            acara.
          </p>
        </div>
        <Button
          onClick={() =>
            setDraft({
              id: demoId('session'),
              eventId: event.id,
              name: '',
              startsAt: event.startsAt,
              endsAt: new Date(
                Math.min(
                  Date.parse(event.startsAt) + 3600000,
                  Date.parse(event.endsAt),
                ),
              ).toISOString(),
              areaId: areas[0]?.id || '',
            })
          }
        >
          <Plus size={18} />
          Tambah sesi
        </Button>
      </div>
      {draft && (
        <form className="inline-form" onSubmit={save}>
          <Field label="Nama sesi">
            <input
              required
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </Field>
          <div className="form-grid">
            {[
              ['startsAt', 'Mulai'],
              ['endsAt', 'Selesai'],
            ].map(([key, label]) => (
              <Field key={key} label={label}>
                <input
                  type="datetime-local"
                  required
                  value={toLocalInput(draft[key], event.timeZone)}
                  onChange={(e) =>
                    e.target.value &&
                    setDraft({
                      ...draft,
                      [key]: fromLocalInput(e.target.value, event.timeZone),
                    })
                  }
                />
              </Field>
            ))}
          </div>
          <Field label="Area">
            <select
              required
              value={draft.areaId}
              onChange={(e) => setDraft({ ...draft, areaId: e.target.value })}
            >
              <option value="">Pilih area</option>
              {areas.map((area) => (
                <option value={area.id} key={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
          </Field>
          <div className="form-actions">
            <Button type="submit">
              <Send size={16} />
              Simpan jadwal
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setDraft(null)}
            >
              Batal
            </Button>
          </div>
        </form>
      )}
      {!sessions.length && !draft && (
        <Empty title="Belum ada sesi">
          Tambahkan area pada denah, lalu susun jadwal acara.
        </Empty>
      )}
      {sessions.map((session) => (
        <article className="session-row" key={session.id}>
          <div className="session-time">
            <Clock size={18} />
            <strong>{eventTime(session.startsAt, event.timeZone)}</strong>
            <small>{eventTime(session.endsAt, event.timeZone)}</small>
          </div>
          <div className="grow">
            <h3>{session.name}</h3>
            <p>
              <MapPin size={15} />
              {areas.find((area) => area.id === session.areaId)?.name}
            </p>
            {data.changes.some((change) => change.sessionId === session.id) && (
              <span className="badge waiting">Jadwal diperbarui</span>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Edit ${session.name}`}
            onClick={() => setDraft(session)}
          >
            <Pencil size={18} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Hapus ${session.name}`}
            onClick={() => {
              if (window.confirm(`Hapus sesi ${session.name}?`))
                commit((current) => ({
                  ...current,
                  sessions: current.sessions.filter((item) => item.id !== session.id),
                  changes: event.status === 'Published'
                    ? [...current.changes, {
                        id: demoId('change'),
                        eventId: event.id,
                        message: `Sesi dibatalkan: ${session.name}`,
                        publishedAt: new Date().toISOString(),
                      }]
                    : current.changes,
                }));
            }}
          >
            <Trash2 size={18} />
          </Button>
        </article>
      ))}
    </section>
  );
}
