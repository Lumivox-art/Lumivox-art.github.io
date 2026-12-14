import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LumivoxBrand } from '../components/LumivoxBrand';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageToggle } from '../components/LanguageToggle';
import { useTheme } from '../components/ThemeContext';
import { useLang } from '../i18n';
import { artists } from '../data/artists';
import { ArtistMediaService } from '../services/ArtistMediaService';
import { SpeckuGalleryService } from '../services/SpeckuGalleryService';
import { LumivoxDbImage } from '../components/LumivoxDbImage';
import { LumivoxLoadingCircle } from '../components/LumivoxLoadingCircle';
import { ConnectionFailurePlaceholder } from '../components/ConnectionFailurePlaceholder';
import { SpeckuFloatingAssets } from '../components/specku/SpeckuFloatingAssets';
import { IntranetShortcut } from '../components/IntranetShortcut';
import type { GalleryItemBase } from '../models/Gallery';
import './SpeckuPortfolio.scss';

const SPECKU = artists.find((a) => a.handle === 'specku')!;
const FEATURED_COUNT = 6;

export function SpeckuPortfolioPage() {
  const { theme } = useTheme();
  const { t } = useLang();

  const [splash, setSplash] = useState<string | null>(() => {
    const hydrated = ArtistMediaService.GetHydratedArtists([SPECKU])[0];
    return hydrated.splash ?? null;
  });

  const [items, setItems] = useState<GalleryItemBase[]>(() => SpeckuGalleryService.GetCachedItems());
  const [isLoading, setIsLoading] = useState(() => items.length === 0);
  const [isError, setIsError] = useState(false);
  const [preview, setPreview] = useState<GalleryItemBase | null>(null);

  useEffect(() => {
    if (!preview) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPreview(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [preview]);

  useEffect(() => {
    const unsubMedia = ArtistMediaService.Subscribe((response) => {
      if (!response.Result?.length) return;
      const found = response.Result.find((m) => m.Key === 'specku');
      if (found?.SplashBinary) {
        setSplash(found.SplashBinary);
      }
    });

    const unsubGallery = SpeckuGalleryService.Subscribe((response) => {
      setIsLoading(false);
      if (response.Result && response.Result.length > 0) {
        setItems(response.Result);
        setIsError(false);
      } else if (response.CodeNumber && response.CodeNumber >= 400) {
        setIsError(true);
      }
    });

    return () => {
      unsubMedia();
      unsubGallery();
    };
  }, []);

  const featured = items.slice(0, FEATURED_COUNT);

  return (
    <div
      className="specku-portfolio"
      data-theme={theme}
      style={{ ['--accent-color' as string]: SPECKU.accentColor }}
    >
      <div className="sp-topbar">
        <div className="sp-topbar-left">
          <Link className="sp-back" to="/home">
            ← {t('specku.portfolio.back')}
          </Link>
          <LumivoxBrand />
        </div>
        <div className="sp-topbar-actions">
          <IntranetShortcut />
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>

      <section className="sp-hero lumivox-stage" aria-labelledby="sp-portfolio-title">
        <div className="lumivox-splash sp-hero-splash">
          <div className="sp-splash-media">
            <LumivoxDbImage
              src={splash}
              alt={`${SPECKU.displayName} — splash art`}
              circleSize={64}
            />
          </div>
          <SpeckuFloatingAssets />
        </div>

        <div className="lumivox-identity">
          <span className="lumivox-discipline">{t(SPECKU.discipline)}</span>
          <h1 className="lumivox-display-name" id="sp-portfolio-title">
            {SPECKU.displayName}
          </h1>
          <p className="lumivox-tagline">{t(SPECKU.tagline)}</p>
          <p className="lumivox-brief">{t(SPECKU.bio)}</p>
          <p className="lumivox-brief sp-second-brief">{t('artist.specku.brief')}</p>

          <div className="lumivox-actions-row">
            <Link className="lumivox-portal" to="/home/specku/comisiones">
              <span>{t('cta.commissions')}</span>
              <span className="lumivox-portal-arrow" aria-hidden="true">
                →
              </span>
            </Link>
            <Link className="lumivox-portal lumivox-portal--secondary" to="/home/specku/galeria">
              <span>{t('specku.portfolio.openGallery')}</span>
              <span className="lumivox-portal-arrow" aria-hidden="true">
                →
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className="sp-featured" aria-labelledby="sp-featured-heading">
        <div className="sp-featured-header">
          <span className="sp-featured-badge">{t('specku.portfolio.badge')}</span>
          <h2 id="sp-featured-heading">{t('specku.portfolio.featured')}</h2>
          <p className="sp-featured-hint">{t('specku.portfolio.featured.hint')}</p>
        </div>

        {isLoading && featured.length === 0 ? (
          <div className="sp-loading">
            <LumivoxLoadingCircle size={72} />
          </div>
        ) : isError && featured.length === 0 ? (
          <ConnectionFailurePlaceholder
            onRetry={() => {
              setIsLoading(true);
              SpeckuGalleryService.List().then((res) => {
                setIsLoading(false);
                if (res.Result?.length) {
                  setItems(res.Result);
                  setIsError(false);
                }
              });
            }}
          />
        ) : (
          <div className="sp-featured-grid">
            {featured.map((item) => (
              <article
                key={item.Key ?? item.GalleryItemID}
                className="sp-piece"
                onClick={() => setPreview(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPreview(item);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={item.Title ?? t('specku.gallery.view')}
              >
                <div className="sp-piece-media">
                  <LumivoxDbImage
                    src={item.ImageBinary}
                    alt={item.AltText ?? item.Title ?? 'Specku artwork'}
                    circleSize={44}
                  />
                </div>
                <h3 className="sp-piece-title">{item.Title}</h3>
              </article>
            ))}
          </div>
        )}

        <div className="sp-featured-cta">
          <Link className="lumivox-portal" to="/home/specku/comisiones">
            <span>{t('specku.portfolio.commissions')}</span>
            <span className="lumivox-portal-arrow" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </section>

      {preview && (
        <div
          className="sp-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={preview.Title ?? 'Preview'}
          onClick={() => setPreview(null)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setPreview(null);
          }}
        >
          <button
            type="button"
            className="sp-lightbox-close"
            onClick={() => setPreview(null)}
            aria-label={t('specku.gallery.close')}
          >
            ×
          </button>
          <figure className="sp-lightbox-figure" onClick={(e) => e.stopPropagation()}>
            <LumivoxDbImage
              src={preview.ImageBinary}
              alt={preview.AltText ?? preview.Title ?? 'Specku artwork'}
              circleSize={72}
            />
            {preview.Title ? <figcaption>{preview.Title}</figcaption> : null}
          </figure>
        </div>
      )}
    </div>
  );
}