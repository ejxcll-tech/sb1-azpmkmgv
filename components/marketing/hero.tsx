'use client';

import Link from 'next/link';

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#040d1a]">
      {/* Background grid */}
      <div className="absolute inset-0 grid-bg opacity-60" />

      {/* Orb glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] orb bg-[#00d4ff]/[0.06] animate-pulse-slow" />
      <div className="absolute top-2/3 left-1/4 w-[400px] h-[400px] orb bg-[#0ea5e9]/[0.08] animate-pulse-slow delay-700" />
      <div className="absolute top-1/3 right-1/4 w-[300px] h-[300px] orb bg-[#38bdf8]/[0.05] animate-pulse-slow delay-400" />

      {/* Subtle radial highlight */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(0,212,255,0.07) 0%, transparent 70%)' }} />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 pt-32 pb-20 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00d4ff]/20 bg-[#00d4ff]/[0.06] mb-8 animate-fade-in">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00d4ff] animate-pulse" />
          <span className="text-xs font-semibold text-[#00d4ff] tracking-widest uppercase">Solo Founder Launchpad</span>
          <span className="text-xs text-white/40">by Empowered Solutions</span>
        </div>

        {/* Headline */}
        <h1 className="text-5xl sm:text-6xl lg:text-8xl font-black tracking-tight leading-[0.92] mb-8 animate-fade-up">
          <span className="gradient-text-white block">Idea to Revenue.</span>
          <span className="gradient-text block mt-1">One Platform.</span>
          <span className="text-white/30 block text-3xl sm:text-4xl lg:text-5xl font-light tracking-wide mt-4">Built for Founders Who Ship.</span>
        </h1>

        {/* Sub-headline */}
        <p className="max-w-2xl mx-auto text-lg sm:text-xl text-white/50 leading-relaxed mb-12 animate-fade-up delay-200">
          Solo Founder Launchpad is your complete hub — manage your project from raw idea through production, then drive the entire marketing and sales process, all in one place. No tool chaos. Total control.
        </p>

        {/* CTA Row */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20 animate-fade-up delay-300">
          <Link
            href="/register"
            className="btn-shimmer group relative inline-flex items-center gap-2 px-8 py-4 text-base font-bold text-[#040d1a] bg-gradient-to-r from-[#00d4ff] to-[#38bdf8] rounded-xl hover:shadow-2xl hover:shadow-[#00d4ff]/25 transition-all duration-300 hover:scale-[1.03]"
          >
            Launch Your Business Free
            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
          <a
            href="#platform"
            className="inline-flex items-center gap-2 px-8 py-4 text-base font-semibold text-white/70 border border-white/10 rounded-xl hover:bg-white/[0.05] hover:border-white/20 hover:text-white transition-all duration-300"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            See How It Works
          </a>
        </div>

        {/* Social proof micro-bar */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-white/35 animate-fade-up delay-400">
          <div className="flex items-center gap-1.5">
            <span className="flex -space-x-1.5">
              {['#00d4ff','#38bdf8','#0ea5e9','#7dd3fc','#bae6fd'].map((c, i) => (
                <span key={i} className="w-6 h-6 rounded-full border-2 border-[#040d1a]" style={{ background: c, opacity: 0.8 }} />
              ))}
            </span>
            <span>2,400+ founders onboard</span>
          </div>
          <span className="w-px h-4 bg-white/10" />
          <div className="flex items-center gap-1">
            {[1,2,3,4,5].map(i => (
              <svg key={i} className="w-3.5 h-3.5 text-[#fbbf24]" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
            <span className="ml-1">4.9/5 rating</span>
          </div>
          <span className="w-px h-4 bg-white/10" />
          <span>No credit card required</span>
        </div>

        {/* Scroll cue */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 animate-float">
          <span className="text-[10px] text-white/20 tracking-widest uppercase">Scroll</span>
          <svg className="w-4 h-4 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </section>
  );
}
