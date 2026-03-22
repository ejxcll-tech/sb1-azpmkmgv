'use client';

import Link from 'next/link';

export function BundleSection() {
  return (
    <section className="relative bg-[#060f20] py-28 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(0,212,255,0.05) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/[0.04] text-xs font-semibold text-white/50 tracking-widest uppercase mb-6">
            Bundle &amp; Save
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white mb-4">
            Get the Tool. Get the Knowledge.<br />
            <span className="gradient-text">Ship Faster.</span>
          </h2>
          <p className="text-lg text-white/40 max-w-2xl mx-auto">
            Two ways to unlock the full Solo Founder ecosystem — pick your path.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1 — The Builder Bundle */}
          <div className="relative rounded-2xl p-8 flex flex-col card-glass">
            <div className="flex items-center gap-3 mb-5">
              <span className="px-3 py-1 text-[10px] font-bold tracking-wider uppercase text-[#00d4ff] border border-[#00d4ff]/30 bg-[#00d4ff]/[0.08] rounded-full">
                Tool → Course
              </span>
            </div>
            <h3 className="text-2xl font-black text-white mb-3">The Builder Bundle</h3>
            <p className="text-sm text-white/50 leading-relaxed mb-6">
              Already using the Launchpad? Get the Solo Founder Masterclass at 40% off.
            </p>

            <div className="flex items-end gap-3 mb-6">
              <span className="text-4xl font-black gradient-text">$97</span>
              <span className="text-sm text-white/30 line-through mb-1.5">$167</span>
            </div>

            <Link
              href="/register"
              className="btn-shimmer block text-center px-6 py-3.5 rounded-xl text-sm font-bold border border-white/10 text-white/70 hover:bg-white/[0.06] hover:text-white hover:border-white/20 transition-all duration-300 mb-4"
            >
              Claim Course Discount →
            </Link>

            <p className="text-xs text-white/25 text-center mt-auto">
              Available to all paid Launchpad members
            </p>
          </div>

          {/* Card 2 — The Fast Track Bundle */}
          <div className="relative rounded-2xl p-8 flex flex-col bg-gradient-to-b from-[#00d4ff]/[0.1] to-[#0ea5e9]/[0.05] border border-[#00d4ff]/30 glow-cyan">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
              <span className="px-4 py-1.5 text-xs font-bold text-[#040d1a] bg-gradient-to-r from-[#00d4ff] to-[#38bdf8] rounded-full whitespace-nowrap">
                Most Popular
              </span>
            </div>

            <div className="flex items-center gap-3 mb-5">
              <span className="px-3 py-1 text-[10px] font-bold tracking-wider uppercase text-[#00d4ff] border border-[#00d4ff]/30 bg-[#00d4ff]/[0.08] rounded-full">
                Course → Tool
              </span>
            </div>
            <h3 className="text-2xl font-black text-white mb-3">The Fast Track Bundle</h3>
            <p className="text-sm text-white/50 leading-relaxed mb-6">
              Learn the full solo founder playbook — get 3 months Growth plan FREE when you complete the course.
            </p>

            <div className="flex items-end gap-3 mb-1">
              <span className="text-4xl font-black gradient-text">3 Months FREE</span>
            </div>
            <p className="text-sm text-white/30 mb-6">Value $147</p>

            <Link
              href="/register"
              className="btn-shimmer block text-center px-6 py-3.5 rounded-xl text-sm font-bold bg-gradient-to-r from-[#00d4ff] to-[#38bdf8] text-[#040d1a] hover:shadow-lg hover:shadow-[#00d4ff]/25 hover:scale-[1.02] transition-all duration-300 mb-4"
            >
              Start with the Course →
            </Link>

            <p className="text-xs text-white/25 text-center mt-auto">
              Includes immediate Launchpad Growth access
            </p>
          </div>
        </div>

        <p className="text-center text-sm text-white/25 mt-10">
          Bundle pricing available for limited time. Offer subject to change.
        </p>
      </div>
    </section>
  );
}
