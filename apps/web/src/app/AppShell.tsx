import { NavLink, Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { TelemetryStatus } from '../features/live-flight/TelemetryStatus';

export function AppShell() {
  const { user, loading, logout } = useAuthStore();
  if (loading) return <div className="mk-loading">Loading Mkulima MSmart…</div>;
  if (!user) return <Navigate to="/login" replace />;
  const navClass = ({ isActive }: { isActive: boolean }) => `mk-nav-link${isActive ? ' mk-nav-active' : ''}`;

  return <div className="mk-app-shell">
    <aside className="mk-sidebar">
      <NavLink to="/" className="mk-brand"><span className="mk-brand-mark">M</span><span><strong>Mkulima</strong><small>MSMART</small></span></NavLink>
      <div className="mk-nav-caption">WORKSPACE</div>
      <nav className="mk-nav">
        <NavLink to="/" end className={navClass}><span>⌂</span>Dashboard</NavLink>
        <NavLink to="/scan" className={navClass}><span>⌕</span>Crop assessment</NavLink>
        <NavLink to="/farms" className={navClass}><span>▦</span>Farms & fields</NavLink>
        <NavLink to="/fleet" className={navClass}><span>✣</span>Drone fleet</NavLink>
        <NavLink to="/preflight" className={navClass}><span>↗</span>Flight readiness</NavLink>
      </nav>
      <div className="mk-sidebar-bottom"><div className="mk-solar-card"><span>☀</span><strong>Solar drone monitoring</strong><small>Hardware integration planned</small></div><button onClick={logout} className="mk-logout">↪ Sign out</button></div>
    </aside>
    <div className="mk-main-column"><header className="mk-topbar"><div><span className="mk-topbar-title">Farm intelligence</span><span className="mk-topbar-subtitle">Smart farming · Sustainable technology · Better harvests</span></div><div className="mk-user-chip"><span className="mk-avatar">{user.name.slice(0,1).toUpperCase()}</span><span><strong>{user.name}</strong><small>Farmer account</small></span></div></header><TelemetryStatus/><div className="mk-main-content"><Outlet/></div></div>
  </div>;
}
