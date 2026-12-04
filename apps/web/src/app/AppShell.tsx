import { useEffect, useState } from 'react';
import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { TelemetryStatus } from '../features/live-flight/TelemetryStatus';
import { useT } from '../i18n/useLang';
import './cardnav.css';
import './pages-theme.css';

const BYPASS_LOGIN = import.meta.env.DEV && import.meta.env.VITE_BYPASS_LOGIN === 'true';

export function AppShell() {
  const { user: signedIn, loading, logout } = useAuthStore();
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!BYPASS_LOGIN) {
    if (loading) return <div className="mk-loading">{t.loading}</div>;
    if (!signedIn) return <Navigate to="/login" replace />;
  }

  const name = signedIn?.name ?? 'Demo farmer';
  const isAdmin = signedIn?.role === 'owner' || signedIn?.role === 'manager';

  const cards = [
    {
      label: t.navFarm,
      tone: 'forest',
      links: [['/dashboard', t.dashboard], ['/farms', t.farmsFields]],
    },
    {
      label: t.navCrops,
      tone: 'sage',
      links: [['/scan', t.cropAssessment]],
    },
    {
      label: t.navDrones,
      tone: 'soil',
      links: [
        ['/fleet', t.droneFleet],
        ['/preflight', t.preflight],
        ['/simulation', 'Drone simulation'],
      ],
    },
  ] as const;

  return (
    <div className="cn-root">
      <nav className={`cn${open ? ' cn-open' : ''}`} aria-label="Main">
        <div className="cn-box">
          <div className="cn-bar">
            <button
              type="button"
              className="cn-toggle"
              aria-expanded={open}
              aria-controls="cn-panel"
              onClick={() => setOpen(!open)}
            >
              <span className="cn-burger" aria-hidden="true"><i /><i /></span>
              {open ? t.close : t.menu}
            </button>

            <NavLink to="/dashboard" className="cn-logo">
              <span aria-hidden="true">M</span>Mkulima MSmart
            </NavLink>

            <span className="cn-user" title={name}>
              {name.slice(0, 1).toUpperCase()}
            </span>

            <button type="button" className="cn-out" onClick={logout}>
              {t.signOut}
            </button>
          </div>

          <div className="cn-panel" id="cn-panel">
            <div>
              <ul className="cn-cards">
                {cards.map((c) => (
                  <li key={c.label} className={`cn-card cn-${c.tone}`}>
                    <strong>{c.label}</strong>
                    {c.links.map(([to, label]) => (
                      <NavLink key={to} to={to} tabIndex={open ? 0 : -1}>
                        {label}
                      </NavLink>
                    ))}
                  </li>
                ))}

                {isAdmin && (
                  <li className="cn-card cn-forest">
                    <strong>Administration</strong>
                    <NavLink to="/admin" tabIndex={open ? 0 : -1}>
                      Admin operations
                    </NavLink>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </nav>

      <div className="cn-status">
        <TelemetryStatus />
      </div>

      <main className="cn-content">
        <Outlet />
      </main>
    </div>
  );
}