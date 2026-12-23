import { useEffect, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { LumivoxBrand } from '../components/LumivoxBrand';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageToggle } from '../components/LanguageToggle';
import { IntranetShortcut } from '../components/IntranetShortcut';
import { useTheme } from '../components/ThemeContext';
import { useLang } from '../i18n';
import { SpeckuGalleryService } from '../services/SpeckuGalleryService';
import {
  SpeckuPortfolioService,
  type PortfolioSlideMap,
} from '../services/SpeckuPortfolioService';
import { LumivoxDbImage } from '../components/LumivoxDbImage';
import type { GalleryItemBase } from '../models/Gallery';
import './SpeckuPortfolio.scss';

type ZoomableArtwork = {
  title: string;
  category?: string | null;
  src: string;
  alt: string;
};

const PYRITE_PALETTE = [
  '#F8EACF',
  '#F5D259',
  '#D4A63B',
  '#9A9A9A',
  '#6E6D6B',
  '#4A4C4B',
  '#68535C',
  '#F09A7A',
];

const RENDER_STAGES = [
  { step: '01', key: 'Sketch', tone: '#F4A6B8', labelEs: 'Boceto constructivo', labelEn: 'Construction sketch' },
  { step: '02', key: 'Lineart', tone: '#4A4C4B', labelEs: 'Lineart limpio', labelEn: 'Clean lineart' },
  { step: '03', key: 'Wash', tone: '#7D5C8A', labelEs: 'Lavado monocromático', labelEn: 'Monochrome wash' },
  { step: '04', key: 'Render', tone: '#F09A7A', labelEs: 'Renderizado pictórico', labelEn: 'Full painterly render' },
];

const SALEM_STAGES = [
  { title: 'Early Deserter', tag: 'Act I' },
  { title: 'Deserter / Common Criminal', tag: 'Act II' },
  { title: 'Renown Tyrant', tag: 'Act III' },
];

