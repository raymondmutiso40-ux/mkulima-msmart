import { useEffect, useMemo, useRef, useState } from 'react';
import './simulation.css';

type MissionStatus = 'Ready' | 'Taking off' | 'Scanning' | 'Spraying' | 'Returning' | 'Completed' | 'Paused' | 'Aborted';
type Finding = {
  id: string;
  label: string;
  detail: string;
  severity: 'High' | 'Medium' | 'Low';
  x: number;
  y: number;
  action: string;
};

const findings: Finding[] = [
  { id: 'D-014', label: 'Northern leaf blight', detail: 'Maize Â· confidence 94%', severity: 'High', x: 29, y: 31, action: 'Targeted treatment zone A' },
  { id: 'D-021', label: 'Fall armyworm risk', detail: 'Maize Â· confidence 87%', severity: 'High', x: 61, y: 54, action: 'Targeted treatment zone B' },
  { id: 'H-008', label: 'Harvest-ready crop', detail: 'Maize Â· maturity estimate 96%', severity: 'Low', x: 79, y: 25, action: 'Harvest inspection recommended' },
  { id: 'P-006', label: 'Plant stress / possible loss', detail: 'Sparse canopy Â· confidence 82%', severity: 'Medium', x: 43, y: 73, action: 'Field verification required' },
];

const flightPath = [
  { x: 105, y: 105 }, { x: 850, y: 105 }, { x: 850, y: 185 },
  { x: 145, y: 185 }, { x: 145, y: 265 }, { x: 850, y: 265 },
  { x: 850, y: 345 }, { x: 145, y: 345 }, { x: 145, y: 415 },
  { x: 500, y: 415 },
];

function dronePosition(progress: number) {
  const scaled = Math.min(99.9, Math.max(0, progress)) / 100 * (flightPath.length - 1);
  const index = Math.floor(scaled);
  const fraction = scaled - index;
  const from = flightPath[index]!;
  const to = flightPath[Math.min(index + 1, flightPath.length - 1)]!;
  return { x: from.x + (to.x - from.x) * fraction, y: from.y + (to.y - from.y) * fraction };
}

function phaseFor(progress: number): MissionStatus {
  if (progress >= 100) return 'Completed';
  if (progress < 8) return 'Taking off';
  if (progress < 65) return 'Scanning';
  if (progress < 82) return 'Spraying';
  return 'Returning';
}

