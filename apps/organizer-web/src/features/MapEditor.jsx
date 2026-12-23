import { useRef, useState } from 'react';
import { Plus, MousePointer2, Save, Trash2, MapPin } from 'lucide-react';
import { AREA_TYPES, FACILITIES } from '@temuramah/shared';
import {
  demoId,
  saveDemoArea,
  deleteDemoArea,
} from '@temuramah/shared/actions';
import { Field } from '../components/common';
import { Button } from '../components/ui/button';
export default function MapEditor({ event, data, commit }) {
  const [selected, setSelected] = useState(null);
  const [draw, setDraw] = useState(false);
  const [draft, setDraft] = useState(null);
  const drag = useRef(null);
  const svg = useRef(null);
  const areas = data.areas.filter((area) => area.eventId === event.id);
  function position(e) {
    const box = svg.current.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - box.left) / box.width)),
      y: Math.max(0, Math.min(1, (e.clientY - box.top) / box.height)),
    };
  }
  function select(area) {
    setSelected(area.id);
    setDraft(structuredClone(area));
    setDraw(false);
  }
  function start(e, area, mode = 'move') {
    if (e.button !== 0) return;
    e.stopPropagation();
    svg.current.setPointerCapture(e.pointerId);
    const p = position(e);
    if (area) {
      select(area);
      drag.current = { mode, start: p, area: structuredClone(area) };
    } else if (draw) {
      const next = {
        id: demoId('area'),
        eventId: event.id,
        name: 'Area baru',
        type: 'other',
        accessible: false,
        openingHours: '',
        facilities: [],
        geometry: { ...p, width: 0.05, height: 0.05 },
      };
      setSelected(next.id);
      setDraft(next);
      drag.current = { mode: 'draw', start: p, area: next };
    }
  }
  function move(e) {
    if (!drag.current) return;
    const { start: p, area, mode } = drag.current,
      current = position(e),
      g = area.geometry;
    let next;
    if (mode === 'draw')
      next = {
        x: Math.min(p.x, current.x),
        y: Math.min(p.y, current.y),
        width: Math.max(0.02, Math.abs(current.x - p.x)),
        height: Math.max(0.02, Math.abs(current.y - p.y)),
      };
    else if (mode === 'resize')
      next = {
        ...g,
        width: Math.max(0.04, Math.min(1 - g.x, current.x - g.x)),
        height: Math.max(0.04, Math.min(1 - g.y, current.y - g.y)),
      };
    else
      next = {
        ...g,
        x: Math.max(0, Math.min(1 - g.width, g.x + current.x - p.x)),
        y: Math.max(0, Math.min(1 - g.height, g.y + current.y - p.y)),
      };
    setDraft({ ...area, geometry: next });
  }
  const rendered = [
    ...areas.filter((area) => area.id !== draft?.id),
    ...(draft ? [draft] : []),
  ];
  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <h2>Denah lokasi</h2>
          <p>
            Gambar area, geser untuk memindahkan, lalu simpan. Koordinat relatif
            mengikuti ukuran layar pengunjung.
          </p>
        </div>
        <Button
          variant={draw ? 'default' : 'outline'}
          onClick={() => {
            setDraw(!draw);
            setSelected(null);
            setDraft(null);
          }}
        >
          <Plus size={17} />
          {draw ? 'Menggambar area' : 'Gambar area'}
        </Button>
      </div>
      <div className="map-editor-grid">
        <div>
          <svg
            ref={svg}
            className={`venue-canvas ${draw ? 'drawing' : ''}`}
            viewBox="0 0 1000 700"
            preserveAspectRatio="none"
            aria-label="Denah acara. Pilih area untuk mengedit."
            onPointerDown={(e) => start(e, null)}
            onPointerMove={move}
            onPointerUp={() => {
              drag.current = null;
              setDraw(false);
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
          >
            <defs>
              {AREA_TYPES.map((type, i) => (
                <pattern
                  id={`pattern-${type.id}`}
                  key={type.id}
                  width={12 + i * 2}
                  height={12 + i * 2}
                  patternUnits="userSpaceOnUse"
                  patternTransform={`rotate(${i * 17})`}
                >
                  <path
                    d={`M0 0V${12 + i * 2}`}
                    stroke="#71808c"
                    strokeWidth={(i % 3) + 1}
                    opacity=".17"
                  />
                  {i % 2 === 0 && (
                    <circle cx="7" cy="7" r="2" fill="#71808c" opacity=".25" />
                  )}
                </pattern>
              ))}
            </defs>
            <rect width="1000" height="700" fill="#eef1f2" />
            <text
              x="500"
              y="690"
              textAnchor="middle"
              fill="#59646e"
              fontSize="18"
            >
              Denah area · bukan navigasi langsung
            </text>
            {rendered.map((area) => (
              <g
                key={area.id}
                role="button"
                tabIndex={0}
                aria-label={`${area.name}, ${AREA_TYPES.find((type) => type.id === area.type)?.label}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    select(area);
                  }
                }}
                onPointerDown={(e) => start(e, area)}
              >
                <rect
                  x={area.geometry.x * 1000}
                  y={area.geometry.y * 700}
                  width={area.geometry.width * 1000}
                  height={area.geometry.height * 700}
                  rx="7"
                  fill={selected === area.id ? '#f4cf69' : '#fff'}
                  stroke={selected === area.id ? '#232a31' : '#aab3ba'}
                  strokeWidth={selected === area.id ? 3 : 1.5}
                />
                <rect
                  pointerEvents="none"
                  x={area.geometry.x * 1000}
                  y={area.geometry.y * 700}
                  width={area.geometry.width * 1000}
                  height={area.geometry.height * 700}
                  fill={`url(#pattern-${area.type})`}
                />
                <text
                  pointerEvents="none"
                  x={(area.geometry.x + area.geometry.width / 2) * 1000}
                  y={(area.geometry.y + area.geometry.height / 2) * 700}
                  textAnchor="middle"
                  fill="#232a31"
                  fontSize="18"
                  fontWeight="600"
                >
                  {area.name.length > 21
                    ? area.name.slice(0, 19) + '…'
                    : area.name}
                </text>
                {selected === area.id && (
                  <rect
                    aria-hidden="true"
                    x={(area.geometry.x + area.geometry.width) * 1000 - 14}
                    y={(area.geometry.y + area.geometry.height) * 700 - 14}
                    width="18"
                    height="18"
                    fill="#232a31"
                    onPointerDown={(e) => start(e, area, 'resize')}
                    style={{ cursor: 'nwse-resize' }}
                  />
                )}
              </g>
            ))}
          </svg>
          <p className="map-hint">
            <MousePointer2 size={16} />
            {draw
              ? 'Tarik pada kanvas untuk membuat persegi panjang.'
              : 'Pilih area. Tarik sudut kanan bawah untuk mengubah ukuran. Semua posisi juga dapat diedit dengan angka.'}
          </p>
          <div className="area-list">
            {areas.map((area) => (
              <button
                key={area.id}
                className={selected === area.id ? 'selected' : ''}
                onClick={() => select(area)}
              >
                <MapPin size={15} />
                {area.name}
              </button>
            ))}
          </div>
          <Button
            variant="ghost"
            onClick={() =>
              select({
                id: demoId('area'),
                eventId: event.id,
                name: 'Area baru',
                type: 'other',
                accessible: false,
                openingHours: '',
                facilities: [],
                geometry: { x: 0.1, y: 0.1, width: 0.2, height: 0.2 },
              })
            }
          >
            Tambah area dengan formulir
          </Button>
        </div>
        <div className="map-properties">
          {draft ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (
                  await commit(
                    (current) => saveDemoArea(current, draft),
                    'Area tersimpan.',
                  )
                )
                  setSelected(draft.id);
              }}
            >
              <h3>Properti area</h3>
              <Field label="Nama area">
                <input
                  required
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </Field>
              <Field label="Jenis area">
                <select
                  value={draft.type}
                  onChange={(e) => setDraft({ ...draft, type: e.target.value })}
                >
                  {AREA_TYPES.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </Field>
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={draft.accessible}
                  onChange={(e) =>
                    setDraft({ ...draft, accessible: e.target.checked })
                  }
                />
                Dapat diakses tanpa tangga
              </label>
              <Field label="Jam operasional">
                <input
                  value={draft.openingHours}
                  onChange={(e) =>
                    setDraft({ ...draft, openingHours: e.target.value })
                  }
                  placeholder="09.00–21.00"
                />
              </Field>
              <div className="geometry-fields">
                {[
                  ['x', 'Posisi X'],
                  ['y', 'Posisi Y'],
                  ['width', 'Lebar'],
                  ['height', 'Tinggi'],
                ].map(([key, label]) => (
                  <Field key={key} label={`${label} (%)`}>
                    <input
                      type="number"
                      min={key === 'width' || key === 'height' ? 1 : 0}
                      max="100"
                      step="1"
                      value={Math.round(draft.geometry[key] * 100)}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          geometry: {
                            ...draft.geometry,
                            [key]: Number(e.target.value) / 100,
                          },
                        })
                      }
                    />
                  </Field>
                ))}
              </div>
              <fieldset>
                <legend>Fasilitas</legend>
                {FACILITIES.map((facility) => (
                  <label className="checkbox" key={facility}>
                    <input
                      type="checkbox"
                      checked={draft.facilities.includes(facility)}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          facilities: e.target.checked
                            ? [...draft.facilities, facility]
                            : draft.facilities.filter(
                                (item) => item !== facility,
                              ),
                        })
                      }
                    />
                    {facility}
                  </label>
                ))}
              </fieldset>
              <div className="form-actions">
                <Button type="submit">
                  <Save size={16} />
                  Simpan area
                </Button>
                <Button
                  variant="ghost"
                  type="button"
                  aria-label="Hapus area"
                  onClick={async () => {
                    if (
                      window.confirm(`Hapus ${draft.name}?`) &&
                      await commit((current) => deleteDemoArea(current, draft.id))
                    ) {
                      setDraft(null);
                      setSelected(null);
                    }
                  }}
                >
                  <Trash2 size={17} />
                </Button>
              </div>
            </form>
          ) : (
            <div className="empty">
              <MapPin size={30} />
              <h3>Pilih sebuah area</h3>
              <p>Detail, fasilitas, dan posisi area muncul di sini.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
