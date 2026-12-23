import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Database,
  ExternalLink,
  Hammer,
  Info,
  Landmark,
  MapPin,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { AudioStoryPlayer } from '../components/AudioStoryPlayer';
import { extractLeadSummary } from '../services/api';
import { Monument } from '../types/monument';

interface ResultLocationState {
  monument?: Monument;
  previewUrl?: string;
  fileName?: string;
  sourceType?: string | null;
  status?: string;
  ownsObjectUrl?: boolean;
}

function formatSourceTypeLabel(sourceType?: string | null): string {
  if (!sourceType) return 'Identification Complete';
  const normalized = sourceType.toLowerCase();
  if (normalized === 'database') {
    return 'Retrieved from Existing Database Record';
  }
  if (
    normalized === 'web' ||
    normalized === 'wikipedia' ||
    normalized === 'newly_retrieved'
  ) {
    return 'Newly Identified & Saved to Database';
  }
  return `Source: ${sourceType}`;
}

export const ResultPage: React.FC = () => {
  const location = useLocation();
  const state = (location.state as ResultLocationState | null) ?? null;

  const monument = state?.monument;

  if (!monument) {
    return (
      <Layout showCtaBanner={false}>
        <section className="py-24 bg-cream text-center px-4 min-h-[70vh] flex items-center justify-center">
          <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border border-cream-dark shadow-card">
            <h1 className="font-serif text-3xl font-semibold text-forest">
              No Identification Result
            </h1>
            <p className="mt-3 text-sm text-ink-muted leading-relaxed">
              Upload or capture a photograph of a heritage monument to view its
              identified historical and architectural record.
            </p>
            <Link
              to="/identify"
              className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gold hover:bg-gold-hover text-forest font-semibold text-sm transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Go to Identify
            </Link>
          </div>
        </section>
      </Layout>
    );
  }

  const displayImage = state?.previewUrl || monument.image;
  const locationParts = [monument.city, monument.state, monument.country].filter(
    (v): v is string => Boolean(v && v.trim())
  );
  const hasLocation = locationParts.length > 0;
  const hasCoordinates =
    typeof monument.latitude === 'number' &&
    Number.isFinite(monument.latitude) &&
    typeof monument.longitude === 'number' &&
    Number.isFinite(monument.longitude);

  const googleMapsUrl = hasCoordinates
    ? `https://www.google.com/maps?q=${monument.latitude},${monument.longitude}`
    : null;

  const sourceType = state?.sourceType ?? monument.sourceType;
  const isFromDatabase = sourceType?.toLowerCase() === 'database';
  const overviewExcerpt = extractLeadSummary(monument.overview, 650);
  const historyExcerpt = extractLeadSummary(monument.history, 650);
  const commissionedBy = monument.commissionedBy?.trim() || null;
  const mainArchitect = monument.mainArchitect?.trim() || null;
  const hasConstructionDetails = Boolean(commissionedBy || mainArchitect);

  const summaryCardCount = 1 + (hasLocation ? 1 : 0) + (hasCoordinates ? 1 : 0);
  const summaryGridCols =
    summaryCardCount === 1
      ? 'grid-cols-1 max-w-sm'
      : summaryCardCount === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1 sm:grid-cols-3';

  return (
    <Layout showCtaBanner>
      <section className="py-10 sm:py-16 bg-cream">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Top Breadcrumb */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/identify"
              className="inline-flex items-center gap-2 text-sm font-medium text-forest hover:text-gold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Identify Another Photograph
            </Link>

            {state?.fileName && (
              <span className="text-xs text-ink-muted bg-white/80 px-3.5 py-1.5 rounded-full border border-cream-dark">
                Input: {state.fileName}
              </span>
            )}
          </div>

          {/* Photography-Driven Split Discovery Card */}
          <div className="bg-white/95 rounded-3xl shadow-card border border-cream-dark p-6 sm:p-8 lg:p-10 animate-fade-up">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left: Monument Photograph */}
              <div className="lg:col-span-6">
                <div className="aspect-[4/3.4] w-full rounded-2xl overflow-hidden shadow-md border border-cream-dark/60 bg-cream-dark">
                  {displayImage ? (
                    <img
                      src={displayImage}
                      alt={monument.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-forest to-forest-dark text-cream p-8 text-center">
                      <Landmark className="w-12 h-12 text-gold-light mb-3" />
                      <p className="font-serif text-2xl">{monument.name}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Real Backend Discovery Details */}
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-forest">
                  <CheckCircle2 className="w-4 h-4 text-[#3E7B4F]" />
                  <span>Identification Successful</span>
                </div>

                <h1 className="mt-3 font-serif text-4xl sm:text-5xl font-semibold text-forest tracking-tight">
                  {monument.name}
                </h1>

                {monument.alternateNames.length > 0 && (
                  <p className="mt-2 text-xs sm:text-sm text-ink-muted">
                    Also known as:{' '}
                    <span className="font-medium text-ink">
                      {monument.alternateNames.join(', ')}
                    </span>
                  </p>
                )}

                {hasLocation && (
                  <div className="mt-2.5 flex items-center gap-1.5 text-sm sm:text-base text-ink-muted">
                    <MapPin className="w-4 h-4 text-gold shrink-0" />
                    <span>{locationParts.join(', ')}</span>
                  </div>
                )}

                {/* Record Source Badge */}
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#3E7B4F]/12 border border-[#3E7B4F]/30 text-[#285937] text-xs font-semibold">
                    {isFromDatabase ? (
                      <Database className="w-3.5 h-3.5" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    {formatSourceTypeLabel(sourceType)}
                  </span>
                </div>

                {overviewExcerpt ? (
                  <p className="mt-5 text-sm sm:text-base text-ink leading-relaxed">
                    {overviewExcerpt}
                  </p>
                ) : (
                  <p className="mt-5 text-sm text-ink-muted italic">
                    No overview summary was returned for this monument.
                  </p>
                )}

                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  {monument.audioSummary && (
                    <AudioStoryPlayer
                      title={monument.name}
                      narrationText={monument.audioSummary}
                      variant="button"
                    />
                  )}

                  <Link
                    to={`/monument/${monument.id}`}
                    state={{ monument, previewUrl: displayImage }}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-forest hover:bg-forest-light text-white text-sm font-semibold shadow-sm transition-all duration-200 hover:-translate-y-0.5"
                  >
                    View Full Details
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Monument Summary & Short Historical Introduction */}
          <div className="mt-10 bg-white/85 rounded-3xl border border-cream-dark shadow-soft p-6 sm:p-10">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
                Monument Summary
              </h2>
              <div className="h-px flex-1 bg-gold/40" />
            </div>

            <div className={`grid ${summaryGridCols} gap-5`}>
              {hasLocation && (
                <div className="rounded-2xl bg-cream-light p-5 border border-cream-dark/80">
                  <MapPin className="w-5 h-5 text-gold" />
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Location
                  </p>
                  <p className="mt-1 font-serif text-lg font-semibold text-forest">
                    {locationParts.join(', ')}
                  </p>
                </div>
              )}

              {hasCoordinates && googleMapsUrl && (
                <div className="rounded-2xl bg-cream-light p-5 border border-cream-dark/80">
                  <Compass className="w-5 h-5 text-gold" />
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Coordinates
                  </p>
                  <p className="mt-1 font-serif text-lg font-semibold text-forest">
                    {monument.latitude?.toFixed(4)}°, {monument.longitude?.toFixed(4)}°
                  </p>
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-forest hover:text-gold transition-colors"
                  >
                    Open in Google Maps
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              <div className="rounded-2xl bg-cream-light p-5 border border-cream-dark/80">
                <Database className="w-5 h-5 text-gold" />
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Record Source
                </p>
                <p className="mt-1 font-serif text-lg font-semibold text-forest">
                  {isFromDatabase ? 'Supabase Archive' : sourceType || 'AI + Wikipedia'}
                </p>
              </div>
            </div>

            {historyExcerpt && (
              <div className="mt-8 pt-7 border-t border-cream-dark">
                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-forest">
                  Historical Introduction
                </h3>
                <p className="mt-3 text-sm sm:text-base text-ink leading-relaxed max-w-4xl">
                  {historyExcerpt}
                </p>
              </div>
            )}

            {/* Information Disclaimer */}
            <div className="mt-7 pt-5 border-t border-cream-dark flex items-start gap-2.5 text-xs text-ink-muted">
              <Info className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <p>
                Information is retrieved from AI vision recognition and linked
                historical sources. Please consult the referenced sources on the
                full details page for further reading.
              </p>
            </div>
          </div>

          {/* Construction Details Card */}
          {hasConstructionDetails && (
            <div className="mt-8 bg-white/85 rounded-3xl border border-cream-dark shadow-soft p-6 sm:p-10">
              <div className="flex items-center gap-3 mb-6">
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
                  Construction Details
                </h2>
                <div className="h-px flex-1 bg-gold/40" />
              </div>

              <div
                className={`grid gap-5 ${
                  commissionedBy && mainArchitect
                    ? 'grid-cols-1 sm:grid-cols-2'
                    : 'grid-cols-1 max-w-md'
                }`}
              >
                {commissionedBy && (
                  <div className="rounded-2xl bg-cream-light p-5 border border-cream-dark/80">
                    <UserCheck className="w-5 h-5 text-gold" />
                    <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Commissioned By
                    </p>
                    <p className="mt-1 font-serif text-lg font-semibold text-forest">
                      {commissionedBy}
                    </p>
                  </div>
                )}

                {mainArchitect && (
                  <div className="rounded-2xl bg-cream-light p-5 border border-cream-dark/80">
                    <Hammer className="w-5 h-5 text-gold" />
                    <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Main Architect
                    </p>
                    <p className="mt-1 font-serif text-lg font-semibold text-forest">
                      {mainArchitect}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
};