export function SimulationPage() {
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState<MissionStatus>('Ready');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [scannerEnabled, setScannerEnabled] = useState(true);
  const [showDiseases, setShowDiseases] = useState(true);
  const [showSpray, setShowSpray] = useState(true);
  const [events, setEvents] = useState<string[]>([
    'Simulation loaded. Drone is on the charging pad.',
    'Pre-flight checks passed. Camera and multispectral scanner online.',
  ]);
  const [detectedFindings, setDetectedFindings] = useState<string[]>([]);
  const [selectedFinding, setSelectedFinding] = useState<string>('');
  const audioRef = useRef<AudioContext | null>(null);
  const milestonesRef = useRef<Set<number>>(new Set());
  const position = useMemo(() => dronePosition(progress), [progress]);
  const battery = Math.max(48, Math.round(100 - progress * 0.42));
  const visibleFindings = findings.filter((item) => detectedFindings.includes(item.id));
  const selected = visibleFindings.find((item) => item.id === selectedFinding) ?? visibleFindings[0];

  function tone(frequency = 660, duration = 0.12) {
    if (!soundEnabled) return;
    try {
      const AudioContextConstructor = window.AudioContext;
      const context = audioRef.current ?? new AudioContextConstructor();
      audioRef.current = context;
      void context.resume();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, context.currentTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + duration + 0.02);
    } catch {
      // Audio is optional; simulation controls continue to work if browser audio is unavailable.
    }
  }

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setProgress((current) => {
        const next = Math.min(100, current + 0.65);
        const milestones = [
          { at: 8, message: 'Take-off complete. Climbing to survey altitude.', hz: 520, findingId: null, requiresCamera: false, requiresScanner: false },
          { at: 18, message: 'RGB camera capture: first image strip recorded.', hz: 740, findingId: null, requiresCamera: true, requiresScanner: false },
          { at: 32, message: 'Scanner flagged Northern leaf blight in zone A.', hz: 880, findingId: 'D-014', requiresCamera: false, requiresScanner: true },
          { at: 49, message: 'Scanner flagged possible fall armyworm activity in zone B.', hz: 880, findingId: 'D-021', requiresCamera: false, requiresScanner: true },
          { at: 57, message: 'Scanner detected a crop stress area. Field verification recommended.', hz: 780, findingId: 'P-006', requiresCamera: false, requiresScanner: true },
          { at: 61, message: 'Crop maturity scan completed. Harvest inspection recommended.', hz: 760, findingId: 'H-008', requiresCamera: false, requiresScanner: true },
          { at: 65, message: 'Survey pass complete. Generating targeted spray plan.', hz: 620, findingId: null, requiresCamera: false, requiresScanner: false },
          { at: 72, message: 'Simulated spot-spraying started in zones A and B.', hz: 460, findingId: null, requiresCamera: false, requiresScanner: false },
          { at: 82, message: 'Treatment pass complete. No blanket spraying performed.', hz: 700, findingId: null, requiresCamera: false, requiresScanner: false },
          { at: 94, message: 'Return-to-home route active. Battery reserve is healthy.', hz: 540, findingId: null, requiresCamera: false, requiresScanner: false },
          { at: 100, message: 'Mission completed. Results saved to this simulation report.', hz: 920, findingId: null, requiresCamera: false, requiresScanner: false },
        ];
        for (const milestone of milestones) {
          if (next >= milestone.at && !milestonesRef.current.has(milestone.at)) {
            milestonesRef.current.add(milestone.at);

            if (milestone.requiresCamera && !cameraEnabled) {
              setEvents((previous) => ['Camera is offline. Image capture skipped.', ...previous].slice(0, 9));
              continue;
            }

            if (milestone.requiresScanner && !scannerEnabled) {
              setEvents((previous) => ['Scanner is offline. This crop detection was skipped.', ...previous].slice(0, 9));
              continue;
            }

            if (milestone.findingId) {
              setDetectedFindings((previous) =>
                previous.includes(milestone.findingId!)
                  ? previous
                  : [...previous, milestone.findingId!]
              );
              setSelectedFinding((previous) => previous || milestone.findingId!);
            }

            const treatmentZones = [
              ...(detectedFindings.includes('D-014') ? ['zone A'] : []),
              ...(detectedFindings.includes('D-021') ? ['zone B'] : []),
            ];
            const zoneSummary = treatmentZones.join(' and ');
            let eventMessage = milestone.message;

            if (milestone.at === 65) {
              eventMessage = treatmentZones.length
                ? `Survey complete. Targeted treatment planned for ${zoneSummary}.`
                : 'Survey complete. No eligible treatment zones detected.';
            } else if (milestone.at === 72) {
              eventMessage = treatmentZones.length
                ? `Simulated spot-spraying started in ${zoneSummary}.`
                : 'No eligible treatment zones. Simulated spraying skipped.';
            } else if (milestone.at === 82) {
              eventMessage = treatmentZones.length
                ? `Targeted treatment complete in ${zoneSummary}. No blanket spraying performed.`
                : 'Treatment phase complete. No spraying was required.';
            }

            setEvents((previous) => [eventMessage, ...previous].slice(0, 9));
            if (soundEnabled) {
              window.setTimeout(() => tone(milestone.hz, 0.16), 0);
            }
          }
        }
        if (next >= 100) {
          setRunning(false);
          setStatus('Completed');
        } else {
          setStatus(phaseFor(next));
        }
        return next;
      });
    }, 160);
    return () => window.clearInterval(timer);
  }, [running, soundEnabled, cameraEnabled, scannerEnabled, detectedFindings]);

  useEffect(() => () => {
    if (audioRef.current) void audioRef.current.close();
  }, []);

  function startMission() {
    if (progress >= 100 || status === 'Aborted') {
      setProgress(0);
      milestonesRef.current.clear();
      setDetectedFindings([]);
      setSelectedFinding('');
      setEvents(['New simulated mission prepared. Pre-flight checks passed.']);
    }
    setStatus('Taking off');
    setRunning(true);
    tone(520, 0.2);
  }

  function pauseMission() {
    setRunning(false);
    setStatus('Paused');
    setEvents((previous) => ['Mission paused by operator.', ...previous].slice(0, 9));
    tone(330, 0.12);
  }

  function abortMission() {
    setRunning(false);
    setStatus('Aborted');
    setEvents((previous) => ['Mission aborted by operator. Drone is held in simulation.', ...previous].slice(0, 9));
    tone(220, 0.25);
  }

  const isActive = running || status === 'Paused';
  const droneState = running ? status : status;

  return (
    <main className="mk-page msim-page">
      <div className="mk-page-heading msim-heading">
        <div>
          <p className="mk-eyebrow">MISSION CONTROL / DIGITAL TWIN</p>
          <h1>Drone simulation</h1>
          <p className="mk-muted">Run a virtual crop survey, inspect detections and simulate targeted treatment.</p>
        </div>
        <div className="msim-sim-badge"><span /> SIMULATION MODE Â· NO REAL SPRAYING</div>
      </div>

      <section className="msim-summary">
        <div><span className="msim-summary-label">MISSION STATUS</span><strong>{droneState}</strong><small>MSM-SIM-0007</small></div>
        <div><span className="msim-summary-label">FLIGHT PROGRESS</span><strong>{Math.round(progress)}%</strong><div className="msim-progress"><i style={{ width: `${progress}%` }} /></div></div>
        <div><span className="msim-summary-label">BATTERY</span><strong>{battery}%</strong><small>Estimated remaining</small></div>
        <div><span className="msim-summary-label">ALTITUDE</span><strong>{running ? '24.0' : progress ? '0.0' : '0.0'} m</strong><small>Survey target: 24 m</small></div>
        <div><span className="msim-summary-label">AREA SURVEYED</span><strong>{(progress * 0.084).toFixed(1)} ha</strong><small>Demo field Â· 8.4 ha</small></div>
      </section>

      <div className="msim-layout">
        <section className="msim-main-column">
          <div className="msim-card msim-map-card">
            <div className="msim-card-head">
              <div><span className="msim-kicker">LIVE FLIGHT MAP</span><h2>Demo maize farm Â· Nakuru County</h2></div>
              <span className="msim-live"><i /> {running ? 'LIVE SIMULATION' : 'SIMULATION VIEW'}</span>
            </div>
            <div className="msim-map-wrap">
              <svg className="msim-map" viewBox="0 0 1000 500" role="img" aria-label="Simulated farm map with drone flight path and crop findings">
                <defs>
                  <pattern id="msimField" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
                    <rect width="24" height="24" fill="#e5efcf" />
                    <path d="M0 0V24" stroke="#a7c58d" strokeWidth="7" opacity=".7" />
                  </pattern>
                  <pattern id="msimTreated" width="12" height="12" patternUnits="userSpaceOnUse">
                    <rect width="12" height="12" fill="#dcebd0" />
                    <path d="M0 0L12 12M12 0L0 12" stroke="#6eaa70" strokeWidth="1" opacity=".65" />
                  </pattern>
                </defs>
                <rect width="1000" height="500" fill="#edf2e6" />
                <path d="M0 70 Q160 20 300 65 T600 58 T1000 75" fill="none" stroke="#d5dfca" strokeWidth="28" />
                <path d="M0 455 Q240 420 470 455 T1000 435" fill="none" stroke="#d5dfca" strokeWidth="24" />
                <path d="M70 65 L930 65 L930 440 L70 440 Z" fill="url(#msimField)" stroke="#729b68" strokeWidth="4" />
                <path d="M95 95 L905 95 L905 410 L95 410 Z" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="10 8" />
                <path d="M105 105 H850 V185 H145 V265 H850 V345 H145 V415 H500" fill="none" stroke="#4d7eab" strokeWidth="5" strokeDasharray="13 9" opacity=".9" />
                {showSpray && progress >= 72 && detectedFindings.includes('D-014') && <g opacity=".7"><circle cx="310" cy="185" r="55" fill="url(#msimTreated)" stroke="#4f9b62" strokeWidth="3" /></g>}
                {showSpray && progress >= 72 && detectedFindings.includes('D-021') && <g opacity=".7"><circle cx="690" cy="265" r="60" fill="url(#msimTreated)" stroke="#4f9b62" strokeWidth="3" /></g>}
                {showDiseases && visibleFindings.map((finding) => (
                  <g key={finding.id} transform={`translate(${finding.x * 10},${finding.y * 5})`} className="msim-map-marker" onClick={() => setSelectedFinding(finding.id)} role="button" tabIndex={0}>
                    <circle r="18" fill={finding.severity === 'High' ? '#e46f5d' : finding.severity === 'Medium' ? '#e4ae4e' : '#4e9b67'} opacity=".2" />
                    <circle r="9" fill={finding.severity === 'High' ? '#d65d4d' : finding.severity === 'Medium' ? '#d99a36' : '#438d5a'} stroke="#fff" strokeWidth="3" />
                  </g>
                ))}
                <g transform={`translate(${position.x},${position.y})`}>
                  <circle r="29" fill="#1b6748" opacity=".16" />
                  <circle r="17" fill="#fff" stroke="#1b6748" strokeWidth="3" />
                  <path d="M-21 -4H21M-4 -21V21M-13 -13L13 13M13 -13L-13 13" stroke="#1b6748" strokeWidth="4" strokeLinecap="round" />
                  <circle r="5" fill="#d8edaa" />
                </g>
                <g transform="translate(82 88)"><rect width="124" height="30" rx="7" fill="#fff" opacity=".92"/><text x="12" y="20" fontSize="13" fill="#315b3b" fontWeight="700">FIELD A Â· 8.4 ha</text></g>
                <g transform="translate(820 390)"><rect width="92" height="30" rx="7" fill="#fff" opacity=".92"/><text x="12" y="20" fontSize="12" fill="#315b3b">N â†‘</text><path d="M72 21V8l-6 7m6-7l6 7" fill="none" stroke="#315b3b" strokeWidth="2"/></g>
              </svg>
              <div className="msim-map-legend">
                <span><i className="legend-drone" /> Drone</span><span><i className="legend-disease" /> Disease / pest</span><span><i className="legend-harvest" /> Harvest ready</span><span><i className="legend-spray" /> Simulated spray zone</span>
              </div>
            </div>
            <div className="msim-map-controls">
              <label><input type="checkbox" checked={showDiseases} onChange={(event) => setShowDiseases(event.target.checked)} /> Detection markers</label>
              <label><input type="checkbox" checked={showSpray} onChange={(event) => setShowSpray(event.target.checked)} /> Treatment coverage</label>
              <span>GPS: -0.3031, 36.0800 Â· DEMO COORDINATES</span>
            </div>
          </div>

          <div className="msim-controls-row">
            <div className="msim-card msim-control-card">
              <div className="msim-card-head"><div><span className="msim-kicker">MISSION CONTROLS</span><h2>Flight operations</h2></div><span className={`msim-status msim-status-${status.toLowerCase().replace(' ', '-')}`}>{status}</span></div>
              <div className="msim-buttons">
                {!running && <button className="msim-btn msim-btn-start" onClick={startMission}>{progress > 0 && progress < 100 && status === 'Paused' ? 'â–¶ Resume mission' : progress >= 100 || status === 'Aborted' ? 'â†» Run again' : 'â–¶ Start mission'}</button>}
                {running && <button className="msim-btn msim-btn-pause" onClick={pauseMission}>â…¡ Pause</button>}
                <button className="msim-btn msim-btn-stop" onClick={abortMission} disabled={!isActive}>â–  Abort</button>
                <button className={`msim-btn msim-btn-sound ${soundEnabled ? 'is-on' : ''}`} onClick={() => { setSoundEnabled((value) => !value); if (!soundEnabled) { setTimeout(() => tone(740, 0.12), 0); } }}>{soundEnabled ? 'ðŸ”Š Sound on' : 'ðŸ”‡ Sound off'}</button>
              </div>
              <p className="msim-control-note">Controls operate a virtual drone only. Real aircraft commands are not connected.</p>
            </div>
            <div className="msim-card msim-check-card">
              <div className="msim-card-head"><div><span className="msim-kicker">ONBOARD SYSTEMS</span><h2>Camera & scanner</h2></div><span className="msim-ready-dot">â— ONLINE</span></div>
              <div className="msim-system-row"><span className="msim-system-icon">â–£</span><div><strong>RGB camera</strong><small>20 MP Â· image capture</small></div><button onClick={() => setCameraEnabled((value) => !value)} className={cameraEnabled ? 'msim-toggle on' : 'msim-toggle'}>{cameraEnabled ? 'ON' : 'OFF'}</button></div>
              <div className="msim-system-row"><span className="msim-system-icon">âŒ</span><div><strong>Multispectral scanner</strong><small>Crop health index Â· NDVI simulation</small></div><button onClick={() => setScannerEnabled((value) => !value)} className={scannerEnabled ? 'msim-toggle on' : 'msim-toggle'}>{scannerEnabled ? 'ON' : 'OFF'}</button></div>
            </div>
          </div>

          <div className="msim-card msim-camera-card">
            <div className="msim-card-head"><div><span className="msim-kicker">ONBOARD VIEW</span><h2>Camera & scanner feed</h2></div><span className="msim-feed-label">{cameraEnabled ? 'CAM 01 Â· SIMULATED FEED' : 'CAMERA OFF'}</span></div>
            <div className="msim-feed-grid">
              <div className={`msim-feed ${!cameraEnabled ? 'feed-off' : ''}`}>
                {cameraEnabled ? <svg viewBox="0 0 600 240" role="img" aria-label="Illustrative camera view of maize crop rows"><defs><linearGradient id="camSky" x2="0" y2="1"><stop stopColor="#b7d7e2"/><stop offset="1" stopColor="#e8edcf"/></linearGradient></defs><rect width="600" height="240" fill="url(#camSky)"/><path d="M0 110L600 95V240H0Z" fill="#8da96c"/>{Array.from({length:13},(_,i)=><path key={i} d={`M${i*52-40} 240 Q${i*52+12} 150 ${i*52+18} 105`} stroke="#356f3d" strokeWidth="13" fill="none"/>) }<path d="M0 205L600 170" stroke="#d2bd82" strokeWidth="7" opacity=".7"/><rect x="18" y="16" width="144" height="27" rx="5" fill="#102c1f" opacity=".7"/><text x="30" y="34" fill="#fff" fontSize="12">RGB Â· CAPTURE PREVIEW</text><path d="M245 70h110v85H245z" fill="none" stroke="#f8f7e8" strokeWidth="2" strokeDasharray="7 5"/></svg> : <div className="msim-feed-disabled">Camera feed disabled</div>}
                <span className="msim-feed-time">REC â— {Math.floor(progress * 0.8)}s</span>
              </div>
              <div className="msim-scan-readout">
                <div className="msim-scan-head"><strong>Scanner readings</strong><span>{scannerEnabled ? 'ACTIVE' : 'OFFLINE'}</span></div>
                {scannerEnabled ? <><div className="msim-ndvi"><span>NDVI</span><strong>{(0.82 - (progress / 100) * 0.08).toFixed(2)}</strong><small>Healthy vegetation baseline</small></div><div className="msim-spectrum"><i/><i/><i/><i/><i/><i/><i/><i/></div><div className="msim-scan-values"><span>Red edge <b>0.64</b></span><span>Canopy <b>78%</b></span><span>Stress zones <b>3</b></span></div></> : <div className="msim-feed-disabled">Scanner is switched off</div>}
              </div>
            </div>
          </div>
        </section>

        <aside className="msim-side-column">
          <div className="msim-card">
            <div className="msim-card-head"><div><span className="msim-kicker">AI CROP ASSESSMENT</span><h2>Farm findings</h2></div><span className="msim-count">{visibleFindings.length}</span></div>
            <p className="msim-side-intro">Simulated findings appear as the drone scans the field. Select a finding to inspect its location and recommended next step.</p>
            <div className="msim-findings">
              {visibleFindings.map((finding) => <button key={finding.id} onClick={() => setSelectedFinding(finding.id)} className={`msim-finding ${selectedFinding === finding.id ? 'selected' : ''}`}>
                <span className={`msim-finding-dot severity-${finding.severity.toLowerCase()}`} />
                <span className="msim-finding-copy"><strong>{finding.label}</strong><small>{finding.detail}</small></span>
                <span className={`msim-severity severity-${finding.severity.toLowerCase()}`}>{finding.severity}</span>
              </button>)}
            </div>
            <div className="msim-selected-detail">
              {selected ? (
                <>
                  <span className="msim-kicker">SELECTED LOCATION Â· {selected.id}</span>
                  <strong>{selected.label}</strong>
                  <p>{selected.action}</p>
                  <small>Grid reference: {selected.x.toFixed(1)}% E / {selected.y.toFixed(1)}% N</small>
                </>
              ) : (
                <>
                  <span className="msim-kicker">AWAITING SCAN</span>
                  <strong>No findings detected yet</strong>
                  <p>Start the simulated mission. Findings will appear as the drone scans the field.</p>
                </>
              )}
            </div>
          </div>

          <div className="msim-card">
            <div className="msim-card-head"><div><span className="msim-kicker">MISSION ACTIVITY</span><h2>Event timeline</h2></div><span className="msim-timeline-count">{events.length} events</span></div>
            <div className="msim-timeline">{events.map((event, index) => <div className="msim-event" key={`${event}-${index}`}><i/><span>{event}</span></div>)}</div>
          </div>

          <div className="msim-card msim-harvest-card">
            <span className="msim-kicker">FIELD SUMMARY</span>
            <h2>Harvest outlook</h2>
            <div className="msim-harvest-number">1 <small>zone ready for inspection</small></div>
            <div className="msim-harvest-meter"><i style={{ width: '76%' }}/></div>
            <p>Harvest readiness is a simulated estimate. Confirm crop maturity in the field before harvesting.</p>
          </div>
        </aside>
      </div>
      <p className="msim-disclaimer">Demonstration only: crop findings, coordinates, camera imagery, scanner values, battery and pesticide application are simulated. Disease identification and treatment recommendations require field verification and agronomist approval before real-world use.</p>
    </main>
  );
}







