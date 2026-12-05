import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api, type AdminOverview, type AdminUser, type AdminDrone, type AdminMission } from '../../lib/api';
import { useAuthStore } from '../../store/useAuthStore';
import './admin.css';

export function AdminDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [drones, setDrones] = useState<AdminDrone[]>([]);
  const [missions, setMissions] = useState<AdminMission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError('');

      try {
        const [overviewData, usersData, dronesData, missionsData] = await Promise.all([
          api.adminOverview(),
          api.adminUsers(),
          api.adminDrones(),
          api.adminMissions(),
        ]);

        if (!active) return;
        setOverview(overviewData);
        setUsers(usersData.users);
        setDrones(dronesData.drones);
        setMissions(missionsData.missions);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load admin dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'owner' && user.role !== 'manager') {
    return <Navigate to="/" replace />;
  }

  if (loading) {
    return <div className="mk-page"><div className="mk-panel">Loading operations dashboard…</div></div>;
  }

  if (error || !overview) {
    return (
      <div className="mk-page">
        <div className="mk-panel admin-error">
          <h2>Dashboard unavailable</h2>
          <p>{error || 'No dashboard data was returned.'}</p>
          <button className="admin-button" onClick={() => window.location.reload()}>Try again</button>
        </div>
      </div>
    );
  }

  const stats = [
    { label: 'Registered users', value: overview.totals.totalUsers, detail: `${overview.totals.farmers} farmers` },
    { label: 'Farms', value: overview.totals.totalFarms, detail: `${overview.totals.totalFields} fields` },
    { label: 'Farm area', value: `${Number(overview.totals.totalAreaHa).toFixed(2)} ha`, detail: 'Total registered field area' },
    { label: 'Physical drones', value: overview.totals.totalPhysicalDrones, detail: `${overview.totals.droneModels} available models` },
    { label: 'Missions', value: overview.totals.totalMissions, detail: 'All recorded missions' },
  ];

  return (
    <div className="mk-page admin-page">
      <div className="admin-heading">
        <div>
          <span className="admin-eyebrow">PLATFORM MANAGEMENT</span>
          <h1>Admin operations</h1>
          <p>Monitor farmers, farms, drone fleet and mission activity.</p>
        </div>
        <span className="admin-live-label"><span /> Database connected</span>
      </div>

      <section className="admin-stat-grid" aria-label="Platform statistics">
        {stats.map((stat) => (
          <article className="mk-panel admin-stat" key={stat.label}>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
            <small>{stat.detail}</small>
          </article>
        ))}
      </section>

      <div className="admin-section-grid">
        <section className="mk-panel admin-section">
          <div className="admin-section-heading">
            <div><h2>Physical drone fleet</h2><p>Registered hardware units and current status</p></div>
            <strong>{drones.length} units</strong>
          </div>
          {drones.length === 0 ? (
            <div className="admin-empty">
              <strong>No physical drones registered</strong>
              <p>Your drone models are available, but no physical units have been registered yet.</p>
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>Drone</th><th>Serial number</th><th>Status</th><th>Battery</th><th>Assigned to</th></tr></thead>
                <tbody>
                  {drones.map((drone) => (
                    <tr key={drone.id}>
                      <td><strong>{drone.name}</strong><small>{drone.modelName}</small></td>
                      <td>{drone.serialNumber}</td>
                      <td><span className={`admin-status status-${drone.status}`}>{drone.status.replace('_', ' ')}</span></td>
                      <td>{drone.batteryPct}%</td>
                      <td>{drone.assignedUserName || 'Unassigned'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="mk-panel admin-section">
          <div className="admin-section-heading">
            <div><h2>Fleet status</h2><p>Physical drone availability</p></div>
          </div>
          {overview.fleetByStatus.length === 0 ? (
            <div className="admin-empty"><strong>Fleet not yet registered</strong><p>Status information will appear when physical drones are added.</p></div>
          ) : (
            <div className="admin-status-list">
              {overview.fleetByStatus.map((item) => (
                <div key={item.status}><span className={`admin-status status-${item.status}`}>{item.status.replace('_', ' ')}</span><strong>{item.count}</strong></div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="mk-panel admin-section">
        <div className="admin-section-heading">
          <div><h2>Mission activity</h2><p>Recent missions across the platform</p></div>
          <strong>{missions.length} shown</strong>
        </div>
        {missions.length === 0 ? (
          <div className="admin-empty"><strong>No missions recorded</strong><p>Planned and completed missions will appear here.</p></div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Farmer</th><th>Drone model</th><th>Physical unit</th><th>Status</th><th>Progress</th><th>Created</th></tr></thead>
              <tbody>
                {missions.map((mission) => (
                  <tr key={mission.id}>
                    <td>{mission.farmerName}</td>
                    <td>{mission.droneModelId}</td>
                    <td>{mission.physicalDroneName || 'Not assigned'}</td>
                    <td><span className={`admin-status status-${mission.status}`}>{mission.status}</span></td>
                    <td><div className="admin-progress"><span style={{ width: `${Math.max(0, Math.min(100, mission.progressPct))}%` }} /></div><small>{mission.progressPct}%</small></td>
                    <td>{new Date(mission.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
      </section>

      <section className="mk-panel admin-section">
        <div className="admin-section-heading">
          <div><h2>Recently registered users</h2><p>Latest platform accounts</p></div>
          <strong>{users.length} shown</strong>
        </div>
        {users.length === 0 ? (
          <div className="admin-empty"><strong>No registered users found</strong></div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Registered</th></tr></thead>
              <tbody>
                {users.slice(0, 10).map((account) => (
                  <tr key={account.id}>
                    <td><strong>{account.name}</strong></td>
                    <td>{account.email}</td>
                    <td><span className="admin-role">{account.role}</span></td>
                    <td>{new Date(account.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="admin-footnote">Dashboard figures are retrieved from the Mkulima MSmart database. No simulated drone telemetry is presented as live hardware data.</p>
    </div>
  );
}