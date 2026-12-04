// import { useMemo, useState } from 'react';
// import { Link } from 'react-router-dom';

// type HealthRecord = {
//   id: string;
//   crop: string;
//   condition: string;
//   severity: string;
//   recovery: string;
//   harvest: string;
//   createdAt: string;
// };

// const HISTORY_KEY = 'mkulima.analysis.history';

// function readHistory(): HealthRecord[] {
//   try {
//     const value = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]');
//     return Array.isArray(value) ? value : [];
//   } catch {
//     return [];
//   }
// }

// export function DashboardPage() {
//   const [history] = useState<HealthRecord[]>(readHistory);
//   const totals = useMemo(() => ({
//     scans: history.length,
//     affected: history.filter((item) => item.condition !== 'healthy').length,
//     critical: history.filter((item) => item.severity === 'high').length,
//     harvest: history.filter((item) => item.harvest === 'ready').length,
//   }), [history]);

//   return (
//     <main className="mk-page">
//       <div className="mk-page-heading">
//         <div>
//           <p className="mk-eyebrow">FARM OVERVIEW</p>
//           <h1>Good farming starts with good insights.</h1>
//           <p className="mk-muted">Your farm health, crop checks and harvest outlook in one place.</p>
//         </div>
//         <Link className="mk-button mk-button-primary" to="/scan">ï¼‹ Scan a crop</Link>
//       </div>

//       <section className="mk-hero-panel">
//         <div>
//           <span className="mk-hero-kicker">MKULIMA MSMART</span>
//           <h2>Grow smarter. Harvest better.</h2>
//           <p>Use AI-assisted crop checks to spot visible issues early, monitor recovery and plan your harvest.</p>
//           <Link className="mk-button mk-button-light" to="/scan">Start crop assessment <span aria-hidden="true">â†’</span></Link>
//         </div>
//         <div className="mk-hero-art" aria-hidden="true"><span>ðŸŒ±</span><span>â˜€ï¸</span><span>ðŸŒ¾</span></div>
//       </section>

//       <section className="mk-stat-grid" aria-label="Farm monitoring summary">
//         <article className="mk-stat-card"><span className="mk-stat-icon">â–§</span><span className="mk-stat-label">Crop scans</span><strong>{totals.scans}</strong><small>Assessments saved on this device</small></article>
//         <article className="mk-stat-card"><span className="mk-stat-icon mk-orange">â—‰</span><span className="mk-stat-label">Needs attention</span><strong>{totals.affected}</strong><small>Non-healthy assessments</small></article>
//         <article className="mk-stat-card"><span className="mk-stat-icon mk-red">!</span><span className="mk-stat-label">High severity</span><strong>{totals.critical}</strong><small>Require closer inspection</small></article>
//         <article className="mk-stat-card"><span className="mk-stat-icon mk-green">âœ“</span><span className="mk-stat-label">Harvest ready</span><strong>{totals.harvest}</strong><small>Marked ready by AI assessment</small></article>
//       </section>

