import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

type HealthRecord = {
  id: string;
  crop: string;
  condition: string;
  severity: string;
  recovery: string;
  harvest: string;
  createdAt: string;
};

const HISTORY_KEY = 'mkulima.analysis.history';

function readHistory(): HealthRecord[] {
  try {
    const value = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function DashboardPage() {
  const [history] = useState<HealthRecord[]>(readHistory);
  const totals = useMemo(() => ({
    scans: history.length,
    affected: history.filter((item) => item.condition !== 'healthy').length,
    critical: history.filter((item) => item.severity === 'high').length,
    harvest: history.filter((item) => item.harvest === 'ready').length,
  }), [history]);

  return (
    <main className="mk-page">
      <div className="mk-page-heading">
        <div>
          <p className="mk-eyebrow">FARM OVERVIEW</p>
          <h1>Good farming starts with good insights.</h1>
          <p className="mk-muted">Your farm health, crop checks and harvest outlook in one place.</p>
        </div>
        <Link className="mk-button mk-button-primary" to="/scan">＋ Scan a crop</Link>
      </div>

      <section className="mk-hero-panel">
        <div>
          <span className="mk-hero-kicker">MKULIMA MSMART</span>
          <h2>Grow smarter. Harvest better.</h2>
          <p>Use AI-assisted crop checks to spot visible issues early, monitor recovery and plan your harvest.</p>
          <Link className="mk-button mk-button-light" to="/scan">Start crop assessment <span aria-hidden="true">→</span></Link>
        </div>
        <div className="mk-hero-art" aria-hidden="true"><span>🌱</span><span>☀️</span><span>🌾</span></div>
      </section>

      <section className="mk-stat-grid" aria-label="Farm monitoring summary">
        <article className="mk-stat-card"><span className="mk-stat-icon">▧</span><span className="mk-stat-label">Crop scans</span><strong>{totals.scans}</strong><small>Assessments saved on this device</small></article>
        <article className="mk-stat-card"><span className="mk-stat-icon mk-orange">◉</span><span className="mk-stat-label">Needs attention</span><strong>{totals.affected}</strong><small>Non-healthy assessments</small></article>
        <article className="mk-stat-card"><span className="mk-stat-icon mk-red">!</span><span className="mk-stat-label">High severity</span><strong>{totals.critical}</strong><small>Require closer inspection</small></article>
        <article className="mk-stat-card"><span className="mk-stat-icon mk-green">✓</span><span className="mk-stat-label">Harvest ready</span><strong>{totals.harvest}</strong><small>Marked ready by AI assessment</small></article>
      </section>

      <section className="mk-content-grid">
        <article className="mk-panel">
          <div className="mk-panel-heading"><div><p className="mk-eyebrow">QUICK ACTIONS</p><h2>What would you like to do?</h2></div></div>
          <div className="mk-action-list">
            <Link to="/scan" className="mk-action-row"><span className="mk-action-icon">📷</span><span><strong>Scan a plant</strong><small>Upload a leaf, fruit or crop photo for an AI assessment.</small></span><b>→</b></Link>
            <Link to="/farms" className="mk-action-row"><span className="mk-action-icon">🗺️</span><span><strong>Manage farms and fields</strong><small>Organise farm areas and prepare monitoring missions.</small></span><b>→</b></Link>
            <Link to="/fleet" className="mk-action-row"><span className="mk-action-icon">🚁</span><span><strong>View drone fleet</strong><small>Check connected drone information and readiness.</small></span><b>→</b></Link>
          </div>
        </article>
        <article className="mk-panel mk-history-panel">
          <div className="mk-panel-heading"><div><p className="mk-eyebrow">RECENT ACTIVITY</p><h2>Latest crop assessments</h2></div><Link to="/scan" className="mk-text-link">New scan</Link></div>
          {history.length === 0 ? <div className="mk-empty-state"><span>🌿</span><strong>No crop assessments yet</strong><p>Your saved AI assessments will appear here after your first scan.</p><Link to="/scan" className="mk-text-link">Run your first crop scan →</Link></div> : <div className="mk-history-list">{history.slice(0, 5).map((item) => <div className="mk-history-row" key={item.id}><span className="mk-history-dot"/><span><strong>{item.crop || 'Unknown crop'}</strong><small>{item.condition.replaceAll('_', ' ')} · {new Date(item.createdAt).toLocaleDateString()}</small></span><em className={`mk-pill ${item.severity === 'high' ? 'mk-pill-red' : 'mk-pill-green'}`}>{item.severity}</em></div>)}</div>}
        </article>
      </section>
      <p className="mk-disclaimer">AI assessments are preliminary decision-support estimates, not confirmed diagnoses. Verify important decisions with a qualified agricultural specialist.</p>
    </main>
  );
}