export function SpeckuPortfolioPage() {
  const { theme } = useTheme();
  const { t, lang } = useLang();
  const [slides, setSlides] = useState<PortfolioSlideMap>(() =>
    SpeckuPortfolioService.GetCached(),
  );
  const [galleryItems, setGalleryItems] = useState<GalleryItemBase[]>(() =>
    SpeckuGalleryService.GetCachedItems(),
  );
  const [selectedArtwork, setSelectedArtwork] = useState<ZoomableArtwork | null>(null);

  useEffect(() => {
    let active = true;
    SpeckuPortfolioService.FetchAll().then((map) => {
      if (active && Object.keys(map).length > 0) {
        setSlides(map);
      }
    });

    const unsubscribe = SpeckuGalleryService.Subscribe((response) => {
      if (response.Result && response.Result.length > 0) {
        setGalleryItems(response.Result);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!selectedArtwork) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedArtwork(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedArtwork]);

  const openSlide = (key: string, fallbackTitle: string) => {
    const slide = slides[key];
    if (!slide?.imageBinary) return;
    setSelectedArtwork({
      title: slide.title || fallbackTitle,
      category: slide.category,
      src: slide.imageBinary,
      alt: slide.title || fallbackTitle,
    });
  };

  const renderSlideFigure = (key: string, fallbackTitle: string, className = '') => {
    const slide = slides[key];
    if (!slide?.imageBinary) return null;
    return (
      <figure
        className={`sp-art-figure ${className}`.trim()}
        onClick={() => openSlide(key, fallbackTitle)}
        role="button"
        tabIndex={0}
        onKeyDown={(e: KeyboardEvent<HTMLElement>) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openSlide(key, fallbackTitle);
          }
        }}
        aria-label={`${slide.title || fallbackTitle} — ${t('specku.gallery.view')}`}
      >
        <img src={slide.imageBinary} alt={slide.title || fallbackTitle} loading="lazy" />
        <figcaption className="sp-art-zoom-hint">+ {t('specku.gallery.view')}</figcaption>
      </figure>
    );
  };

  return (
    <div className="specku-portfolio" data-theme={theme}>
      {/* Sticky top navigation bar */}
      <header className="sp-topbar">
        <div className="sp-topbar-inner">
          <div className="sp-topbar-left">
            <Link className="sp-back-link" to="/home">
              ← {t('specku.portfolio.back')}
            </Link>
            <LumivoxBrand />
          </div>

          <nav className="sp-anchor-nav" aria-label="Portfolio sections">
            <a href="#riverville">{t('specku.portfolio.nav.riverville')}</a>
            <a href="#tomorrow">{t('specku.portfolio.nav.tomorrow')}</a>
            <a href="#concept-art">{t('specku.portfolio.nav.concepts')}</a>
            <a href="#animations">{t('specku.portfolio.nav.animations')}</a>
            <a href="#sobre-mi">{t('specku.portfolio.nav.about')}</a>
          </nav>

          <div className="sp-topbar-actions">
            <Link className="sp-commissions-pill" to="/home/specku/comisiones">
              {t('specku.portfolio.commissions')} →
            </Link>
            <IntranetShortcut />
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="sp-main">
        {/* 1. Hero Banner */}
        <section className="sp-hero" aria-labelledby="sp-hero-title">
          <div className="sp-hero-art" aria-hidden="true">
            <svg viewBox="0 0 1366 768" preserveAspectRatio="xMidYMid slice">
              <polygon points="180,768 1180,190 1290,340 460,768" fill="#F09A7A" opacity="0.88" />
              <polygon points="480,768 1230,270 1280,330 610,768" fill="#F8EACF" opacity="0.72" />
              <line x1="210" y1="0" x2="630" y2="768" stroke="#68535C" strokeWidth="2.2" />
              <line x1="110" y1="530" x2="1080" y2="0" stroke="#68535C" strokeWidth="2.2" />
              <line x1="780" y1="0" x2="1366" y2="540" stroke="#68535C" strokeWidth="2.2" />
              <g transform="translate(910, 120)" fill="#68535C" opacity="0.88">
                <circle cx="52" cy="24" r="16" />
                <path d="M40 40 L68 44 L76 94 L56 96 L46 66 L36 128 L20 126 L34 62 Z" />
                <path d="M52 94 L68 148 L54 152 L42 102 Z" />
              </g>
              <polygon points="1220,0 1366,0 1366,680 1160,640 1050,510" fill="#68535C" opacity="0.92" />
            </svg>
          </div>

          <div className="sp-hero-content">
            <h1 id="sp-hero-title" className="sp-hero-title">
              LUMI
              <br />
              -LAN
            </h1>
            <p className="sp-hero-role">{t('specku.portfolio.role')}</p>
            <div className="sp-hero-footer">
              <a className="sp-email-chip" href="mailto:zoriseKR@hotmail.com">
                zoriseKR@hotmail.com
              </a>
            </div>
          </div>
        </section>

        {/* 2. Riverville — Intro */}
        <section id="riverville" className="sp-band sp-band--cream sp-riverville">
          <div className="sp-container sp-riverville-grid">
            <div className="sp-riverville-copy">
              <h2 className="sp-swash-title">RIVERVILLE</h2>
              <p>{t('specku.portfolio.riverville.desc')}</p>
            </div>
            {renderSlideFigure('riverville', 'Riverville — Concept Art') ?? (
              <div className="sp-charcoal-frame" aria-hidden="true">
                <div className="sp-charcoal-badge">CONCEPT ART · CHARCOAL &amp; INK</div>
              </div>
            )}
          </div>
        </section>

        {/* 3. Riverville — Salem Progression */}
        <section className="sp-band sp-band--plum sp-salem">
          <div className="sp-container">
            <div className="sp-salem-top">
              {renderSlideFigure('salem_caster', 'Salem — Arcane Awakening', 'sp-art-figure--portrait') ?? (
                <div className="sp-sigil-card" aria-hidden="true">
                  <span>SALEM · ARCANE SIGIL</span>
                </div>
              )}
              <div className="sp-salem-copy">
                <p className="sp-salem-caption">{t('specku.portfolio.salem.caption')}</p>
                {renderSlideFigure('salem_progression', 'Salem — Character Progression', 'sp-art-figure--wide')}
                <div className="sp-salem-stages">
                  {SALEM_STAGES.map((stage) => (
                    <article key={stage.title} className="sp-stage-pill">
                      <span className="sp-stage-tag">{stage.tag}</span>
                      <h3>{stage.title}</h3>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Council Camp & Storyboard */}
        <section className="sp-band sp-band--cream sp-council">
          <div className="sp-container sp-two-col">
            <article className="sp-editorial-card">
              <div className="sp-card-header">
                <h2 className="sp-swash-title sp-swash-title--sm">COUNCIL CAMP</h2>
                <span className="sp-meta-tag">{t('specku.portfolio.council.meta')}</span>
              </div>
              <p>{t('specku.portfolio.council.desc')}</p>
              {renderSlideFigure('council_camp', 'Council Camp — Environment Concept')}
            </article>

            <article className="sp-editorial-card sp-editorial-card--storyboard">
              <div className="sp-card-header">
                <h2 className="sp-card-heading">The horse &amp; the infant animatic</h2>
                <span className="sp-meta-tag">{t('specku.portfolio.storyboard.meta')}</span>
              </div>
              <p>{t('specku.portfolio.storyboard.desc')}</p>
              {renderSlideFigure('storyboard', 'The horse & the infant animatic — Storyboard') ?? (
                <div className="sp-storyboard-grid" aria-hidden="true">
                  <span>Scene 1</span>
                  <span>Scene 2–3</span>
                  <span>Scene 4–8</span>
                </div>
              )}
            </article>
          </div>
        </section>

        {/* 5. TOMORROW — Short Film, ALIX Concept & YouTube Embed */}
        <section id="tomorrow" className="sp-band sp-band--plum sp-tomorrow">
          <div className="sp-container">
            <div className="sp-tomorrow-banner">
              <span className="sp-tomorrow-year">2024</span>
              <h2 className="sp-tomorrow-title">TOMORROW</h2>
              <p className="sp-tomorrow-sub">
                {t('specku.portfolio.alix.concept')} · {t('specku.portfolio.alix.scene')} ·{' '}
                {t('specku.portfolio.alix.prop')}
              </p>
            </div>

            <div className="sp-alix-grid">
              <div className="sp-alix-card">
                <span className="sp-alix-label">TOMORROW (2024)</span>
                {renderSlideFigure('tomorrow_banner', 'TOMORROW (2024)')}
              </div>
              <div className="sp-alix-card">
                <span className="sp-alix-label">{t('specku.portfolio.alix.concept')}</span>
                {renderSlideFigure('tomorrow_concepts', 'First Concept & Final Proposals')}
              </div>
              <div className="sp-alix-card sp-alix-card--book">
                <span className="sp-alix-label">{t('specku.portfolio.alix.prop')}</span>
                {renderSlideFigure('alix_prop', 'ALIX — Concept & Book Prop')}
              </div>
            </div>

            <div className="sp-video-block">
              <p className="sp-video-label">{t('specku.portfolio.tomorrow.watch')}</p>
              <div className="sp-video-frame">
                <iframe
                  src="https://www.youtube.com/embed/OWYON85EawA"
                  title="TOMORROW Animated Short — Jozo RR / Lumi-Lan"
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <a
                className="sp-video-fallback"
                href="https://youtu.be/OWYON85EawA"
                target="_blank"
                rel="noopener noreferrer"
              >
                youtu.be/OWYON85EawA ↗
              </a>
            </div>
          </div>
        </section>

        {/* 6. Character Concept, Pyrite & Gem Turnaround */}
        <section id="concept-art" className="sp-band sp-band--cream sp-concepts">
          <div className="sp-container">
            <div className="sp-section-head">
              <h2>{t('specku.portfolio.char.title')}</h2>
              <p>{t('specku.portfolio.char.subtitle')}</p>
            </div>

            <div className="sp-concept-sheets-grid">
              {renderSlideFigure('character_concept', 'Character Concept — Rendering Process')}
              {renderSlideFigure('gem_turnaround', 'Violet & Red — Gem Busts & Turnaround')}
            </div>

            <div className="sp-pipeline-grid">
              {RENDER_STAGES.map((stage) => (
                <article key={stage.step} className="sp-pipeline-card">
                  <div className="sp-pipeline-swatch" style={{ backgroundColor: stage.tone }}>
                    <span>{stage.step}</span>
                  </div>
                  <h3>{stage.key}</h3>
                  <p>{lang === 'es' ? stage.labelEs : stage.labelEn}</p>
                </article>
              ))}
            </div>

            <div className="sp-pyrite-panel">
              <div className="sp-pyrite-copy">
                <div className="sp-card-header">
                  <h3 className="sp-pyrite-title">Pyrite</h3>
                  <span className="sp-meta-tag">{t('specku.portfolio.pyrite.meta')}</span>
                </div>
                <p>{t('specku.portfolio.pyrite.note')}</p>
                <div className="sp-palette-dots" aria-label="Pyrite color palette">
                  {PYRITE_PALETTE.map((hex) => (
                    <span
                      key={hex}
                      className="sp-swatch-dot"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>
              </div>
              {renderSlideFigure('pyrite', 'Pyrite — Character Sheet', 'sp-art-figure--compact')}
            </div>
          </div>
        </section>

        {/* 7. Art Showcase & Other Life + Live DB Works */}
        <section className="sp-band sp-band--plum sp-showcase">
          <div className="sp-container">
            <div className="sp-section-head sp-section-head--light">
              <h2>{t('specku.portfolio.showcase.title')}</h2>
              <p>{t('specku.portfolio.showcase.subtitle')}</p>
            </div>

            <div className="sp-showcase-triptych">
              {renderSlideFigure('showcase_dragon_rider', 'Art Showcase — Dragon & Rider', 'sp-art-figure--triptych')}
              {renderSlideFigure('showcase_knight', 'Art Showcase — Armored Knight', 'sp-art-figure--triptych')}
              {renderSlideFigure('showcase_dragon_girl', 'Art Showcase — Facing the Dragon', 'sp-art-figure--triptych')}
            </div>

            <div className="sp-otherlife-feature">
              {renderSlideFigure('other_life', 'Other Life — Narrative Illustrations')}
            </div>

            <div className="sp-otherlife-banner">
              <div>
                <span className="sp-meta-tag sp-meta-tag--light">
                  {t('specku.portfolio.otherlife.meta')}
                </span>
                <h3>“Other Life”</h3>
                <p>{t('specku.portfolio.otherlife.desc1')}</p>
                <p>{t('specku.portfolio.otherlife.desc2')}</p>
              </div>
            </div>

            {galleryItems.length > 0 && (
              <div className="sp-live-gallery">
                <h3 className="sp-live-title">{t('specku.portfolio.gallery.live')}</h3>
                <div className="sp-live-grid">
                  {galleryItems.map((item) => (
                    <article
                      key={item.Key ?? item.GalleryItemID ?? item.Title}
                      className="sp-live-card"
                      onClick={() =>
                        setSelectedArtwork({
                          title: item.Title ?? 'Artwork',
                          category: item.Category,
                          src: item.ImageBinary ?? '',
                          alt: item.AltText ?? item.Title ?? 'Lumi-Lan artwork',
                        })
                      }
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e: KeyboardEvent<HTMLElement>) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedArtwork({
                            title: item.Title ?? 'Artwork',
                            category: item.Category,
                            src: item.ImageBinary ?? '',
                            alt: item.AltText ?? item.Title ?? 'Lumi-Lan artwork',
                          });
                        }
                      }}
                      aria-label={`${item.Title ?? 'Artwork'} — ${t('specku.gallery.view')}`}
                    >
                      <div className="sp-live-media">
                        <LumivoxDbImage
                          src={item.ImageBinary}
                          alt={item.AltText ?? item.Title ?? 'Lumi-Lan artwork'}
                          circleSize={44}
                        />
                      </div>
                      <div className="sp-live-meta">
                        <h4>{item.Title}</h4>
                        {item.Category && <span>{item.Category}</span>}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 8. Animations Reel */}
        <section id="animations" className="sp-band sp-band--cream sp-animations">
          <div className="sp-container sp-video-block">
            <h2 className="sp-anim-heading">{t('specku.portfolio.anim.title')}</h2>
            <div className="sp-video-frame">
              <iframe
                src="https://www.youtube.com/embed/plfDyCeo4P8"
                title="Expo de trabajos animados — Jozo RR / Lumi-Lan"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <a
              className="sp-video-fallback sp-video-fallback--dark"
              href="https://www.youtube.com/watch?v=plfDyCeo4P8"
              target="_blank"
              rel="noopener noreferrer"
            >
              youtube.com/watch?v=plfDyCeo4P8 ↗
            </a>
          </div>
        </section>

        {/* 9. Sobre Mí / Footer */}
        <footer id="sobre-mi" className="sp-about">
          <div className="sp-container sp-about-grid">
            <div className="sp-about-copy">
              <h2 className="sp-about-title">{t('specku.portfolio.about.title')}</h2>
              <p>{t('specku.portfolio.about.p1')}</p>
              <p>{t('specku.portfolio.about.p2')}</p>

              <div className="sp-about-connect">
                <span>{t('specku.portfolio.about.connect')}</span>
                <div className="sp-about-links">
                  <a className="sp-about-btn" href="mailto:zoriseKR@hotmail.com">
                    zoriseKR@hotmail.com
                  </a>
                  <Link className="sp-about-btn sp-about-btn--solid" to="/home/specku/comisiones">
                    {t('specku.portfolio.commissions')} →
                  </Link>
                  <Link className="sp-about-btn" to="/home/specku/galeria">
                    {t('specku.gallery.badge')} →
                  </Link>
                </div>
              </div>
            </div>

            <div className="sp-about-art">
              {renderSlideFigure('sobre_mi', 'Sobre Mí — Lumi-Lan') ?? (
                <div className="sp-purple-blob" aria-hidden="true">
                  <svg viewBox="0 0 260 260" className="sp-hammock-svg">
                    <path
                      d="M40,60 Q130,210 220,60"
                      fill="none"
                      stroke="#F8EACF"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                    <ellipse cx="130" cy="130" rx="34" ry="24" fill="#18151D" />
                    <circle cx="118" cy="126" r="6" fill="#4DF39A" />
                    <circle cx="136" cy="126" r="6" fill="#4DF39A" />
                  </svg>
                </div>
              )}
            </div>
          </div>
        </footer>
      </main>

      {/* Lightbox modal */}
      {selectedArtwork && (
        <div
          className="sp-modal-backdrop"
          onClick={() => setSelectedArtwork(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedArtwork.title}
        >
          <div className="sp-modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="sp-modal-close"
              onClick={() => setSelectedArtwork(null)}
              aria-label={t('specku.gallery.close')}
            >
              ✕
            </button>
            <div className="sp-modal-media">
              <LumivoxDbImage
                src={selectedArtwork.src}
                alt={selectedArtwork.alt}
                circleSize={64}
              />
            </div>
            <div className="sp-modal-meta">
              <h3>{selectedArtwork.title}</h3>
              {selectedArtwork.category && <span>{selectedArtwork.category}</span>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
