import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, BookOpen, Camera, Volume2 } from 'lucide-react';
import { Layout } from '../components/Layout';
import { MonumentCard } from '../components/MonumentCard';
import { CreamSketchWatermark } from '../components/HeritageSvg';
import { FEATURED_HERITAGE, MONUMENTS } from '../data/monuments';

const HERO_SLIDES = [
  {
    src: '/images/taj-mahal-hero.jpg',
    alt: 'Taj Mahal reflected in the Mughal garden pool at golden sunrise',
  },
  {
    src: '/images/qutub-minar.jpg',
    alt: 'Qutub Minar towering above historic arches in New Delhi',
  },
  {
    src: '/images/hampi-ruins.jpg',
    alt: 'Stone Chariot and Vittala Temple ruins in Hampi, Karnataka',
  },
  {
    src: '/images/mysore-palace.jpg',
    alt: 'Grand Indo-Saracenic facade of Mysore Palace in Karnataka',
  },
  {
    src: '/images/red-fort.jpg',
    alt: 'Lahori Gate of the Red Fort in Delhi',
  },
  {
    src: '/images/khajuraho-temple.jpg',
    alt: 'Intricately carved sandstone Indian heritage temple spire',
  },
];

function shuffleSlides<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const HomePage: React.FC = () => {
  const featuredGrid = MONUMENTS.slice(0, 4);

  // Randomize slideshow order on mount while starting seamlessly
  const randomizedSlides = useMemo(() => shuffleSlides(HERO_SLIDES), []);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % randomizedSlides.length);
    }, 6000);

    return () => window.clearInterval(intervalId);
  }, [randomizedSlides.length]);

  return (
    <Layout transparentNav showCtaBanner>
      {/* Full-Bleed Hero Section with Randomized Slideshow */}
      <section className="relative min-h-[88vh] lg:min-h-[92vh] flex items-center pt-20 pb-16 overflow-hidden bg-forest-dark">
        {randomizedSlides.map((slide, index) => (
          <img
            key={slide.src}
            src={slide.src}
            alt={slide.alt}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
              index === activeSlide ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />
        ))}

        {/* Strengthened dark forest-green overlay for clear readability across all slides */}
        <div className="absolute inset-0 bg-forest-dark/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A261B]/95 via-[#123D2B]/80 to-[#123D2B]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A261B]/80 via-transparent to-[#0A261B]/35" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-between min-h-[68vh]">
          <div className="max-w-2xl pt-8 sm:pt-12">
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold text-white leading-[1.12] tracking-tight drop-shadow-sm">
              Discover the Stories
              <br />
              Behind Every Monument.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-cream/95 max-w-lg leading-relaxed drop-shadow-sm">
              Explore India&apos;s rich heritage through intelligent image
              recognition and digital storytelling.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gold hover:bg-gold-hover text-forest font-semibold text-sm sm:text-base shadow-md transition-all duration-200 hover:-translate-y-0.5"
              >
                Explore Heritage
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/identify"
                className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-white/12 hover:bg-white/22 backdrop-blur-md border border-white/45 text-white font-medium text-sm sm:text-base transition-all duration-200 hover:-translate-y-0.5"
              >
                Identify a Monument
              </Link>
            </div>
          </div>

          {/* Bottom Row: Glassmorphism Heritage of the Day Card + Scroll Cue */}
          <div className="mt-14 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <Link
              to={`/monument/${FEATURED_HERITAGE.id}`}
              className="group inline-flex items-center gap-3.5 p-3 pr-4 rounded-2xl bg-forest-dark/55 hover:bg-forest-dark/70 backdrop-blur-md border border-white/25 shadow-lg transition-all duration-300 max-w-md"
            >
              <img
                src={FEATURED_HERITAGE.image ?? '/images/taj-mahal-hero.jpg'}
                alt={FEATURED_HERITAGE.name}
                className="w-16 h-14 rounded-xl object-cover shrink-0 border border-white/20"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">
                  Heritage of the Day
                </p>
                <p className="text-xs text-cream/90 truncate mt-0.5">
                  {FEATURED_HERITAGE.name} &ndash; A symbol of eternal love.
                </p>
              </div>
              <span className="w-8 h-8 rounded-full border border-white/35 flex items-center justify-center text-white shrink-0 group-hover:bg-gold group-hover:border-gold group-hover:text-forest transition-colors">
                <ArrowRight className="w-4 h-4" />
              </span>
            </Link>

            <a
              href="#featured-heritage"
              aria-label="Scroll to featured monuments"
              className="hidden sm:inline-flex items-center justify-center w-9 h-12 rounded-full border border-white/35 bg-white/10 backdrop-blur-sm text-white/85 hover:text-white hover:border-gold transition-colors mx-auto sm:mx-0"
            >
              <ArrowDown className="w-4 h-4 animate-bounce" />
            </a>
          </div>
        </div>
      </section>

      {/* Curated Featured Monuments Section */}
      <section
        id="featured-heritage"
        className="relative py-16 sm:py-20 bg-cream overflow-hidden"
      >
        <CreamSketchWatermark className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] max-w-none pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                Curated Collection
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest mt-1.5">
                Iconic Heritage Across India
              </h2>
            </div>

            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-gold transition-colors"
            >
              View All Monuments
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredGrid.map((monument) => (
              <MonumentCard key={monument.id} monument={monument} compact />
            ))}
          </div>

          {/* Subtle Feature Highlights Strip */}
          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white/85 backdrop-blur-sm rounded-2xl p-6 border border-cream-dark shadow-soft flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-cream border border-gold/40 flex items-center justify-center shrink-0 text-forest">
                <Camera className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-forest">
                  AI-Powered Identification
                </h3>
                <p className="text-sm text-ink-muted mt-1 leading-relaxed">
                  Upload any monument photograph to retrieve verified architectural
                  identity and confidence scores.
                </p>
              </div>
            </div>

            <div className="bg-white/85 backdrop-blur-sm rounded-2xl p-6 border border-cream-dark shadow-soft flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-cream border border-gold/40 flex items-center justify-center shrink-0 text-forest">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-forest">
                  Rich Historical Records
                </h3>
                <p className="text-sm text-ink-muted mt-1 leading-relaxed">
                  Explore structured histories, dynasty timelines, architectural
                  styles, and cultural significance.
                </p>
              </div>
            </div>

            <div className="bg-white/85 backdrop-blur-sm rounded-2xl p-6 border border-cream-dark shadow-soft flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-cream border border-gold/40 flex items-center justify-center shrink-0 text-forest">
                <Volume2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-forest">
                  Guided Audio Narration
                </h3>
                <p className="text-sm text-ink-muted mt-1 leading-relaxed">
                  Listen to concise monument stories built for effortless on-site and
                  digital cultural discovery.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};
