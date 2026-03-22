'use client';

export function FounderStorySection() {
  return (
    <section className="relative bg-[#040d1a] py-28 overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-20" />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(0,212,255,0.04) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-3xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/[0.04] text-xs font-semibold text-white/50 tracking-widest uppercase mb-6">
            The Founder Story
          </div>
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            I Built the Tool I<br />
            <span className="gradient-text">Desperately Needed.</span>
          </h2>
        </div>

        <div className="card-glass rounded-2xl p-8 sm:p-10 space-y-6">
          <p className="text-base text-white/55 leading-relaxed">
            I&apos;m Eric Johnson, founder of Empowered Solutions. Over the past few years, I&apos;ve built multiple apps, AI tools, and SaaS products — not because I planned to become a serial builder, but because the tools I needed either didn&apos;t exist, cost a fortune, or forced me to stitch together 12 different platforms just to manage one project.
          </p>
          <p className="text-base text-white/55 leading-relaxed">
            Every time I started something new — for myself or a client — I&apos;d lose weeks just getting organized. Passwords scattered across sticky notes, API keys buried in emails, service links lost in browser bookmarks, build timelines in one tool, marketing in another. I was spending more time managing the chaos than building the product.
          </p>
          <p className="text-base text-white/55 leading-relaxed">
            So I built Solo Founder Launchpad. One place to manage every project — the roadmap, the credentials, the tech stack, the marketing, the sales. Everything a solo founder needs to go from idea to revenue without losing their mind. This is the platform I wish I had from day one.
          </p>

          <div className="flex items-center gap-4 pt-4 border-t border-white/[0.06]">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00d4ff] to-[#0ea5e9] flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-black text-[#040d1a]">EJ</span>
            </div>
            <div>
              <div className="text-sm font-bold text-white">Eric Johnson</div>
              <div className="text-xs text-white/40">Founder, Empowered Solutions Ltd Co</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
