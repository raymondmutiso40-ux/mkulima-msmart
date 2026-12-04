import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useFarmStore } from '../../store/useFarmStore';
import './farms.css';

export function FarmListPage() {
  const { farms, loadFarms, createFarm, deleteFarm } = useFarmStore();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadFarms().catch((e: Error) => setError(e.message));
  }, [loadFarms]);

  async function add(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await createFarm(name);
      setName('');
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function remove(id: string, farmName: string) {
    if (!window.confirm(`Delete "${farmName}" and all its fields?`)) return;
    await deleteFarm(id).catch((e: Error) => setError(e.message));
  }

  return (
    <main className="fm-page">
      <h1>Your farms</h1>
      <p className="fm-lead">Add a farm, then open it to draw its fields on the map.</p>
      <form onSubmit={add} className="fm-add">
        <label htmlFor="farm-name" className="fm-label">New farm name</label>
        <div className="fm-add-row">
          <input id="farm-name" className="fm-input" value={name} onChange={(e) => setName(e.target.value)} required />
          <button className="fm-btn fm-btn-solid">Add farm</button>
        </div>
      </form>
      {error && <p className="fm-error" role="alert">{error}</p>}
      <ul className="fm-farms">
        {farms.map((f) => (
          <li key={f.id} className="fm-farm">
            <Link to={`/farms/${f.id}`} className="fm-farm-link">
              <span>
                <strong>{f.name}</strong>
                <small>{f.fieldCount} {f.fieldCount === 1 ? 'field' : 'fields'}</small>
              </span>
              <svg className="fm-go" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" /></svg>
            </Link>
            <button type="button" onClick={() => remove(f.id, f.name)} className="fm-del" aria-label={`Delete ${f.name}`}>Delete</button>
          </li>
        ))}
        {farms.length === 0 && <li className="fm-empty">No farms yet. Add your first one above.</li>}
      </ul>
    </main>
  );
}