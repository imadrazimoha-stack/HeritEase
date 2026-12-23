import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Landmark, MapPin } from 'lucide-react';
import { Monument } from '../types/monument';

interface MonumentCardProps {
  monument: Monument;
  compact?: boolean;
}

export const MonumentCard: React.FC<MonumentCardProps> = ({
  monument,
  compact = false,
}) => {
  const locationLabel = [monument.city, monument.state, monument.country]
    .filter((v): v is string => Boolean(v && v.trim()))
    .slice(0, 2)
    .join(', ');

  return (
    <Link
      to={`/monument/${monument.id}`}
      state={{ monument }}
      className="group bg-white rounded-2xl overflow-hidden shadow-card border border-cream-dark/70 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-cream-dark relative">
        {monument.image ? (
          <img
            src={monument.image}
            alt={`${monument.name}${locationLabel ? ` in ${locationLabel}` : ''}`}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-forest to-forest-dark text-cream/90 p-6 text-center">
            <Landmark className="w-10 h-10 text-gold-light mb-2" />
            <span className="font-serif text-lg font-medium">{monument.name}</span>
          </div>
        )}
      </div>

      {compact ? (
        <div className="p-4 sm:p-5 flex items-center justify-between gap-3 bg-white">
          <div className="min-w-0">
            <h3 className="font-serif text-lg sm:text-xl font-semibold text-forest truncate group-hover:text-forest-light transition-colors">
              {monument.name}
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted truncate mt-0.5">
              {monument.state || monument.city || 'India'}
            </p>
          </div>

          <span
            aria-hidden="true"
            className="w-8 h-8 rounded-full border border-forest/20 flex items-center justify-center shrink-0 text-forest group-hover:bg-forest group-hover:text-white group-hover:border-forest transition-colors duration-200"
          >
            <ArrowRight className="w-4 h-4" />
          </span>
        </div>
      ) : (
        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between bg-white">
          <div>
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-forest group-hover:text-forest-light transition-colors">
              {monument.name}
            </h3>

            {locationLabel && (
              <div className="mt-1.5 flex items-center gap-1.5 text-xs sm:text-sm text-ink-muted">
                <MapPin className="w-3.5 h-3.5 text-gold shrink-0" />
                <span>{locationLabel}</span>
              </div>
            )}

            <p className="mt-3 text-sm text-ink-muted leading-relaxed line-clamp-2">
              {monument.tagline}
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-cream-dark/70 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-forest group-hover:text-gold transition-colors">
              View Details
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </span>
          </div>
        </div>
      )}
    </Link>
  );
};
