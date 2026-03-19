'use client';

import Link from 'next/link';

export function CTASection() {
  return (
    <section className="relative bg-[#040d1a] py-28 overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40" />

      {/* Large background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[400px] orb bg-[#00d4ff]/[0.08] animate-pulse-slow" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[200px] orb bg-[#0ea5e9]/[0.06] animate-pulse-slow delay-500" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00d4ff]/20 bg-[#00d4ff]/[0.06] mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00d4ff] animate-pulse" />
          <span className="text-xs font-semibold text-[#00d4ff] tracking-widest uppercase">Start Today — Free Forever</span>
        </div>

        <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight mb-6 leading-tight">
          <span className="gradient-text-white">Your first customer</span><br />
          <span className="gradient-text">starts here.</span>
        </h2>

        <p className="text-xl text-white/40 leading-relaxed mb-12 max-w-xl mx-auto">
          Stop planning. Stop tool-hopping. Manage your project, launch your product, and drive sales — all from Solo Founder Launchpad.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <Link
            href="/register"
            className="btn-shimmer group inline-flex items-center gap-2 px-10 py-4 text-base font-bold text-[#040d1a] bg-gradient-to-r from-[#00d4ff] to-[#38bdf8] rounded-xl hover:shadow-2xl hover:shadow-[#00d4ff]/30 transition-all duration-300 hover:scale-[1.03]"
          >
            Launch Free — No Card Needed
            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-8 py-4 text-base font-semibold text-white/60 hover:text-white transition-colors duration-200"
          >
            Already have an account? Sign in
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-white/25">
          {['Free plan available', '14-day pro trial', 'Cancel anytime', 'GDPR compliant', 'SOC 2 in progress'].map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <svg className="w-3.5 h-3.5 text-[#00d4ff]/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              {item}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
