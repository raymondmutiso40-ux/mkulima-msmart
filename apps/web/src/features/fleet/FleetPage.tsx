import { useEffect, useState } from 'react';
import { useFleetStore } from '../../store/useFleetStore';
import { DroneCards } from './DroneCards';
import '../farms/farms.css';

export function FleetPage() {
  const { drones, load } = useFleetStore();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    load().catch((e: Error) => setError(e.message));
  }, [load]);

  return (
    <main className="fm-page fm-wide">
      <h1>Your fleet</h1>
      <p className="fm-lead">
        Flight time, speed and camera numbers drive the battery and photo estimates in the mission planner.
      </p>
      <p className="fm-warn fm-spaced">These specs are placeholders until the real drones are chosen.</p>
      {error && <p className="fm-error" role="alert">{error}</p>}
      <DroneCards drones={drones} />
    </main>
  );
}