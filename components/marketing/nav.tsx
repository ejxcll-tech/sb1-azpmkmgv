'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export function MarketingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#040d1a]/90 backdrop-blur-xl border-b border-white/[0.06]'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative w-9 h-9">
              <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-[#00d4ff] to-[#0ea5e9] opacity-20 group-hover:opacity-40 transition-opacity duration-300" />
              <div className="absolute inset-[2px] rounded-[6px] bg-[#040d1a] flex items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="#00d4ff" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M2 17l10 5 10-5" stroke="#38bdf8" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M2 12l10 5 10-5" stroke="#7dd3fc" strokeWidth="1.5" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
            <div>
              <span className="text-white font-bold text-lg leading-none tracking-tight">Solo Founder</span>
              <span className="block text-[10px] text-[#00d4ff]/70 font-medium tracking-[0.15em] uppercase leading-none mt-0.5">Launchpad · by Empowered Solutions</span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {[
              { label: 'Platform', href: '#platform' },
              { label: 'Features', href: '#features' },
              { label: 'Pricing', href: '#pricing' },
              { label: 'About', href: '#about' },
            ].map(({ label, href }) => (
              <a
                key={href}
                href={href}
                className="px-4 py-2 text-sm font-medium text-white/60 hover:text-white transition-colors duration-200 rounded-lg hover:bg-white/[0.05]"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-white/70 hover:text-white transition-colors duration-200"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="btn-shimmer px-5 py-2.5 text-sm font-semibold text-[#040d1a] bg-gradient-to-r from-[#00d4ff] to-[#38bdf8] rounded-lg hover:shadow-lg hover:shadow-[#00d4ff]/20 transition-all duration-300 hover:scale-[1.02]"
            >
              Start Free
            </Link>
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 text-white/70 hover:text-white"
            aria-label="Toggle menu"
          >
            <div className="w-5 flex flex-col gap-1">
              <span className={`block h-0.5 bg-current transition-all duration-300 ${mobileOpen ? 'rotate-45 translate-y-1.5' : ''}`} />
              <span className={`block h-0.5 bg-current transition-all duration-300 ${mobileOpen ? 'opacity-0' : ''}`} />
              <span className={`block h-0.5 bg-current transition-all duration-300 ${mobileOpen ? '-rotate-45 -translate-y-1.5' : ''}`} />
            </div>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-[#040d1a]/95 backdrop-blur-xl border-b border-white/[0.06]">
          <div className="px-6 py-4 space-y-2">
            {[
              { label: 'Platform', href: '#platform' },
              { label: 'Features', href: '#features' },
              { label: 'Pricing', href: '#pricing' },
              { label: 'About', href: '#about' },
            ].map(({ label, href }) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-3 text-sm font-medium text-white/70 hover:text-white hover:bg-white/[0.05] rounded-lg transition-colors"
              >
                {label}
              </a>
            ))}
            <div className="pt-2 flex flex-col gap-2">
              <Link href="/login" className="block text-center px-4 py-3 text-sm font-medium text-white/70 hover:text-white border border-white/10 rounded-lg">
                Sign in
              </Link>
              <Link href="/register" className="block text-center px-4 py-3 text-sm font-semibold text-[#040d1a] bg-gradient-to-r from-[#00d4ff] to-[#38bdf8] rounded-lg">
                Start Free
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
