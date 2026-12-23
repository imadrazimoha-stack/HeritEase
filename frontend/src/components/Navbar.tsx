import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandMark } from './HeritageSvg';

interface NavbarProps {
  transparentOnTop?: boolean;
}

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Identify', to: '/identify' },
  { label: 'Explore', to: '/explore' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ transparentOnTop = false }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isHomeHero = transparentOnTop && location.pathname === '/';

  return (
    <header
      className={`w-full z-40 transition-colors duration-300 ${
        isHomeHero
          ? 'absolute top-0 left-0 bg-forest/45 backdrop-blur-md border-b border-white/15'
          : 'sticky top-0 bg-forest shadow-md border-b border-forest-light/40'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between">
        {/* Left: Brand Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 group focus:outline-none"
          onClick={() => setMobileMenuOpen(false)}
        >
          <BrandMark className="w-9 h-9 transition-transform duration-200 group-hover:scale-105" />
          <span className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-white">
            HeritEase
          </span>
        </Link>

        {/* Center: Desktop Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-8"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `nav-underline text-sm font-medium tracking-wide transition-colors duration-200 ${
                  isActive
                    ? 'active text-gold-light'
                    : 'text-white/90 hover:text-white'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right: Primary Gold CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <Link
            to="/explore"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 rounded-full bg-gold hover:bg-gold-hover text-forest font-semibold text-sm shadow-sm transition-all duration-200 hover:-translate-y-0.5"
          >
            Explore Heritage
          </Link>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-forest-dark/95 backdrop-blur-md border-t border-white/10 px-4 py-4 space-y-2">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-white/10 text-gold-light border-l-2 border-gold'
                    : 'text-white/90 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <div className="pt-2">
            <Link
              to="/explore"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-center px-5 py-2.5 rounded-full bg-gold hover:bg-gold-hover text-forest font-semibold text-sm transition-colors"
            >
              Explore Heritage
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
