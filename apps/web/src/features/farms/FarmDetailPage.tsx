import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { Map } from 'maplibre-gl';
import { PLAN_CONFIG } from '@droneverse/shared';
import { formatHa } from '../../lib/format';
import { useFarmStore } from '../../store/useFarmStore';
import { FieldForm } from './FieldForm';
import { FieldMap } from './FieldMap';
import { useDrawing } from './useDrawing';
import './farms.css';

type Mode = 'browse' | 'drawing' | 'naming';

export function FarmDetailPage() {
  const { farmId = '' } = useParams();
  const { farms, fields: allFields, loadFarms, loadFields, addField, removeField } = useFarmStore();
  const [map, setMap] = useState<Map | null>(null);
  const [mode, setMode] = useState<Mode>('browse');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const draw = useDrawing(map, mode !== 'browse');

  const farm = farms.find((f) => f.id === farmId);
  // The store may briefly hold another farm's fields; only show this farm's.
  const fields = useMemo(() => allFields.filter((f) => f.farmId === farmId), [allFields, farmId]);
  const tooLarge = draw.areaHa > PLAN_CONFIG.limits.maxFieldHa;

  useEffect(() => {
    if (!farms.length) loadFarms().catch((e: Error) => setError(e.message));
    loadFields(farmId).catch((e: Error) => setError(e.message));
  }, [farmId, farms.length, loadFarms, loadFields]);

  const onMapReady = useCallback((m: Map) => setMap(m), []);

  async function save(name: string, crop: string) {
    if (!draw.polygon) return;
    const field = await addField(farmId, { name, crop, boundary: draw.polygon });
    setSelectedId(field.id);
    setMode('browse');
  }

  async function remove(id: string, name: string) {
    if (!window.confirm(`Delete field "${name}"?`)) return;
    await removeField(id).catch((e: Error) => setError(e.message));
    if (selectedId === id) setSelectedId(null);
  }

  return (
    <div className="fm-detail">
      <aside className="fm-side">
        <Link to="/farms" className="fm-back">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
          All farms
        </Link>
        <h1>{farm?.name ?? 'Farm'}</h1>
        {error && <p className="fm-error" role="alert">{error}</p>}

        {mode === 'browse' && (
          <>
            <div className="fm-stack">
              <button type="button" className="fm-btn fm-btn-solid" onClick={() => { setSelectedId(null); setMode('drawing'); }}>
                Draw a field
              </button>
              {fields.length > 0 && (
                <div className="fm-two">
                  <Link to={`/farms/${farmId}/plan`} className="fm-btn fm-btn-line">Plan a mission</Link>
                  <Link to={`/farms/${farmId}/3d`} className="fm-btn fm-btn-line">3D farm</Link>
                </div>
              )}
            </div>
            <ul className="fm-fields">
              {fields.map((f) => (
                <li key={f.id} className={`fm-field${f.id === selectedId ? ' fm-sel' : ''}`}>
                  <button type="button" className="fm-field-btn" aria-pressed={f.id === selectedId} onClick={() => setSelectedId(f.id)}>
                    <strong>{f.name}</strong>
                    <span>{f.crop} · {f.areaHa.toFixed(2)} ha</span>
                  </button>
                  <button type="button" className="fm-del" aria-label={`Delete field ${f.name}`} onClick={() => void remove(f.id, f.name)}>Delete</button>
                </li>
              ))}
              {fields.length === 0 && <li className="fm-empty">No fields yet. Draw your first boundary on the map.</li>}
            </ul>
          </>
        )}

        {mode === 'drawing' && (
          <div className="fm-stack">
            <p className="fm-hint">Tap the map to place each corner of the field. You need at least 3.</p>
            <p className="fm-count">
              {draw.points.length} corners{draw.polygon && `, about ${formatHa(draw.areaHa)} ha`}
            </p>
            {tooLarge && (
              <p className="fm-warn" role="alert">
                That is over {PLAN_CONFIG.limits.maxFieldHa.toLocaleString('en-US')} ha, which is far bigger than a normal field. Zoom the map in closer and draw just the field. Fields this large cannot be planned for flight.
              </p>
            )}
            <button type="button" className="fm-btn fm-btn-solid" disabled={!draw.polygon} onClick={() => setMode('naming')}>Finish</button>
            <div className="fm-two">
              <button type="button" className="fm-btn fm-btn-line" disabled={!draw.points.length} onClick={draw.undo}>Undo</button>
              <button type="button" className="fm-btn fm-btn-line" onClick={() => setMode('browse')}>Cancel</button>
            </div>
          </div>
        )}

        {mode === 'naming' && (
          <FieldForm areaHa={draw.areaHa} onSave={save} onCancel={() => setMode('drawing')} />
        )}
      </aside>

      <div className="fm-map">
        <FieldMap
          key={farmId}
          fields={fields}
          selectedIds={selectedId ? [selectedId] : []}
          onMapReady={onMapReady}
          onSelect={setSelectedId}
          drawing={mode !== 'browse'}
        />
      </div>
    </div>
  );
}