//       <section className="mk-content-grid">
//         <article className="mk-panel">
//           <div className="mk-panel-heading"><div><p className="mk-eyebrow">QUICK ACTIONS</p><h2>What would you like to do?</h2></div></div>
//           <div className="mk-action-list">
//             <Link to="/scan" className="mk-action-row"><span className="mk-action-icon">ðŸ“·</span><span><strong>Scan a plant</strong><small>Upload a leaf, fruit or crop photo for an AI assessment.</small></span><b>â†’</b></Link>
//             <Link to="/farms" className="mk-action-row"><span className="mk-action-icon">ðŸ—ºï¸</span><span><strong>Manage farms and fields</strong><small>Organise farm areas and prepare monitoring missions.</small></span><b>â†’</b></Link>
//             <Link to="/fleet" className="mk-action-row"><span className="mk-action-icon">ðŸš</span><span><strong>View drone fleet</strong><small>Check connected drone information and readiness.</small></span><b>â†’</b></Link>
//           </div>
//         </article>
//         <article className="mk-panel mk-history-panel">
//           <div className="mk-panel-heading"><div><p className="mk-eyebrow">RECENT ACTIVITY</p><h2>Latest crop assessments</h2></div><Link to="/scan" className="mk-text-link">New scan</Link></div>
//           {history.length === 0 ? <div className="mk-empty-state"><span>ðŸŒ¿</span><strong>No crop assessments yet</strong><p>Your saved AI assessments will appear here after your first scan.</p><Link to="/scan" className="mk-text-link">Run your first crop scan â†’</Link></div> : <div className="mk-history-list">{history.slice(0, 5).map((item) => <div className="mk-history-row" key={item.id}><span className="mk-history-dot"/><span><strong>{item.crop || 'Unknown crop'}</strong><small>{item.condition.replaceAll('_', ' ')} Â· {new Date(item.createdAt).toLocaleDateString()}</small></span><em className={`mk-pill ${item.severity === 'high' ? 'mk-pill-red' : 'mk-pill-green'}`}>{item.severity}</em></div>)}</div>}
//         </article>
//       </section>
//       <p className="mk-disclaimer">AI assessments are preliminary decision-support estimates, not confirmed diagnoses. Verify important decisions with a qualified agricultural specialist.</p>
//     </main>
//   );
// }

import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { DroneSpec } from '@droneverse/shared';
import { api } from '../../lib/api';
import { useFarmStore } from '../../store/useFarmStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useLang, useT } from '../../i18n/useLang';
import { LANGS } from './dashboardCopy';
import { FarmLog } from './FarmLog';
import './dashboard.css';

type Scan = { id: string; crop: string; condition: string; severity: string; harvest: string; createdAt: string };
type Health = 'healthy' | 'attention' | 'critical';
const KEY = 'mkulima.analysis.history'; // written by the crop assessment page (this device only)

function readScans(): Scan[] {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}
const healthOf = (s: Scan): Health => (s.severity === 'high' ? 'critical' : s.condition === 'healthy' ? 'healthy' : 'attention');
const COLORS: Record<Health, string> = { healthy: '#2f7a4f', attention: '#c78a2b', critical: '#b4493b' };

function Ring({ counts, label }: { counts: Record<Health, number>; label: string }) {
  const total = counts.healthy + counts.attention + counts.critical;
  const r = 52, c = 2 * Math.PI * r;
  let off = 0;
  const pct = total ? Math.round((counts.healthy / total) * 100) : 0;
  return (
    <svg viewBox="0 0 140 140" className="db-ring" role="img" aria-label={`${pct}% ${label}`}>
      <circle cx="70" cy="70" r={r} fill="none" stroke="#e4ebdf" strokeWidth="14" />
      {total > 0 && (['healthy', 'attention', 'critical'] as Health[]).map((k) => {
        const len = (counts[k] / total) * c;
        const el = counts[k] > 0 && <circle key={k} cx="70" cy="70" r={r} fill="none" stroke={COLORS[k]} strokeWidth="14" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-off} transform="rotate(-90 70 70)" />;
        off += len;
        return el;
      })}
      <text x="70" y="76" textAnchor="middle" fontSize="30" fontWeight="700" fill="#123b2b" fontFamily="Bricolage Grotesque, sans-serif">{total ? `${pct}%` : 'â€“'}</text>
    </svg>
  );
}

