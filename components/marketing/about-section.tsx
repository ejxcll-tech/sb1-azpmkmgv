'use client';

const values = [
  {
    title: 'Founder-First',
    desc: "Every feature is built from the perspective of a solo operator. No bloat, no enterprise bureaucracy — just tools that move at founder speed.",
    icon: '⚡',
  },
  {
    title: 'Ship-Ready',
    desc: "We believe in speed as a feature. You should be able to go from idea to live in a single session. That's our baseline.",
    icon: '🚀',
  },
  {
    title: 'Transparent',
    desc: "No dark patterns. No hidden fees. No fake urgency. You always know what you're getting and what it costs.",
    icon: '🔍',
  },
];

export function AboutSection() {
  return (
    <section id="about" className="relative bg-[#060f20] py-28 overflow-hidden">
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 50% 40% at 20% 60%, rgba(56,189,248,0.04) 0%, transparent 70%)' }} />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/[0.04] text-xs font-semibold text-white/50 tracking-widest uppercase mb-6">
              About
            </div>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white mb-6 leading-tight">
              Built by founders,<br />
              <span className="gradient-text">for founders.</span>
            </h2>
            <p className="text-lg text-white/45 leading-relaxed mb-6">
              Solo Founder Launchpad is built by Empowered Solutions Ltd Co — a company founded on one belief: the best businesses are built by individuals who move fast, think clearly, and don't waste time on fragmented tooling.
            </p>
            <p className="text-base text-white/30 leading-relaxed mb-8">
              This is the platform we wish existed when we were building our first products — a cohesive hub that manages every phase from raw idea to production, then drives the full marketing and sales process without requiring a team.
            </p>
            <div className="flex items-center gap-4">
              <div className="h-px flex-1 bg-gradient-to-r from-[#00d4ff]/20 to-transparent" />
              <span className="text-xs text-white/25 font-medium tracking-wider uppercase">Empowered Solutions Ltd Co · solofounder.work</span>
              <div className="h-px flex-1 bg-gradient-to-l from-[#00d4ff]/20 to-transparent" />
            </div>
          </div>

          <div className="flex flex-col gap-5">
            {values.map((v, i) => (
              <div key={i} className="card-glass rounded-2xl p-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center flex-shrink-0 text-lg">
                    {v.icon}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white mb-1.5">{v.title}</h3>
                    <p className="text-sm text-white/40 leading-relaxed">{v.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
