import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe, Instagram, Mail, Youtube } from 'lucide-react';
import { BrandMark, MonumentSilhouetteSkyline } from './HeritageSvg';

interface FooterProps {
  showCtaBanner?: boolean;
}

export const Footer: React.FC<FooterProps> = ({ showCtaBanner = true }) => {
  return (
    <footer className="bg-forest text-white">
      {showCtaBanner && (
        <section className="relative overflow-hidden bg-forest pt-16 pb-20 sm:pt-20 sm:pb-24 border-b border-white/10">
          <MonumentSilhouetteSkyline className="absolute bottom-0 left-0 w-full h-28 sm:h-36 pointer-events-none" />
          <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-semibold text-white tracking-tight">
              Identify a Monument Today
            </h2>
            <p className="mt-3 text-base sm:text-lg text-cream/85 max-w-xl mx-auto">
              Be a part of the journey to preserve India&apos;s heritage.
            </p>
            <div className="mt-7">
              <Link
                to="/identify"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gold hover:bg-gold-hover text-forest font-semibold text-sm sm:text-base shadow-md transition-all duration-200 hover:-translate-y-0.5"
              >
                Start Exploring
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Bottom Footer Bar */}
      <div className="bg-forest-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-white/10">
            <Link to="/" className="flex items-center gap-2.5">
              <BrandMark className="w-8 h-8" />
              <span className="font-serif text-xl font-semibold text-white">
                HeritEase
              </span>
            </Link>

            <nav
              aria-label="Footer Navigation"
              className="flex flex-wrap items-center justify-center gap-6 text-sm text-cream/85"
            >
              <Link to="/" className="hover:text-gold-light transition-colors">
                Home
              </Link>
              <Link to="/identify" className="hover:text-gold-light transition-colors">
                Identify
              </Link>
              <Link to="/explore" className="hover:text-gold-light transition-colors">
                Explore
              </Link>
              <Link to="/about" className="hover:text-gold-light transition-colors">
                About
              </Link>
              <Link to="/contact" className="hover:text-gold-light transition-colors">
                Contact
              </Link>
            </nav>

            <div className="flex items-center gap-3">
              <a
                href="#instagram"
                onClick={(e) => e.preventDefault()}
                aria-label="Instagram"
                className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-cream/80 hover:border-gold hover:text-gold-light transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#youtube"
                onClick={(e) => e.preventDefault()}
                aria-label="YouTube"
                className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-cream/80 hover:border-gold hover:text-gold-light transition-colors"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <a
                href="#web"
                onClick={(e) => e.preventDefault()}
                aria-label="Website"
                className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-cream/80 hover:border-gold hover:text-gold-light transition-colors"
              >
                <Globe className="w-4 h-4" />
              </a>
              <Link
                to="/contact"
                aria-label="Contact Email"
                className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-cream/80 hover:border-gold hover:text-gold-light transition-colors"
              >
                <Mail className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-cream/65">
            <p>&copy; 2026 HeritEase. All rights reserved.</p>
            <p>Preserving the Past. Inspiring the Future.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
