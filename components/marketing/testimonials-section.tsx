'use client';

const testimonials = [
  {
    name: 'Marcus T.',
    role: 'SaaS Founder',
    company: 'Flowify',
    quote: 'I replaced Webflow, Mailchimp, Gumroad, and Stripe Dashboard with Solo Founder Launchpad. Launched in 18 hours and had paying customers by day three.',
    mrr: '$4,200 MRR in 6 weeks',
  },
  {
    name: 'Priya S.',
    role: 'Course Creator',
    company: 'DesignAcademy',
    quote: "The email sequence automation alone paid for itself 10x over. I had zero technical background and still shipped a full funnel solo.",
    mrr: '$11K first launch',
  },
  {
    name: 'Jordan K.',
    role: 'Consultant',
    company: 'GrowthOps',
    quote: "I've used everything from Clickfunnels to Notion. Nothing compares to the speed and cohesion of Solo Founder Launchpad. It thinks like a founder.",
    mrr: '3x conversion rate',
  },
  {
    name: 'Aiko M.',
    role: 'Digital Product Creator',
    company: 'CraftStack',
    quote: 'Built my waitlist to 1,200 subscribers before writing a single line of code. The landing page builder is genuinely world-class.',
    mrr: '1,200 waitlist in 2 weeks',
  },
  {
    name: 'Eli R.',
    role: 'Bootstrapped Founder',
    company: 'Stackd',
    quote: "I quit my job on a Friday, launched on Solo Founder Launchpad that weekend. Hit $1K MRR within 30 days. The platform just gets out of your way.",
    mrr: '$1K MRR in 30 days',
  },
  {
    name: 'Camille D.',
    role: 'Community Builder',
    company: 'CreatorBase',
    quote: 'The asset management and checkout integration meant I could sell memberships and digital downloads from day one. Flawless.',
    mrr: '400+ paying members',
  },
];

export function TestimonialsSection() {
  return (
    <section className="relative bg-[#040d1a] py-28 overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] orb bg-[#38bdf8]/[0.04]" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/[0.04] text-xs font-semibold text-white/50 tracking-widest uppercase mb-6">
            Founder Stories
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white mb-4">
            Real results from<br />
            <span className="gradient-text">real founders.</span>
          </h2>
          <p className="text-lg text-white/40">Not projections. Not demos. Actual revenue.</p>
        </div>

        <div className="columns-1 md:columns-2 lg:columns-3 gap-5 space-y-5">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="card-glass rounded-2xl p-6 break-inside-avoid"
            >
              <div className="flex mb-4">
                {[1,2,3,4,5].map(s => (
                  <svg key={s} className="w-4 h-4 text-[#fbbf24]" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-sm text-white/70 leading-relaxed mb-5 italic">&ldquo;{t.quote}&rdquo;</p>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-white">{t.name}</div>
                  <div className="text-xs text-white/40">{t.role} · {t.company}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-[#00d4ff]">{t.mrr}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
