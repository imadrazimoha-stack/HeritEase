import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  MapPin,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { CreamSketchWatermark } from '../components/HeritageSvg';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please fill in your name, email address, and message.');
      return;
    }

    setError('');
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <Layout showCtaBanner>
      <section className="relative py-14 sm:py-20 bg-cream overflow-hidden min-h-[74vh]">
        <CreamSketchWatermark className="absolute bottom-0 left-0 w-[640px] max-w-none opacity-75 pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-forest tracking-tight">
              Get in Touch
            </h1>
            <p className="mt-2 font-serif text-lg sm:text-xl text-ink font-medium">
              We&apos;d love to hear from you!
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* LEFT Column: Introduction, Email, Location, Decorative Image */}
            <div className="lg:col-span-5 space-y-6">
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                Have a question about HeritEase, feedback on monument
                information, or suggestions for our academic mini project? Reach
                out to us using the details below or send us a message.
              </p>

              <div className="bg-white/85 backdrop-blur-sm rounded-2xl p-6 border border-cream-dark shadow-soft space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-cream border border-gold/40 flex items-center justify-center text-forest shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-forest">Email</p>
                    <p className="text-sm text-ink-muted mt-0.5">
                      hello@heritease.in
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-cream border border-gold/40 flex items-center justify-center text-forest shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-forest">Location</p>
                    <p className="text-sm text-ink-muted mt-0.5">India</p>
                  </div>
                </div>
              </div>

              {/* Small Heritage-Inspired Decorative Image */}
              <div className="bg-white p-2 rounded-2xl border border-cream-dark shadow-soft">
                <div className="aspect-[16/9] rounded-xl overflow-hidden bg-cream-dark">
                  <img
                    src="/images/hawa-mahal.jpg"
                    alt="Hawa Mahal sandstone facade in Jaipur, India"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="px-2 pt-2 pb-1 text-xs text-ink-muted">
                  Jaipur, Rajasthan &mdash; Heritage of India
                </p>
              </div>
            </div>

            {/* RIGHT Column: Contact Form */}
            <div className="lg:col-span-7">
              <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 sm:p-8 border border-cream-dark shadow-card">
                {submitted && (
                  <div
                    role="status"
                    className="mb-5 p-4 rounded-xl bg-[#4B8B5C]/15 border border-[#4B8B5C]/40 flex items-center gap-3 text-sm text-forest"
                  >
                    <CheckCircle2 className="w-5 h-5 text-[#3E7B4F] shrink-0" />
                    <span>
                      Thank you for reaching out! Your message has been recorded
                      in this frontend demonstration.
                    </span>
                  </div>
                )}

                {error && (
                  <p
                    role="alert"
                    className="mb-4 text-xs sm:text-sm font-medium text-red-700"
                  >
                    {error}
                  </p>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-forest mb-1.5"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full px-4 py-3 rounded-xl bg-cream-light text-ink placeholder:text-ink-muted/70 border border-cream-dark focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-forest mb-1.5"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email address"
                      className="w-full px-4 py-3 rounded-xl bg-cream-light text-ink placeholder:text-ink-muted/70 border border-cream-dark focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold uppercase tracking-wider text-forest mb-1.5"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your question, feedback, or suggestion..."
                      className="w-full px-4 py-3 rounded-xl bg-cream-light text-ink placeholder:text-ink-muted/70 border border-cream-dark focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gold hover:bg-gold-hover text-forest font-semibold text-sm shadow-sm transition-all duration-200 hover:-translate-y-0.5"
                  >
                    Send Message
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};
