import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../../components/BrandLogo';
import { copy, type Lang } from './copy';
import './landing.css';

const HERO_PHOTO = '/images/farmer-maize-inspection.jpg';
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
        <Link to="/" className="lp-brand" aria-label="Mkulima MSmart home">
          <BrandLogo />
        </Link>

        <nav className="lp-nav-links" aria-label="Main navigation">
          <a href="#how">How it works</a>
          <a href="#features">Our services</a>
          <a href="#about">About</a>
        </nav>

        <div className="lp-nav-right">
          <div className="lp-lang" role="group" aria-label="Language">
            <button type="button" aria-pressed={lang === 'en'} onClick={() => choose('en')}>EN</button>
            <button type="button" aria-pressed={lang === 'sw'} onClick={() => choose('sw')}>SW</button>
          </div>
          <Link to="/login" className="lp-btn lp-btn-solid">{t.signIn}</Link>
        </div>
      </header>

      <main>
        <section className="lp-hero">
          <div className="lp-hero-text">
            <span className="lp-eyebrow">SMARTER FARMING · HEALTHIER HARVESTS</span>
            <h1>{t.title}</h1>
            <p>{t.sub}</p>

            <div className="lp-cta">
              <Link to="/login?mode=register" className="lp-btn lp-btn-solid">{t.start}</Link>
              <Link to="/dashboard" className="lp-btn lp-btn-ghost">Try the demo</Link>
              <a href="#how" className="lp-btn lp-btn-ghost">{t.how}</a>
            </div>

            <div className="lp-hero-points">
              <span>Field management</span>
              <span>Crop monitoring</span>
              <span>Drone operations</span>
            </div>
          </div>

          <figure className="lp-scan">
            <img
              className="lp-photo"
              src={HERO_PHOTO}
              alt={t.photoAlt}
              width={763}
              height={516}
            />
            <figcaption className="lp-result">
              <span className="lp-tag">{t.sample}</span>
              <strong>{t.crop}</strong>
              <span className="lp-finding">{t.finding}</span>
              <span className="lp-meta">{t.severity}: {t.severityValue}</span>
              <span className="lp-next">{t.next}</span>
            </figcaption>
          </figure>
        </section>

        <section className="lp-intro-strip">
          <div><strong>01</strong><span>Understand your fields</span></div>
          <div><strong>02</strong><span>Monitor crop health</span></div>
          <div><strong>03</strong><span>Plan farm operations</span></div>
        </section>

        <section id="how" className="lp-section">
          <span className="lp-eyebrow">A SIMPLE FARMING WORKFLOW</span>
          <h2>{t.stepsTitle}</h2>
          <ol className="lp-steps">
            {t.steps.map(([h, p], i) => (
              <li key={h}>
                <span className="lp-step-n">{String(i + 1).padStart(2, '0')}</span>
                <h3>{h}</h3>
                <p>{p}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="features" className="lp-section lp-section-tint">
          <div className="lp-feature-heading">
            <div>
              <span className="lp-eyebrow">TOOLS FOR YOUR FARM</span>
              <h2>{t.featTitle}</h2>
            </div>
            <p>Practical tools to help you understand your fields, monitor crops and plan your next steps.</p>
          </div>

          <ul className="lp-feats">
            {t.feats.map(([h, p, status], i) => (
              <li key={h}>
                <span className="lp-feature-number">{String(i + 1).padStart(2, '0')}</span>
                <div className="lp-feature-copy">
                  <h3>{h}</h3>
                  <p>{p}</p>
                </div>
                <span className="lp-status">{status}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="about" className="lp-section lp-honest">
          <div>
            <span className="lp-eyebrow">BUILT AROUND THE FARMER</span>
            <h2>{t.honestTitle}</h2>
            <p>{t.honest}</p>
          </div>
          <Link to="/login?mode=register" className="lp-btn lp-btn-solid">{t.start}</Link>
        </section>
      </main>

      <footer className="lp-footer">
        <BrandLogo />
        <span>{t.footer}</span>
        <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
          Back to top ↑
        </a>
      </footer>
    </div>
  );
}


