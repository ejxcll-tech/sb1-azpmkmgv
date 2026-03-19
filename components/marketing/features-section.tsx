'use client';

const steps = [
  {
    num: '01',
    title: 'Capture the Idea',
    desc: 'Use the Journal and Project Hub to flesh out your concept — positioning, target audience, problem, and solution — before writing a single line of code.',
    detail: 'The Journal module is your thinking space. Document assumptions, competitive research, and vision. The Project Hub tracks your build phases from concept to shipped.',
  },
  {
    num: '02',
    title: 'Build & Launch',
    desc: 'Take your project from production-ready to publicly live with a high-converting landing page, waitlist capture, and digital asset hosting — all in one session.',
    detail: 'Every landing page section (hero, problem, features, social proof, pricing, FAQ) is pre-structured. Toggle from "Coming Soon" to "Live" with one click.',
  },
  {
    num: '03',
    title: 'Drive Marketing & Sales',
    desc: 'Waitlist flows auto-feed into automated email sequences. Configure Stripe offers and flip to checkout mode the moment you\'re ready to sell.',
    detail: 'Multi-step drip campaigns, contact segmentation, and a full CRM ensure every lead is nurtured from first touch to paid conversion — automatically.',
  },
  {
    num: '04',
    title: 'Manage, Measure & Grow',
    desc: 'Monitor MRR, churn, and conversion in real-time. Manage customers, deliver digital assets, and iterate — all from your solo founder command center.',
    detail: 'The Revenue Dashboard gives you the same visibility as a funded team. Asset management handles digital product delivery. The full loop — closed.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="relative bg-[#060f20] py-28 overflow-hidden">
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 40% at 80% 50%, rgba(0,212,255,0.04) 0%, transparent 70%)' }} />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          {/* Left: Section header sticky */}
          <div className="lg:sticky lg:top-32">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/[0.04] text-xs font-semibold text-white/50 tracking-widest uppercase mb-6">
              How It Works
            </div>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white mb-6 leading-tight">
              From raw idea<br />
              <span className="gradient-text">to paying customer</span><br />
              in 4 phases.
            </h2>
            <p className="text-lg text-white/40 leading-relaxed mb-10">
              The average solo founder wastes months juggling tools before shipping. Solo Founder Launchpad collapses that entire lifecycle into one cohesive platform.
            </p>

            <div className="flex flex-col gap-3">
              {['Project planning & Journal', 'Landing page builder', 'Stripe checkout', 'Email automation', 'Contact CRM', 'Revenue analytics'].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-sm text-white/60">
                  <svg className="w-4 h-4 text-[#00d4ff] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  {item}
                </div>
              ))}
            </div>
          </div>

          {/* Right: Steps */}
          <div className="flex flex-col gap-6">
            {steps.map((step, i) => (
              <div key={i} className="group relative card-glass rounded-2xl p-7 hover:border-[#00d4ff]/20">
                <div className="flex items-start gap-5">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-[#00d4ff]/[0.08] border border-[#00d4ff]/15 flex items-center justify-center group-hover:bg-[#00d4ff]/15 transition-colors duration-300">
                    <span className="text-xs font-black text-[#00d4ff] tracking-wider">{step.num}</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
                    <p className="text-sm font-medium text-white/60 mb-3 leading-relaxed">{step.desc}</p>
                    <p className="text-sm text-white/30 leading-relaxed">{step.detail}</p>
                  </div>
                </div>
                {i < steps.length - 1 && (
                  <div className="absolute -bottom-3 left-[1.75rem] w-px h-6 bg-gradient-to-b from-white/10 to-transparent" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
