import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import { Layout } from '../components/Layout';
import { MonumentCard } from '../components/MonumentCard';
import { CreamSketchWatermark } from '../components/HeritageSvg';
import { MONUMENTS } from '../data/monuments';
import { heritEaseApi } from '../services/api';
import { Monument, RegionFilter } from '../types/monument';

const REGION_FILTERS: RegionFilter[] = [
  'All',
  'North India',
  'South India',
  'East India',
  'West India',
];

export const ExplorePage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<RegionFilter>('All');
  const [dbResults, setDbResults] = useState<Monument[] | null>(null);
  const [isSearchingDb, setIsSearchingDb] = useState(false);

  // Query Supabase via backend GET /api/monuments/search when user enters a search term
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setDbResults(null);
      setIsSearchingDb(false);
      return;
    }

    let cancelled = false;
    const debounce = window.setTimeout(async () => {
      setIsSearchingDb(true);
      try {
        const res = await heritEaseApi.searchMonuments(trimmed, 24, 0);
        if (!cancelled) {
          setDbResults(res.monuments);
        }
      } catch {
        // Gracefully fall back to curated gallery filtering if backend/DB is unreachable
        if (!cancelled) {
          setDbResults(null);
        }
      } finally {
        if (!cancelled) {
          setIsSearchingDb(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(debounce);
    };
  }, [searchQuery]);

  const filteredMonuments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const curatedMatches = MONUMENTS.filter((monument) => {
      const matchesRegion =
        selectedRegion === 'All' || monument.regionLabel === selectedRegion;
      const matchesSearch =
        !query ||
        monument.name.toLowerCase().includes(query) ||
        (monument.city ?? '').toLowerCase().includes(query) ||
        (monument.state ?? '').toLowerCase().includes(query) ||
        monument.tagline.toLowerCase().includes(query);
      return matchesRegion && matchesSearch;
    });

    if (!query || !dbResults || dbResults.length === 0) {
      return curatedMatches;
    }

    // Prefer live database records when searching, then append non-duplicate curated cards
    const seenNames = new Set(dbResults.map((m) => m.name.toLowerCase()));
    const combined = [
      ...dbResults.filter((monument) => {
        if (selectedRegion === 'All') return true;
        return (monument.regionLabel ?? '').toLowerCase().includes(
          selectedRegion.replace(' India', '').toLowerCase()
        );
      }),
      ...curatedMatches.filter((m) => !seenNames.has(m.name.toLowerCase())),
    ];

    return combined;
  }, [searchQuery, selectedRegion, dbResults]);

  return (
    <Layout showCtaBanner>
      <section className="relative py-14 sm:py-18 bg-cream overflow-hidden min-h-[75vh]">
        <CreamSketchWatermark className="absolute -top-6 left-1/2 -translate-x-1/2 w-[920px] max-w-none pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto">
            <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-forest tracking-tight">
              Explore India&apos;s Heritage
            </h1>
            <p className="mt-3 text-base sm:text-lg text-ink-muted">
              Discover magnificent monuments across the country.
            </p>
          </div>

          {/* Search Input */}
          <div className="mt-8 max-w-xl mx-auto">
            <div className="relative">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search monuments by name, city, or state..."
                aria-label="Search monuments by name, city, or state"
                className="w-full pl-5 pr-12 py-3.5 rounded-full bg-white text-ink placeholder:text-ink-muted/70 border border-cream-dark shadow-sm focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all"
              />
              {isSearchingDb ? (
                <Loader2 className="w-5 h-5 text-gold animate-spin absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              ) : (
                <Search className="w-5 h-5 text-ink-muted absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              )}
            </div>
          </div>

          {/* Regional Filter Pills */}
          <div
            role="group"
            aria-label="Filter monuments by region"
            className="mt-6 flex flex-wrap items-center justify-center gap-2.5"
          >
            {REGION_FILTERS.map((region) => {
              const isActive = selectedRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => setSelectedRegion(region)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-forest text-white shadow-sm'
                      : 'bg-white text-ink border border-cream-dark hover:border-gold hover:text-forest'
                  }`}
                >
                  {region}
                </button>
              );
            })}
          </div>

          {/* Photography-Driven Monument Gallery */}
          {filteredMonuments.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredMonuments.map((monument) => (
                <MonumentCard key={monument.id} monument={monument} />
              ))}
            </div>
          ) : (
            <div className="mt-12 max-w-md mx-auto text-center bg-white/90 rounded-2xl p-8 border border-cream-dark shadow-soft">
              <p className="font-serif text-xl font-semibold text-forest">
                No monuments found
              </p>
              <p className="text-sm text-ink-muted mt-2">
                No heritage structures matched &ldquo;{searchQuery}&rdquo; in{' '}
                {selectedRegion}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedRegion('All');
                }}
                className="mt-5 px-5 py-2 rounded-full bg-gold hover:bg-gold-hover text-forest font-semibold text-sm transition-colors"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
};
