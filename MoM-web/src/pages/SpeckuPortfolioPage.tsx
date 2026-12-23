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
import { LumivoxLoadingCircle } from '../components/LumivoxLoadingCircle';
import { ConnectionFailurePlaceholder } from '../components/ConnectionFailurePlaceholder';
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

const PORTFOLIO_WORKS_PER_PAGE = 6;

export function SpeckuPortfolioPage() {
  const { theme } = useTheme();
  const { t } = useLang();
  const [slides, setSlides] = useState<PortfolioSlideMap>(() =>
    SpeckuPortfolioService.GetCached(),
  );
  const [isLoading, setIsLoading] = useState<boolean>(
    () => Object.keys(SpeckuPortfolioService.GetCached()).length === 0,
  );
  const [isError, setIsError] = useState<boolean>(false);
  const [galleryItems, setGalleryItems] = useState<GalleryItemBase[]>(() =>
    SpeckuGalleryService.GetCachedItems(),
  );
  const [worksPage, setWorksPage] = useState<number>(0);
  const [selectedArtwork, setSelectedArtwork] = useState<ZoomableArtwork | null>(null);

  const loadPortfolio = () => {
    setIsLoading(true);
    setIsError(false);
    return SpeckuPortfolioService.FetchAll().then((map) => {
      setIsLoading(false);
      if (Object.keys(map).length > 0) {
        setSlides(map);
        setIsError(false);
      } else {
        setIsError(true);
      }
    });
  };

  useEffect(() => {
    let active = true;
    SpeckuPortfolioService.FetchAll().then((map) => {
      if (!active) return;
      setIsLoading(false);
      if (Object.keys(map).length > 0) {
        setSlides(map);
        setIsError(false);
      } else if (Object.keys(SpeckuPortfolioService.GetCached()).length === 0) {
        setIsError(true);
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
            <IntranetShortcut />
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="sp-main">
        {isLoading && Object.keys(slides).length === 0 ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 'calc(100svh - 72px)',
            }}
          >
            <LumivoxLoadingCircle size={72} />
          </div>
        ) : isError && Object.keys(slides).length === 0 ? (
          <div style={{ maxWidth: 440, margin: '4rem auto', padding: '0 1rem' }}>
            <ConnectionFailurePlaceholder onRetry={loadPortfolio} />
          </div>
        ) : (
          <>
            {/* 1. Hero Banner */}
            <section className="sp-hero" aria-labelledby="sp-hero-title">
          {slides['hero_art']?.imageBinary ? (
            <div className="sp-hero-real-wrap">
              <h1 id="sp-hero-title" className="sp-sr-only">
                LUMI-LAN — {t('specku.portfolio.role')}
              </h1>
              <img
                src={slides['hero_art'].imageBinary}
                alt={`LUMI-LAN — ${t('specku.portfolio.role')}`}
                className="sp-hero-real-img"
              />
              <a
                className="sp-hero-mail-hotspot"
                href="mailto:zoriseKR@hotmail.com"
                aria-label="Enviar correo a zoriseKR@hotmail.com"
              />
            </div>
          ) : (
            <>
              <div className="sp-hero-art" aria-hidden="true">
                <svg viewBox="0 0 1366 768" preserveAspectRatio="xMidYMid slice">
                  <polygon points="180,768 1180,190 1290,340 460,768" fill="#F09A7A" opacity="0.88" />
                  <line x1="210" y1="0" x2="630" y2="768" stroke="#68535C" strokeWidth="2.2" />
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
            </>
          )}
        </section>

        {/* 2. Riverville — Intro (s02 transparent charcoal scene) */}
        <section id="riverville" className="sp-band sp-band--cream sp-riverville">
          <div className="sp-container sp-riverville-grid">
            <div className="sp-riverville-copy">
              <h2 className="sp-swash-title">RIVERVILLE</h2>
              <p>{t('specku.portfolio.riverville.desc')}</p>
            </div>
            {renderSlideFigure('riverville', 'Riverville — Concept Art')}
          </div>
        </section>

        {/* 3. Riverville — Salem Progression (s03 transparent layers on plum) */}
        <section className="sp-band sp-band--plum sp-salem">
          {slides['watercolor_pink']?.imageBinary && (
            <img
              src={slides['watercolor_pink'].imageBinary}
              alt=""
              aria-hidden="true"
              className="sp-watercolor-accent sp-watercolor-accent--salem"
            />
          )}
          <div className="sp-container sp-salem-container">
            <div className="sp-salem-top">
              {renderSlideFigure('salem_caster', 'Salem — Arcane Awakening', 'sp-art-figure--portrait')}
              <div className="sp-salem-copy">
                <div className="sp-salem-caption-box">
                  <p className="sp-salem-caption">{t('specku.portfolio.salem.caption')}</p>
                </div>
                {renderSlideFigure('salem_progression', 'Salem — Character Progression', 'sp-art-figure--wide')}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Council Camp (s04 full uncropped painting with floating title & description bubbles) */}
        <section className="sp-band sp-band--cream sp-council-band">
          <div className="sp-council-stage">
            {renderSlideFigure('council_camp', 'Council Camp — Environment Concept', 'sp-art-uncropped')}
            <div className="sp-container sp-council-bubbles">
              <div className="sp-council-bubble sp-council-bubble--title">
                <h2 className="sp-swash-title sp-swash-title--sm">COUNCIL CAMP</h2>
                <span className="sp-meta-plain">{t('specku.portfolio.council.meta')}</span>
              </div>
              <div className="sp-council-bubble sp-council-bubble--desc">
                <p className="sp-council-desc">{t('specku.portfolio.council.desc')}</p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Storyboard (s05 3 individual clickable sheets) */}
        <section className="sp-band sp-band--cream sp-storyboard-band">
          <div className="sp-container sp-storyboard-layout">
            <div className="sp-storyboard-copy">
              <p className="sp-storyboard-lead">{t('specku.portfolio.storyboard.desc')}</p>
              <span className="sp-meta-plain">{t('specku.portfolio.storyboard.meta')}</span>
            </div>
            <div className="sp-storyboard-sheets">
              {renderSlideFigure('storyboard_1', 'The horse & the infant — Scene 1', 'sp-sb-sheet sp-sb-sheet--1')}
              {renderSlideFigure('storyboard_2', 'The horse & the infant — Scene 2–3', 'sp-sb-sheet sp-sb-sheet--2')}
              {renderSlideFigure('storyboard_3', 'The horse & the infant — Scene 4–8', 'sp-sb-sheet sp-sb-sheet--3')}
            </div>
          </div>
        </section>

        {/* 6A. TOMORROW — Banner & First Concepts */}
        <section id="tomorrow" className="sp-band sp-band--plum sp-tomorrow">
          <div className="sp-container sp-tomorrow-pair">
            <div className="sp-tomorrow-hero">
              {renderSlideFigure('tomorrow_bg', 'TOMORROW (2024)', 'sp-tomorrow-bg-fig')}
              <div className="sp-tomorrow-overlay">
                <span className="sp-tomorrow-year">2024</span>
                {slides['tomorrow_title']?.imageBinary ? (
                  <img
                    src={slides['tomorrow_title'].imageBinary}
                    alt="TOMORROW"
                    className="sp-tomorrow-title-img"
                  />
                ) : (
                  <h2 className="sp-tomorrow-title">TOMORROW</h2>
                )}
              </div>
            </div>

            <div className="sp-tomorrow-concepts">
              {renderSlideFigure('tomorrow_concepts', 'First Concept & Final Proposals')}
            </div>
          </div>
        </section>

        {/* 6B. ALIX — Concept, Environment & Book Prop */}
        <section className="sp-band sp-band--plum sp-alix-band">
          <div className="sp-container">
            <div className="sp-alix-showcase">
              <div className="sp-alix-col">
                <span className="sp-alix-label">{t('specku.portfolio.alix.concept')}</span>
                {renderSlideFigure('alix_concept', 'ALIX — Primer Concepto')}
              </div>
              <div className="sp-alix-col">
                <span className="sp-alix-label">{t('specku.portfolio.alix.scene')}</span>
                {renderSlideFigure('alix_scene', 'ALIX — Diseño de Escenario')}
              </div>
              <div className="sp-alix-col">
                <span className="sp-alix-label">{t('specku.portfolio.alix.prop')}</span>
                <div className="sp-alix-book-pair">
                  {renderSlideFigure('alix_book_cover', 'ALIX — Prop de Libro (Portada)', 'sp-alix-cover')}
                  {renderSlideFigure('alix_book_spine', 'ALIX — Prop de Libro (Lomo)', 'sp-alix-spine')}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6C. TOMORROW — Short Film Embed */}
        <section className="sp-band sp-band--cream sp-tomorrow-video-band">
          <div className="sp-container sp-video-block">
            <p className="sp-video-label sp-video-label--dark">{t('specku.portfolio.tomorrow.watch')}</p>
            <div className="sp-video-frame">
              <iframe
                width="560"
                height="315"
                src="https://www.youtube-nocookie.com/embed/OWYON85EawA"
                title="TOMORROW Animated Short — Jozo RR / Lumi-Lan"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <a
              className="sp-video-fallback sp-video-fallback--dark"
              href="https://youtu.be/OWYON85EawA"
              target="_blank"
              rel="noopener noreferrer"
            >
              youtu.be/OWYON85EawA ↗
            </a>
          </div>
        </section>

        {/* 7A. Character Concept + Pyrite Bubble */}
        <section id="concept-art" className="sp-band sp-band--cream sp-concepts">
          <div className="sp-container">
            <div className="sp-section-head">
              <h2>{t('specku.portfolio.char.title')}</h2>
              <p>{t('specku.portfolio.char.subtitle')}</p>
            </div>

            <div className="sp-concept-pyrite-stack">
              <div className="sp-concept-sheet-full">
                {renderSlideFigure('character_concept', 'Character Concept — Rendering Process', 'sp-art-uncropped')}
              </div>

              <div className="sp-pyrite-panel">
                <div className="sp-pyrite-top">
                  <div className="sp-pyrite-copy">
                    <div className="sp-card-header">
                      <h3 className="sp-pyrite-title">Pyrite</h3>
                      <span className="sp-meta-tag">{t('specku.portfolio.pyrite.meta')}</span>
                    </div>
                    <p>{t('specku.portfolio.pyrite.note')}</p>
                  </div>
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
                {renderSlideFigure('pyrite', 'Pyrite — Character Sheet', 'sp-pyrite-sheet')}
              </div>
            </div>
          </div>
        </section>

        {/* 7C. Violet & Red Gem Busts & Turnaround */}
        <section className="sp-band sp-band--cream sp-gems-band">
          <div className="sp-container">
            <div className="sp-gems-row">
              {renderSlideFigure('gem_busts', 'Violet & Red — Gem Busts')}
              {renderSlideFigure('gem_turnaround_frame', 'Animación de giro', 'sp-gem-frame')}
            </div>
          </div>
        </section>

        {/* 8. Art Showcase (s13) & Other Life (s14) + Live DB Works */}
        <section className="sp-band sp-band--plum sp-showcase">
          <div className="sp-container">
            <div className="sp-section-head sp-section-head--light">
              <h2>{t('specku.portfolio.showcase.title')}</h2>
              <p>{t('specku.portfolio.showcase.subtitle')}</p>
            </div>

            <div className="sp-showcase-main">
              {renderSlideFigure('art_showcase', 'Art Showcase — Mixed Media 2025')}
            </div>
          </div>
        </section>

        <section className="sp-band sp-band--cream sp-otherlife-band">
          <div className="sp-container">
            <div className="sp-otherlife-layout">
              <div className="sp-otherlife-copy">
                <span className="sp-meta-plain">{t('specku.portfolio.otherlife.meta')}</span>
                <h2 className="sp-swash-title sp-swash-title--sm">“Other Life”</h2>
                <p>{t('specku.portfolio.otherlife.desc1')}</p>
                <p>{t('specku.portfolio.otherlife.desc2')}</p>
              </div>
              {renderSlideFigure('other_life', 'Other Life — Narrative Illustrations')}
            </div>

            {galleryItems.length > 0 && (() => {
              const totalWorksPages = Math.max(
                1,
                Math.ceil(galleryItems.length / PORTFOLIO_WORKS_PER_PAGE),
              );
              const activeWorksPage = Math.min(worksPage, totalWorksPages - 1);
              const visibleWorks = galleryItems.slice(
                activeWorksPage * PORTFOLIO_WORKS_PER_PAGE,
                (activeWorksPage + 1) * PORTFOLIO_WORKS_PER_PAGE,
              );

              return (
                <div className="sp-live-gallery">
                  <div className="sp-live-header">
                    <h3 className="sp-live-title">{t('specku.portfolio.gallery.live')}</h3>
                    {totalWorksPages > 1 && (
                      <span className="sp-live-counter">
                        {activeWorksPage + 1} / {totalWorksPages}
                      </span>
                    )}
                  </div>

                  <div className="sp-live-matrix-row">
                    {totalWorksPages > 1 && (
                      <button
                        type="button"
                        className="sp-live-nav-btn sp-live-nav-btn--side"
                        onClick={() => setWorksPage((p) => Math.max(0, p - 1))}
                        disabled={activeWorksPage === 0}
                        aria-label={t('specku.gallery.prev')}
                      >
                        ←
                      </button>
                    )}

                    <div className="sp-live-grid">
                      {visibleWorks.map((item) => (
                        <article
                          key={item.Key ?? item.GalleryItemID ?? item.Title}
                          className="sp-live-card sp-live-card--cream"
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

                    {totalWorksPages > 1 && (
                      <button
                        type="button"
                        className="sp-live-nav-btn sp-live-nav-btn--side"
                        onClick={() =>
                          setWorksPage((p) => Math.min(totalWorksPages - 1, p + 1))
                        }
                        disabled={activeWorksPage === totalWorksPages - 1}
                        aria-label={t('specku.gallery.next')}
                      >
                        →
                      </button>
                    )}
                  </div>

                  {totalWorksPages > 1 && (
                    <div className="sp-live-nav">
                      <div className="sp-live-dots" role="tablist" aria-label="Portfolio pages">
                        {Array.from({ length: totalWorksPages }).map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            className={`sp-live-dot${idx === activeWorksPage ? ' is-active' : ''}`}
                            onClick={() => setWorksPage(idx)}
                            aria-label={`${t('specku.gallery.sheet')} ${idx + 1}`}
                            aria-selected={idx === activeWorksPage}
                            role="tab"
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </section>

        {/* 9. Animations Reel (s15 with coral brush splash) */}
        <section id="animations" className="sp-band sp-band--cream sp-animations">
          {slides['anim_brush']?.imageBinary && (
            <img
              src={slides['anim_brush'].imageBinary}
              alt=""
              aria-hidden="true"
              className="sp-anim-brush-accent"
            />
          )}
          <div className="sp-container sp-video-block">
            <h2 className="sp-anim-heading">{t('specku.portfolio.anim.title')}</h2>
            <div className="sp-video-frame">
              <iframe
                width="560"
                height="315"
                src="https://www.youtube-nocookie.com/embed/plfDyCeo4P8"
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

        {/* 10. Sobre Mí / Footer (s16 organic purple shape + transparent hammock character) */}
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

            <div className="sp-about-art" aria-hidden="true">
              <div className="sp-purple-blob">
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
            </div>
          </div>
        </footer>
          </>
        )}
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
