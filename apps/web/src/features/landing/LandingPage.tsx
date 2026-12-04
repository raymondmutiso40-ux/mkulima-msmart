import { useState } from 'react';
import { Link } from 'react-router-dom';
import { copy, type Lang } from './copy';
import './landing.css';

// Swap to '/images/landing/farmer-phone.jpg' to use the other photo.
const HERO_PHOTO = '/images/landing/scan-leaf.jpg';
const LANG_KEY = 'mkulima.lang';
function initialLang(): Lang {
  try {
    const v = localStorage.getItem(LANG_KEY);
    if (v === 'en' || v === 'sw') return v;
  } catch { /* storage unavailable */ }
  return 'en';
}

export function LandingPage() {
  const [lang, setLang] = useState<Lang>(initialLang);
  const t = copy[lang];
  const choose = (l: Lang) => {
    setLang(l);
    document.documentElement.lang = l;
    try { localStorage.setItem(LANG_KEY, l); } catch { /* ignore */ }
  };

  return (
    <div className="lp">
      <header className="lp-nav">
        <Link to="/" className="lp-logo"><span aria-hidden="true">M</span>Mkulima MSmart</Link>
        <div className="lp-nav-right">
          <div className="lp-lang" role="group" aria-label="Language">
            <button type="button" aria-pressed={lang === 'en'} onClick={() => choose('en')}>EN</button>
            <button type="button" aria-pressed={lang === 'sw'} onClick={() => choose('sw')}>SW</button>
          </div>
          <Link to="/login" className="lp-btn lp-btn-ghost">{t.signIn}</Link>
        </div>
      </header>

      <main>
        <section className="lp-hero">
          <div className="lp-hero-text">
            <h1>{t.title}</h1>
            <p>{t.sub}</p>
            <div className="lp-cta">
              <Link to="/login" className="lp-btn lp-btn-solid">{t.start}</Link>
              <a href="#how" className="lp-btn lp-btn-ghost">{t.how}</a>
            </div>
          </div>
          <figure className="lp-scan">
            <img className="lp-photo" src={HERO_PHOTO} alt={t.photoAlt} width={763} height={516} />
            <figcaption className="lp-result">
              <span className="lp-tag">{t.sample}</span>
              <strong>{t.crop}</strong>
              <span className="lp-finding">{t.finding}</span>
              <span className="lp-meta">{t.severity}: {t.severityValue}</span>
              <span className="lp-next">{t.next}</span>
            </figcaption>
          </figure>
        </section>

        <section id="how" className="lp-section">
          <h2>{t.stepsTitle}</h2>
          <ol className="lp-steps">
            {t.steps.map(([h, p], i) => (
              <li key={h}><span className="lp-step-n">{i + 1}</span><h3>{h}</h3><p>{p}</p></li>
            ))}
          </ol>
        </section>

        <section className="lp-section lp-section-tint">
          <h2>{t.featTitle}</h2>
          <ul className="lp-feats">
            {t.feats.map(([h, p, status]) => (
              <li key={h}><div><h3>{h}</h3><p>{p}</p></div><span className="lp-status">{status}</span></li>
            ))}
          </ul>
        </section>

        <section className="lp-section lp-honest">
          <h2>{t.honestTitle}</h2>
          <p>{t.honest}</p>
        </section>
      </main>

      <footer className="lp-footer">{t.footer}</footer>
    </div>
  );
}   