export function DashboardPage() {
  const { t, lang } = useT();
  const setLang = useLang((s) => s.setLang);
  const user = useAuthStore((s) => s.user);
  const farms = useFarmStore((s) => s.farms);
  const [farmsLoaded, setFarmsLoaded] = useState(false);
  const [drones, setDrones] = useState<DroneSpec[] | null>(null);
  const [droneErr, setDroneErr] = useState(false);
  const [scans] = useState<Scan[]>(readScans);

  useEffect(() => {
    useFarmStore.getState().loadFarms().then(() => setFarmsLoaded(true)).catch(() => setFarmsLoaded(false));
    api.listDrones().then((r) => setDrones(r.drones)).catch(() => setDroneErr(true));
  }, []);

  const d = useMemo(() => {
    const counts: Record<Health, number> = { healthy: 0, attention: 0, critical: 0 };
    const crops = new Map<string, Record<Health, number>>();
    for (const s of scans) {
      const h = healthOf(s); counts[h]++;
      const name = s.crop && s.crop.toLowerCase() !== 'unknown' ? s.crop : '?';
      const row = crops.get(name) ?? { healthy: 0, attention: 0, critical: 0 };
      row[h]++; crops.set(name, row);
    }
    return {
      counts, crops: [...crops.entries()],
      high: scans.filter((s) => s.severity === 'high'),
      ready: scans.filter((s) => s.harvest === 'ready').length,
      soon: scans.filter((s) => s.harvest === 'approaching').length,
    };
  }, [scans]);

  const name = user?.name ?? 'Demo farmer';
  const nums = { farms: farmsLoaded ? farms.length : 'â€“', fields: farmsLoaded ? farms.reduce((a, f) => a + f.fieldCount, 0) : 'â€“' };
  const pad = (s: string) => s.padEnd(30, ' ');
  const log = [
    '$ farm --summary',
    `${pad(t.scans)}${scans.length}`,
    `${pad(t.attention)}${d.counts.attention + d.counts.critical}`,
    `${pad(t.logHigh)}${d.counts.critical}`,
    `${pad(t.logHarvest)}${d.ready}`,
    '$ drones',
    t.logSim,
  ];
  const date = new Intl.DateTimeFormat(lang === 'sw' ? 'sw-KE' : 'en-KE', { dateStyle: 'full' }).format(new Date());
  const actions: [string, string, string, string][] = [
    ['/scan', t.scanCrop, t.scanHint, 'db-primary'], ['/farms', t.farmLink, t.farmHint, ''],
    ['/scan', t.harvestLink, t.harvestHint, ''], ['/fleet', t.droneLink, t.droneHint, ''],
  ];

  return (
    <div className="db">
      <header className="db-head">
        <div>
          <h1>{t.greet(new Date().getHours(), name)}</h1>
          <p className="db-sub">{farms[0]?.name ?? t.noFarm} Â· {date}</p>
        </div>
        <div className="db-lang" role="group" aria-label={t.language}>
          {LANGS.map((l) => <button key={l.code} type="button" aria-pressed={lang === l.code} onClick={() => setLang(l.code)}>{l.label}</button>)}
        </div>
      </header>

      <section className="db-welcome">
        <div className="db-welcome-copy">
          <span className="db-welcome-kicker">YOUR FARM WORKSPACE</span>
          <h2>Welcome to your farm, {name}. Make every season count.</h2>
          <p>
            Keep track of your fields, monitor crop conditions and organise
            your farming activities from one place.
          </p>
          <div className="db-welcome-links">
            <Link to="/farms">Explore my farms</Link>
            <Link to="/scan">Assess a crop <span aria-hidden="true">→</span></Link>
          </div>
        </div>
        <div className="db-welcome-image">
          <img
            src="/images/farmer-maize-inspection.jpg"
            alt="Farmer inspecting a maize crop in the field"
          />
          <span>Farming insights for better decisions</span>
        </div>
      </section>

      <nav className="db-actions" aria-label="Quick actions">
        {actions.map(([to, label, hint, cls]) => <Link key={label} to={to} className={cls}><span><strong>{label}</strong><small>{hint}</small></span><svg className="db-go" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" /></svg></Link>)}
      </nav>

      <dl className="db-strip">
        <div><dt>{t.farms}</dt><dd>{nums.farms}</dd></div>
        <div><dt>{t.fields}</dt><dd>{nums.fields}</dd></div>
        <div><dt>{t.scans}</dt><dd>{scans.length}</dd></div>
        <div><dt>{t.attention}</dt><dd>{d.counts.attention + d.counts.critical}</dd></div>
      </dl>

      <div className="db-grid">
        <div className="db-col">
          <section className="db-panel">
            <h2>{t.healthTitle}</h2>
            {scans.length === 0 ? (
              <div className="db-empty"><strong>{t.noScans}</strong><p>{t.noScansHelp}</p><Link to="/scan">{t.scanCrop}</Link></div>
            ) : (
              <>
                <div className="db-health">
                  <Ring counts={d.counts} label={t.ofHealthy} />
                  <ul className="db-legend">
                    {(['healthy', 'attention', 'critical'] as Health[]).map((k) => (
                      <li key={k}><i style={{ background: COLORS[k] }} />{k === 'healthy' ? t.healthy : k === 'attention' ? t.needs : t.critical}<b>{d.counts[k]}</b></li>
                    ))}
                  </ul>
                </div>
                <h3>{t.byCrop}</h3>
                <ul className="db-crops">
                  {d.crops.map(([crop, c]) => {
                    const tot = c.healthy + c.attention + c.critical;
                    return (
                      <li key={crop}><span>{crop}</span>
                        <div className="db-bar" aria-hidden="true">
                          {(['healthy', 'attention', 'critical'] as Health[]).map((k) => <i key={k} style={{ width: `${(c[k] / tot) * 100}%`, background: COLORS[k] }} />)}
                        </div><b>{tot}</b>
                      </li>
                    );
                  })}
                </ul>
                <p className="db-note">{t.deviceNote}</p>
              </>
            )}
          </section>

          <section className="db-panel">
            <div className="db-row"><h2>{t.recent}</h2><Link to="/scan">{t.newScan}</Link></div>
            {scans.length === 0 ? <p className="db-note">{t.recentEmpty}</p> : (
              <ul className="db-list">
                {scans.slice(0, 5).map((s) => (
                  <li key={s.id}>
                    <span><strong>{s.crop || '?'}</strong><small>{s.condition.replaceAll('_', ' ')} Â· {new Date(s.createdAt).toLocaleDateString()}</small></span>
                    <em className={`db-pill db-${healthOf(s)}`}>{s.severity}</em>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="db-col">
          <FarmLog title={t.logTitle} lines={log} />
          <section className="db-panel">
            <h2>{t.alerts}</h2>
            {d.high.length === 0 ? <p className="db-note">{t.noAlerts}</p> : (
              <ul className="db-alerts">{d.high.slice(0, 3).map((s) => <li key={s.id}>{t.alertHigh(s.crop || '?')}</li>)}</ul>
            )}
            <p className="db-note">{t.alertsNote}</p>
          </section>
          <section className="db-panel">
            <h2>{t.harvest}</h2>
            {d.ready + d.soon === 0 ? <p className="db-note">{t.harvestNone}</p> : (
              <p className="db-big"><b>{d.ready}</b> {t.ready} <b>{d.soon}</b> {t.approaching}</p>
            )}
            <p className="db-note">{t.harvestNote}</p>
          </section>
          <section className="db-panel">
            <div className="db-row"><h2>{t.drone}</h2><span className="db-sim">{t.simulated}</span></div>
            {droneErr ? <p className="db-note">{t.droneError}</p> : drones === null ? null : drones.length === 0 ? <p className="db-note">{t.droneNone}</p> : (
              <ul className="db-list">{drones.map((x) => <li key={x.id}><span><strong>{x.name}</strong><small>{x.tagline}</small></span></li>)}</ul>
            )}
            <p className="db-note">{t.droneNote}</p>
          </section>
        </div>
      </div>
      <p className="db-disclaimer">{t.disclaimer}</p>
    </div>
  );
}

