import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Compass,
  Database,
  ExternalLink,
  Hammer,
  Info,
  Landmark,
  Loader2,
  MapPin,
  UserCheck,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { AudioStoryPlayer } from '../components/AudioStoryPlayer';
import { getMonumentById as getCuratedMonumentById } from '../data/monuments';
import {
  ApiClientError,
  heritEaseApi,
  parseFormattedSections,
} from '../services/api';
import { Monument } from '../types/monument';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface DetailLocationState {
  monument?: Monument;
  previewUrl?: string;
}

export const MonumentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const state = (location.state as DetailLocationState | null) ?? null;

  const curatedMatch = id ? getCuratedMonumentById(id) : undefined;
  const stateMatch =
    state?.monument && (!id || state.monument.id === id) ? state.monument : undefined;

  const [monument, setMonument] = useState<Monument | null>(
    stateMatch ?? curatedMatch ?? null
  );
  const [isLoading, setIsLoading] = useState<boolean>(
    Boolean(id && UUID_REGEX.test(id) && !stateMatch)
  );
  const [loadError, setLoadError] = useState<string>('');

  useEffect(() => {
    if (!id) return;

    const nextCurated = getCuratedMonumentById(id);
    if (nextCurated) {
      setMonument(nextCurated);
      setIsLoading(false);
      setLoadError('');
      return;
    }

    // If a state monument was passed, show it immediately while refreshing from backend if UUID
    if (stateMatch) {
      setMonument(stateMatch);
    }

    if (!UUID_REGEX.test(id)) {
      if (!stateMatch) {
        setMonument(null);
        setIsLoading(false);
        setLoadError('Monument not found.');
      }
      return;
    }

    let cancelled = false;
    if (!stateMatch) {
      setIsLoading(true);
    }
    setLoadError('');

    heritEaseApi
      .getMonumentById(id)
      .then((fetched) => {
        if (cancelled) return;
        setMonument({
          ...fetched,
          image: state?.previewUrl || stateMatch?.image || fetched.image,
          sourceType: stateMatch?.sourceType ?? 'database',
        });
      })
      .catch((err) => {
        if (cancelled) return;
        if (!stateMatch) {
          setLoadError(
            err instanceof ApiClientError
              ? err.detail
              : 'Unable to retrieve monument details from the backend.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (isLoading) {
    return (
      <Layout showCtaBanner={false}>
        <section className="py-28 bg-cream text-center px-4 min-h-[70vh] flex items-center justify-center">
          <div className="space-y-4">
            <Loader2 className="w-10 h-10 animate-spin text-forest mx-auto" />
            <p className="font-serif text-2xl text-forest">
              Retrieving historical information...
            </p>
          </div>
        </section>
      </Layout>
    );
  }

  if (!monument) {
    return (
      <Layout showCtaBanner={false}>
        <section className="py-24 bg-cream text-center px-4 min-h-[70vh] flex items-center justify-center">
          <div className="max-w-md mx-auto bg-white rounded-2xl p-8 border border-cream-dark shadow-card">
            <h1 className="font-serif text-3xl font-semibold text-forest">
              Monument Not Found
            </h1>
            <p className="mt-3 text-sm text-ink-muted">
              {loadError ||
                'We could not locate that heritage entry in the database or collection.'}
            </p>
            <Link
              to="/explore"
              className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gold hover:bg-gold-hover text-forest font-semibold text-sm transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Explore
            </Link>
          </div>
        </section>
      </Layout>
    );
  }

  const heroImage = state?.previewUrl || monument.image;
  const locationParts = [monument.city, monument.state, monument.country].filter(
    (v): v is string => Boolean(v && v.trim())
  );
  const hasLocation = locationParts.length > 0;
  const hasNumericCoordinates =
    typeof monument.latitude === 'number' &&
    Number.isFinite(monument.latitude) &&
    typeof monument.longitude === 'number' &&
    Number.isFinite(monument.longitude);
  const coordinateString = hasNumericCoordinates
    ? `${monument.latitude?.toFixed(4)}°, ${monument.longitude?.toFixed(4)}°`
    : monument.locationInfo?.coordinates || null;
  const googleMapsUrl = hasNumericCoordinates
    ? `https://www.google.com/maps?q=${monument.latitude},${monument.longitude}`
    : null;
  const hasLocationDetails =
    hasLocation ||
    Boolean(coordinateString) ||
    Boolean(monument.locationInfo?.address) ||
    Boolean(monument.locationInfo?.heritageZone);
  const commissionedBy = monument.commissionedBy?.trim() || null;
  const mainArchitect = monument.mainArchitect?.trim() || null;
  const hasConstructionDetails = Boolean(commissionedBy || mainArchitect);

  return (
    <Layout showCtaBanner>
      {/* 1. Large Cinematic Monument Photograph & 2. Monument Name & Location */}
      <section className="relative h-[52vh] min-h-[340px] max-h-[520px] w-full overflow-hidden bg-forest-dark">
        {heroImage ? (
          <img
            src={heroImage}
            alt={monument.name}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-forest to-forest-dark">
            <Landmark className="w-20 h-20 text-gold-light/40" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A261B]/95 via-[#123D2B]/50 to-[#0A261B]/30" />

        <div className="absolute inset-0 flex flex-col justify-between max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
          <div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-forest-dark/55 hover:bg-forest-dark/75 backdrop-blur-md text-white text-xs sm:text-sm border border-white/25 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Explore
            </Link>
          </div>

          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">
              {monument.regionLabel || 'Heritage'} &bull; Digital Archive
            </p>
            <h1 className="mt-2 font-serif text-4xl sm:text-5xl md:text-6xl font-semibold text-white tracking-tight">
              {monument.name}
            </h1>
            {monument.alternateNames.length > 0 && (
              <p className="mt-2 text-xs sm:text-sm text-cream/85">
                Alternate names: {monument.alternateNames.join(', ')}
              </p>
            )}
            {locationParts.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm sm:text-base text-cream/95">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-gold-light" />
                  {locationParts.join(', ')}
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Editorial Magazine Body */}
      <article className="bg-cream py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Audio Narration Bar */}
          {monument.audioSummary && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/90 rounded-2xl p-5 sm:p-6 border border-cream-dark shadow-soft">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                  Audio Guide
                </p>
                <p className="font-serif text-xl font-semibold text-forest mt-0.5">
                  Listen to the story of {monument.name}
                </p>
              </div>
              <AudioStoryPlayer
                title={`${monument.name}${monument.city ? ` — ${monument.city}` : ''}`}
                narrationText={monument.audioSummary}
                variant="button"
              />
            </div>
          )}

          {/* 3. Overview Section */}
          <section aria-labelledby="section-overview" className="space-y-6">
            <div className="flex items-center gap-4">
              <h2
                id="section-overview"
                className="font-serif text-3xl sm:text-4xl font-semibold text-forest"
              >
                Overview
              </h2>
              <div className="h-px flex-1 bg-gold/45" />
            </div>

            {monument.overview ? (
              <div className="space-y-5">
                {parseFormattedSections(monument.overview).map((sec, idx) => (
                  <div key={`${sec.heading ?? 'lead'}-${idx}`} className="space-y-2.5">
                    {sec.heading && (
                      <h3
                        className={`font-serif font-semibold text-forest pt-2 ${
                          sec.level === 3 ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
                        }`}
                      >
                        {sec.heading}
                      </h3>
                    )}
                    {sec.paragraphs.map((para, pIdx) => (
                      <p
                        key={pIdx}
                        className="text-base sm:text-lg text-ink leading-[1.85]"
                      >
                        {para}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-ink-muted italic">
                Overview information is not available in this record.
              </p>
            )}

            {/* Metadata Strip */}
            <div
              className={`grid gap-4 pt-2 ${
                hasLocation && coordinateString
                  ? 'grid-cols-1 sm:grid-cols-3'
                  : hasLocation || coordinateString
                    ? 'grid-cols-1 sm:grid-cols-2'
                    : 'grid-cols-1 max-w-xs'
              }`}
            >
              {hasLocation && (
                <div className="bg-white/90 rounded-2xl p-4 border border-cream-dark shadow-sm">
                  <MapPin className="w-4 h-4 text-gold" />
                  <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Location
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-forest">
                    {locationParts.join(', ')}
                  </p>
                </div>
              )}

              <div className="bg-white/90 rounded-2xl p-4 border border-cream-dark shadow-sm">
                <Database className="w-4 h-4 text-gold" />
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Data Source
                </p>
                <p className="mt-0.5 text-sm font-semibold text-forest">
                  {monument.sourceType === 'database'
                    ? 'Supabase Database'
                    : monument.sourceType || 'Archive Record'}
                </p>
              </div>

              {coordinateString && (
                <div className="bg-white/90 rounded-2xl p-4 border border-cream-dark shadow-sm">
                  <Compass className="w-4 h-4 text-gold" />
                  <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Coordinates
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-forest">
                    {coordinateString}
                  </p>
                  {googleMapsUrl && (
                    <a
                      href={googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-forest hover:text-gold transition-colors"
                    >
                      Open in Google Maps
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Construction Details */}
          {hasConstructionDetails && (
            <>
              <div className="h-px bg-gradient-to-r from-transparent via-gold/55 to-transparent" />
              <section
                aria-labelledby="section-construction"
                className="bg-white/90 rounded-2xl p-6 sm:p-8 border border-cream-dark shadow-soft space-y-5"
              >
                <div className="flex items-center gap-4">
                  <h2
                    id="section-construction"
                    className="font-serif text-2xl sm:text-3xl font-semibold text-forest"
                  >
                    Construction Details
                  </h2>
                  <div className="h-px flex-1 bg-gold/45" />
                </div>

                <div
                  className={`grid gap-5 ${
                    commissionedBy && mainArchitect
                      ? 'grid-cols-1 sm:grid-cols-2'
                      : 'grid-cols-1 max-w-md'
                  }`}
                >
                  {commissionedBy && (
                    <div className="rounded-xl bg-cream-light p-5 border border-cream-dark/80">
                      <UserCheck className="w-5 h-5 text-gold" />
                      <p className="mt-2.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        Commissioned By
                      </p>
                      <p className="mt-1 font-serif text-lg font-semibold text-forest">
                        {commissionedBy}
                      </p>
                    </div>
                  )}

                  {mainArchitect && (
                    <div className="rounded-xl bg-cream-light p-5 border border-cream-dark/80">
                      <Hammer className="w-5 h-5 text-gold" />
                      <p className="mt-2.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        Main Architect
                      </p>
                      <p className="mt-1 font-serif text-lg font-semibold text-forest">
                        {mainArchitect}
                      </p>
                    </div>
                  )}
                </div>
              </section>
            </>
          )}

          {/* 4. Historical Background */}
          {monument.history && (
            <>
              <div className="h-px bg-gradient-to-r from-transparent via-gold/55 to-transparent" />
              <section
                aria-labelledby="section-history"
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
              >
                <div
                  className={
                    monument.supportingImage ? 'lg:col-span-7 space-y-4' : 'lg:col-span-12 space-y-4'
                  }
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                    Chronicle
                  </p>
                  <h2
                    id="section-history"
                    className="font-serif text-3xl sm:text-4xl font-semibold text-forest"
                  >
                    Historical Background
                  </h2>
                  <p className="text-base text-ink leading-[1.85]">
                    {monument.history}
                  </p>
                </div>

                {monument.supportingImage && (
                  <div className="lg:col-span-5">
                    <figure className="bg-white p-2.5 rounded-2xl shadow-card border border-cream-dark/70">
                      <div className="aspect-[4/3] rounded-xl overflow-hidden bg-cream-dark">
                        <img
                          src={monument.supportingImage}
                          alt={`Architectural context for ${monument.name}`}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <figcaption className="px-2 pt-2.5 pb-1 text-xs text-ink-muted">
                        Heritage photography &bull; {monument.regionLabel || monument.country || 'India'}
                      </figcaption>
                    </figure>
                  </div>
                )}
              </section>
            </>
          )}

          {/* 5. Architecture & 6. Cultural Significance */}
          {(monument.architecture || monument.culturalSignificance) && (
            <>
              <div className="h-px bg-gradient-to-r from-transparent via-gold/55 to-transparent" />
              <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {monument.architecture && (
                  <div className="bg-white/90 rounded-2xl p-6 sm:p-8 border border-cream-dark shadow-soft space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                      Craftsmanship
                    </p>
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
                      Architecture
                    </h2>
                    <p className="text-sm sm:text-base text-ink leading-[1.85]">
                      {monument.architecture}
                    </p>
                  </div>
                )}

                {monument.culturalSignificance && (
                  <div className="bg-white/90 rounded-2xl p-6 sm:p-8 border border-cream-dark shadow-soft space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                      Living Legacy
                    </p>
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
                      Cultural Significance
                    </h2>
                    <p className="text-sm sm:text-base text-ink leading-[1.85]">
                      {monument.culturalSignificance}
                    </p>
                  </div>
                )}
              </section>
            </>
          )}

          {/* 7. Horizontal Historical Timeline */}
          {monument.timeline.length > 0 && (
            <>
              <div className="h-px bg-gradient-to-r from-transparent via-gold/55 to-transparent" />
              <section
                aria-labelledby="section-timeline"
                className="bg-white/95 rounded-3xl p-6 sm:p-10 border border-cream-dark shadow-soft"
              >
                <div className="text-center max-w-xl mx-auto">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                    Through the Centuries
                  </p>
                  <h2
                    id="section-timeline"
                    className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-forest"
                  >
                    Historical Timeline
                  </h2>
                </div>

                <div className="mt-10 relative">
                  {monument.timeline.length >= 2 && (
                    <div
                      aria-hidden="true"
                      className="hidden md:block absolute top-3 left-10 right-10 h-0.5 bg-gold/65"
                    />
                  )}

                  <div
                    className={`grid grid-cols-1 gap-8 relative z-10 ${
                      monument.timeline.length === 1
                        ? 'md:grid-cols-1 max-w-md mx-auto'
                        : monument.timeline.length === 2
                          ? 'md:grid-cols-2'
                          : 'md:grid-cols-3'
                    }`}
                  >
                    {monument.timeline.map((milestone, idx) => (
                      <div key={`${milestone.year}-${idx}`} className="md:text-center">
                        <div className="flex md:flex-col items-center gap-3 md:gap-2.5">
                          <span className="w-6 h-6 rounded-full bg-gold border-4 border-cream shadow-sm shrink-0" />
                          <span className="font-serif text-xl font-bold text-forest">
                            {milestone.year}
                          </span>
                        </div>
                        <h3 className="mt-2 font-serif text-lg font-semibold text-ink">
                          {milestone.title}
                        </h3>
                        {milestone.description && (
                          <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">
                            {milestone.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </>
          )}

          {/* 8. Location Information & 9. Sources and References */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {hasLocationDetails && (
              <div className="lg:col-span-5 bg-white/90 rounded-2xl p-6 sm:p-8 border border-cream-dark shadow-soft space-y-4">
                <div className="flex items-center gap-2.5">
                  <Compass className="w-5 h-5 text-gold" />
                  <h2 className="font-serif text-2xl font-semibold text-forest">
                    Location Information
                  </h2>
                </div>

                <div className="space-y-3 text-sm">
                  {hasLocation && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        City / Region / Country
                      </p>
                      <p className="text-ink mt-0.5">{locationParts.join(', ')}</p>
                    </div>
                  )}

                  {monument.locationInfo?.address && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        Site Address
                      </p>
                      <p className="text-ink mt-0.5">{monument.locationInfo.address}</p>
                    </div>
                  )}

                  {coordinateString && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        Coordinates
                      </p>
                      <p className="text-ink mt-0.5 font-medium">{coordinateString}</p>
                      {googleMapsUrl && (
                        <a
                          href={googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-forest hover:text-gold transition-colors"
                        >
                          Open in Google Maps
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  )}

                  {monument.locationInfo?.heritageZone && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        Heritage Precinct
                      </p>
                      <p className="text-ink mt-0.5">
                        {monument.locationInfo.heritageZone}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div
              className={`${
                hasLocationDetails ? 'lg:col-span-7' : 'lg:col-span-12'
              } bg-white/90 rounded-2xl p-6 sm:p-8 border border-cream-dark shadow-soft space-y-4`}
            >
              <h2 className="font-serif text-2xl font-semibold text-forest">
                Sources &amp; References
              </h2>

              {monument.sources.length > 0 ? (
                <div className="space-y-3.5">
                  {monument.sources.map((source, idx) => {
                    const hasSafeUrl =
                      source.url.startsWith('http://') ||
                      source.url.startsWith('https://');

                    return hasSafeUrl ? (
                      <a
                        key={`${source.title}-${idx}`}
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block p-4 rounded-xl bg-cream-light border border-cream-dark hover:border-gold transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-serif text-base sm:text-lg font-semibold text-forest group-hover:text-gold transition-colors">
                              {source.title}
                            </h3>
                            <p className="text-xs font-semibold text-gold mt-0.5">
                              {source.publisher}
                            </p>
                          </div>
                          <ExternalLink className="w-4 h-4 text-ink-muted shrink-0 mt-1" />
                        </div>
                        {source.note && (
                          <p className="text-xs sm:text-sm text-ink-muted mt-2">
                            {source.note}
                          </p>
                        )}
                      </a>
                    ) : (
                      <div
                        key={`${source.title}-${idx}`}
                        className="p-4 rounded-xl bg-cream-light border border-cream-dark"
                      >
                        <h3 className="font-serif text-base sm:text-lg font-semibold text-forest">
                          {source.title}
                        </h3>
                        <p className="text-xs font-semibold text-gold mt-0.5">
                          {source.publisher}
                        </p>
                        {source.note && (
                          <p className="text-xs sm:text-sm text-ink-muted mt-2">
                            {source.note}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-ink-muted">
                  No external reference sources were attached to this record.
                </p>
              )}

              <div className="pt-3 border-t border-cream-dark flex items-start gap-2 text-xs text-ink-muted">
                <Info className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <span>
                  Historical details are compiled from automated retrieval and
                  referenced public heritage archives.
                </span>
              </div>
            </div>
          </section>
        </div>
      </article>
    </Layout>
  );
};
