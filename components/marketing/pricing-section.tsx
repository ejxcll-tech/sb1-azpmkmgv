'use client';

import Link from 'next/link';

const plans = [
  {
    name: 'Starter',
    price: 'Free',
    sub: 'forever',
    desc: 'Everything you need to validate and launch your first idea.',
    features: [
      '1 workspace',
      '1 landing page',
      'Up to 500 contacts',
      'Stripe checkout',
      'Basic email sequences (3 steps)',
      'Asset hosting (1GB)',
      'Solo Founder Launchpad subdomain',
    ],
    cta: 'Get Started Free',
    href: '/register',
    highlight: false,
    badge: null,
  },
  {
    name: 'Growth',
    price: '$49',
    sub: 'per month',
    desc: 'For founders ready to scale past validation into real revenue.',
    features: [
      '3 workspaces',
      'Unlimited landing pages',
      'Up to 10,000 contacts',
      'Advanced email sequences',
      'Custom domain',
      'Asset hosting (25GB)',
      'Revenue analytics dashboard',
      'Priority support',
    ],
    cta: 'Start 14-Day Trial',
    href: '/register',
    highlight: true,
    badge: 'Most Popular',
  },
  {
    name: 'Scale',
    price: '$149',
    sub: 'per month',
    desc: 'Full power for founders managing multiple products or businesses.',
    features: [
      'Unlimited workspaces',
      'Unlimited everything',
      'Unlimited contacts',
      'AI copywriting assist',
      'White-label option',
      'Asset hosting (250GB)',
      'API access',
      'Dedicated account manager',
    ],
    cta: 'Start 14-Day Trial',
    href: '/register',
    highlight: false,
    badge: null,
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="relative bg-[#060f20] py-28 overflow-hidden">
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 50%, rgba(0,212,255,0.04) 0%, transparent 70%)' }} />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/[0.04] text-xs font-semibold text-white/50 tracking-widest uppercase mb-6">
            Pricing
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white mb-4">
            Simple pricing.<br />
            <span className="gradient-text">Zero surprises.</span>
          </h2>
          <p className="text-lg text-white/40 max-w-lg mx-auto">
            Start free. Upgrade when you're ready. Cancel anytime — no contracts, no lock-in.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan, i) => (
            <div
              key={i}
              className={`relative rounded-2xl p-8 flex flex-col transition-all duration-300 ${
                plan.highlight
                  ? 'bg-gradient-to-b from-[#00d4ff]/[0.1] to-[#0ea5e9]/[0.05] border border-[#00d4ff]/30 glow-cyan'
                  : 'card-glass'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="px-4 py-1.5 text-xs font-bold text-[#040d1a] bg-gradient-to-r from-[#00d4ff] to-[#38bdf8] rounded-full whitespace-nowrap">
                    {plan.badge}
                  </span>
                </div>
              )}

              <div className="mb-7">
                <h3 className="text-sm font-bold text-white/50 tracking-widest uppercase mb-3">{plan.name}</h3>
                <div className="flex items-end gap-1 mb-2">
                  <span className={`text-4xl font-black ${plan.highlight ? 'gradient-text' : 'text-white'}`}>{plan.price}</span>
                  <span className="text-sm text-white/30 mb-1.5">/{plan.sub}</span>
                </div>
                <p className="text-sm text-white/40 leading-relaxed">{plan.desc}</p>
              </div>

              <ul className="flex-1 space-y-3 mb-8">
                {plan.features.map((f, fi) => (
                  <li key={fi} className="flex items-start gap-3 text-sm text-white/60">
                    <svg className={`w-4 h-4 flex-shrink-0 mt-0.5 ${plan.highlight ? 'text-[#00d4ff]' : 'text-white/40'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href={plan.href}
                className={`btn-shimmer block text-center px-6 py-3.5 rounded-xl text-sm font-bold transition-all duration-300 ${
                  plan.highlight
                    ? 'bg-gradient-to-r from-[#00d4ff] to-[#38bdf8] text-[#040d1a] hover:shadow-lg hover:shadow-[#00d4ff]/25 hover:scale-[1.02]'
                    : 'border border-white/10 text-white/70 hover:bg-white/[0.06] hover:text-white hover:border-white/20'
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-white/25 mt-10">
          All plans include SSL, 99.9% uptime SLA, and GDPR-compliant data handling · Solo Founder Launchpad by Empowered Solutions Ltd Co
        </p>
      </div>
    </section>
  );
}
