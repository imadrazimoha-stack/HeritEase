import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Landmark,
  Sparkles,
  Target,
  Volume2,
} from 'lucide-react';
import { Layout } from '../components/Layout';

export const AboutPage: React.FC = () => {
  return (
    <Layout showCtaBanner>
      {/* Editorial Introduction Hero */}
      <section className="bg-cream overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column */}
            <div className="lg:col-span-6 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                  College Mini Project
                </p>
                <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-semibold text-forest tracking-tight">
                  About HeritEase
                </h1>
                <p className="mt-2 font-serif text-xl sm:text-2xl text-ink font-medium">
                  Preserving Heritage, Empowering Discovery
                </p>
              </div>

              <p className="text-sm sm:text-base text-ink leading-relaxed">
                <strong>HeritEase</strong> (
                <em>
                  Image-Based Heritage Structure Recognition and Digital
                  Information Retrieval System
                </em>
                ) is an academic mini project built to make India&apos;s
                architectural heritage approachable through visual recognition
                and structured digital storytelling.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="bg-white/90 rounded-2xl p-5 border border-cream-dark shadow-sm">
                  <h2 className="font-serif text-lg font-semibold text-forest">
                    The Problem
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm text-ink-muted leading-relaxed">
                    Travelers and students often encounter historic structures
                    without knowing their name, dynasty, or context, while
                    authentic records are scattered across dense archives.
                  </p>
                </div>

                <div className="bg-white/90 rounded-2xl p-5 border border-cream-dark shadow-sm">
                  <h2 className="font-serif text-lg font-semibold text-forest">
                    Our Proposed Solution
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm text-ink-muted leading-relaxed">
                    An intuitive web platform where a single monument photograph
                    unlocks structured historical timelines, architectural
                    insights, and guided audio narration.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/identify"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gold hover:bg-gold-hover text-forest font-semibold text-sm shadow-sm transition-all duration-200 hover:-translate-y-0.5"
                >
                  Try Monument Recognition
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-forest/25 text-forest hover:bg-white font-medium text-sm transition-colors"
                >
                  Browse Monument Gallery
                </Link>
              </div>
            </div>

            {/* Right Column: Large Monument Photograph */}
            <div className="lg:col-span-6">
              <div className="relative rounded-tl-[90px] sm:rounded-tl-[140px] rounded-tr-3xl rounded-b-3xl overflow-hidden shadow-card border-4 border-white aspect-[4/3.2]">
                <img
                  src="/images/khajuraho-temple.jpg"
                  alt="Carved sandstone Indian heritage temple spire in warm sunlight"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Project Objectives */}
      <section className="py-14 bg-cream-light border-t border-cream-dark">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/90 rounded-3xl p-7 sm:p-10 border border-cream-dark shadow-soft">
            <div className="flex items-center gap-3 mb-5">
              <Target className="w-5 h-5 text-gold" />
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
                Project Objectives
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm sm:text-base text-ink leading-relaxed">
              <div className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-gold mt-2.5 shrink-0" />
                <p>
                  Enable effortless monument identification from user-uploaded
                  photographs with clear visual feedback.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-gold mt-2.5 shrink-0" />
                <p>
                  Present historical, architectural, and cultural context in a
                  clean, magazine-style digital reading format.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-gold mt-2.5 shrink-0" />
                <p>
                  Support regional browsing and keyword search across major
                  Indian heritage landmarks.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-gold mt-2.5 shrink-0" />
                <p>
                  Improve accessibility by pairing written heritage records with
                  spoken audio narration.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Features (4 Pillars) */}
      <section className="py-16 bg-cream border-t border-cream-dark">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              Key Capabilities
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest mt-1.5">
              Main Features
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-cream-dark shadow-soft hover:-translate-y-1 transition-transform duration-300">
              <div className="w-11 h-11 rounded-full bg-cream border border-gold/40 flex items-center justify-center text-forest">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="mt-4 font-serif text-lg font-semibold text-forest">
                Image-Based Monument Identification
              </h3>
              <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                Upload photographs or test curated examples to identify historic
                Indian monuments and view match confidence.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-cream-dark shadow-soft hover:-translate-y-1 transition-transform duration-300">
              <div className="w-11 h-11 rounded-full bg-cream border border-gold/40 flex items-center justify-center text-forest">
                <Landmark className="w-5 h-5" />
              </div>
              <h3 className="mt-4 font-serif text-lg font-semibold text-forest">
                Historical &amp; Architectural Information
              </h3>
              <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                Read structured chronicles, building styles, construction eras,
                and verified reference sources.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-cream-dark shadow-soft hover:-translate-y-1 transition-transform duration-300">
              <div className="w-11 h-11 rounded-full bg-cream border border-gold/40 flex items-center justify-center text-forest">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="mt-4 font-serif text-lg font-semibold text-forest">
                Cultural Heritage Discovery
              </h3>
              <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                Explore monuments across North, South, East, and West India
                through a curated, searchable gallery.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-cream-dark shadow-soft hover:-translate-y-1 transition-transform duration-300">
              <div className="w-11 h-11 rounded-full bg-cream border border-gold/40 flex items-center justify-center text-forest">
                <Volume2 className="w-5 h-5" />
              </div>
              <h3 className="mt-4 font-serif text-lg font-semibold text-forest">
                Audio Narration
              </h3>
              <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                Listen to concise monument summaries using built-in browser
                speech synthesis for hands-free discovery.
              </p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};
