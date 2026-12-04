import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

type Assessment = {
  crop?: string;
  condition?: string;
  suspected_issue?: string;
  visible_symptoms?: string[];
  severity?: string;
  confidence?: string;
  recovery_outlook?: string;
  recovery_explanation?: string;
  harvest_readiness?: string;
  maturity_indicators?: string[];
  recommended_next_steps?: string[];
  needs_expert_confirmation?: boolean;
  limitations?: string[];
};
type ApiResponse = { result?: Assessment; model?: string; safety_notice?: string; detail?: string };
type HealthRecord = { id: string; crop: string; condition: string; severity: string; recovery: string; harvest: string; createdAt: string };
const HISTORY_KEY = 'mkulima.analysis.history';
const ANALYSIS_URL = import.meta.env.VITE_ANALYSIS_API_URL || '/analysis';

export function CropScanPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [crop, setCrop] = useState('');
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [model, setModel] = useState('');

  function selectFile(next: File | undefined) {
    setError(''); setAssessment(null);
    if (!next) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(next.type)) { setError('Please choose a JPG, PNG or WebP image.'); return; }
    if (next.size > 10 * 1024 * 1024) { setError('Image must be 10 MB or smaller.'); return; }
    setFile(next);
    setPreview(URL.createObjectURL(next));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!file) { setError('Choose a crop image before starting the assessment.'); return; }
    setBusy(true); setError(''); setAssessment(null);
    const body = new FormData(); body.append('image', file); if (crop.trim()) body.append('crop', crop.trim());
    try {
      const response = await fetch(`${ANALYSIS_URL}/analyze/leaf`, { method: 'POST', body });
      const payload = await response.json() as ApiResponse;
      if (!response.ok) throw new Error(payload.detail || 'The crop assessment could not be completed.');
      const result = payload.result ?? {};
      setAssessment(result); setModel(payload.model || 'Gemini');
      const record: HealthRecord = { id: crypto.randomUUID(), crop: result.crop || crop || 'Unknown crop', condition: result.condition || 'unclear', severity: result.severity || 'undetermined', recovery: result.recovery_outlook || 'uncertain', harvest: result.harvest_readiness || 'unknown', createdAt: new Date().toISOString() };
      let history: HealthRecord[] = [];
      try { const saved: unknown = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); history = Array.isArray(saved) ? saved as HealthRecord[] : []; } catch { history = []; }
      localStorage.setItem(HISTORY_KEY, JSON.stringify([record, ...history].slice(0, 50)));
    } catch (err) { setError(err instanceof Error ? err.message : 'Unexpected error while analysing the image.'); }
    finally { setBusy(false); }
  }

  return (
    <main className="mk-page mk-scan-page">
      <div className="mk-breadcrumb"><Link to="/dashboard">Dashboard</Link><span>/</span><span>Crop assessment</span></div>
      <div className="mk-page-heading"><div><p className="mk-eyebrow">AI crop intelligence</p><h1>Scan and understand your crop.</h1><p className="mk-muted">Upload a clear photo to receive a preliminary crop-health and maturity assessment.</p></div></div>
      <div className="mk-scan-layout">
        <form className="mk-panel mk-upload-panel" onSubmit={submit}>
          <div className="mk-panel-heading"><div><p className="mk-eyebrow">Step 1</p><h2>Upload crop image</h2></div><span className="mk-step-badge">01</span></div>
          <label className="mk-field-label" htmlFor="crop-type">Crop type <span>Optional</span></label>
          <select id="crop-type" value={crop} onChange={(e) => setCrop(e.target.value)} className="mk-select"><option value="">Let AI identify the crop</option>{['Maize','Beans','Tomato','Potato','Wheat','Rice','Sorghum','Coffee','Tea','Banana','Avocado','Mango','Other'].map((item) => <option key={item}>{item}</option>)}</select>
          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="mk-hidden-input" onChange={(e) => selectFile(e.target.files?.[0])}/>
          <button type="button" className={`mk-dropzone ${preview ? 'mk-dropzone-filled' : ''}`} onClick={() => inputRef.current?.click()}>
            {preview ? <img src={preview} alt="Selected crop preview"/> : <><span className="mk-upload-icon"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V6M6 11l6-6 6 6"/></svg></span><strong>Choose a crop photo</strong><span>Click to browse your device</span><small>JPG, PNG or WebP. Maximum 10 MB.</small></>}
          </button>
          {file && <div className="mk-file-meta"><span>Selected: {file.name}</span><button type="button" onClick={() => { setFile(null); setPreview(''); if (inputRef.current) inputRef.current.value = ''; }}>Remove</button></div>}
          {error && <p className="mk-error" role="alert">{error}</p>}
          <button className="mk-button mk-button-primary mk-full-button" type="submit" disabled={busy || !file}>{busy ? 'Assessing image…' : 'Run crop assessment'}</button>
          <p className="mk-small-note">For best results, use a well-lit, in-focus image showing the affected plant part clearly.</p>
        </form>

        <section className="mk-panel mk-result-panel" aria-live="polite">
          <div className="mk-panel-heading"><div><p className="mk-eyebrow">Step 2</p><h2>Assessment results</h2></div><span className="mk-step-badge">02</span></div>
          {!assessment ? <div className="mk-empty-state mk-result-empty"><strong>Your crop insights will appear here</strong><p>Upload a photo and run the assessment. Results include visible symptoms, severity, recovery outlook and harvest readiness.</p></div> : <div className="mk-results">
            <div className="mk-result-top"><div><span className="mk-result-label">Identified crop</span><h3>{assessment.crop || crop || 'Unknown crop'}</h3></div><span className="mk-pill mk-pill-neutral">{assessment.confidence || 'Confidence unknown'} confidence</span></div>
            <div className="mk-result-cards"><div><span>Plant condition</span><strong>{(assessment.condition || 'unclear').replaceAll('_',' ')}</strong></div><div><span>Severity</span><strong>{assessment.severity || 'Undetermined'}</strong></div><div><span>Recovery outlook</span><strong>{(assessment.recovery_outlook || 'uncertain').replaceAll('_',' ')}</strong></div><div><span>Harvest readiness</span><strong>{(assessment.harvest_readiness || 'unknown').replaceAll('_',' ')}</strong></div></div>
            <section className="mk-result-section"><h4>Possible issue</h4><p>{assessment.suspected_issue || 'No specific issue could be identified from this image.'}</p></section>
            <section className="mk-result-section"><h4>Visible symptoms</h4>{assessment.visible_symptoms?.length ? <ul>{assessment.visible_symptoms.map((item, i) => <li key={i}>{item}</li>)}</ul> : <p>No clear symptoms listed.</p>}</section>
            <section className="mk-result-section"><h4>Recovery outlook</h4><p>{assessment.recovery_explanation || 'The recovery outlook is uncertain and should be checked through follow-up observation.'}</p></section>
            <section className="mk-result-section"><h4>Maturity indicators</h4>{assessment.maturity_indicators?.length ? <ul>{assessment.maturity_indicators.map((item, i) => <li key={i}>{item}</li>)}</ul> : <p>No maturity indicators could be reliably assessed.</p>}</section>
            <section className="mk-result-section"><h4>Suggested next steps</h4>{assessment.recommended_next_steps?.length ? <ul>{assessment.recommended_next_steps.map((item, i) => <li key={i}>{item}</li>)}</ul> : <p>Take another clear image and seek local agricultural guidance.</p>}</section>
            {assessment.limitations?.length ? <section className="mk-result-section mk-caution"><h4>Assessment limitations</h4><ul>{assessment.limitations.map((item, i) => <li key={i}>{item}</li>)}</ul></section> : null}
            <p className="mk-model-note">Analysis model: {model}. AI output is a preliminary estimate, not a confirmed diagnosis.</p>
          </div>}
        </section>
      </div>
      <p className="mk-disclaimer">Do not use this assessment alone to decide on chemical treatment, crop removal or other high-impact actions. Confirm with an agricultural extension officer or qualified specialist.</p>
    </main>
  );
}