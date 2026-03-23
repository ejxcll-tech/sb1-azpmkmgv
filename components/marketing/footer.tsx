'use client';

import Link from 'next/link';

const footerLinks = {
  Product: [
    { label: 'Platform Overview', href: '#platform' },
    { label: 'Features', href: '#features' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Changelog', href: '#' },
    { label: 'Roadmap', href: '#' },
  ],
  Company: [
    { label: 'About', href: '#about' },
    { label: 'Blog', href: '#' },
    { label: 'Careers', href: '#' },
    { label: 'Press Kit', href: '#' },
    { label: 'Contact', href: '#' },
  ],
  Legal: [
    { label: 'Privacy Policy', href: '#' },
    { label: 'Terms of Service', href: '#' },
    { label: 'Cookie Policy', href: '#' },
    { label: 'GDPR', href: '#' },
  ],
};

export function MarketingFooter() {
  return (
    <footer className="relative bg-[#030b17] border-t border-white/[0.05] pt-20 pb-10 overflow-hidden">
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] orb bg-[#00d4ff]/[0.03]" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-10 mb-16">
          {/* Brand */}
          <div className="col-span-2">
            <Link href="/" className="inline-flex items-center gap-3 mb-5 group">
              <div className="relative w-9 h-9">
                <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-[#00d4ff] to-[#0ea5e9] opacity-20 group-hover:opacity-40 transition-opacity" />
                <div className="absolute inset-[2px] rounded-[6px] bg-[#030b17] flex items-center justify-center">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="#00d4ff" strokeWidth="1.5" strokeLinejoin="round"/>
                    <path d="M2 17l10 5 10-5" stroke="#38bdf8" strokeWidth="1.5" strokeLinejoin="round"/>
                    <path d="M2 12l10 5 10-5" stroke="#7dd3fc" strokeWidth="1.5" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>
              <div>
                <span className="text-white font-bold text-lg leading-none tracking-tight">Solo Founder</span>
                <span className="block text-[10px] text-[#00d4ff]/60 font-medium tracking-[0.15em] uppercase leading-none mt-0.5">Launchpad · by Empowered Solutions</span>
              </div>
            </Link>
            <p className="text-sm text-white/35 leading-relaxed max-w-xs mb-6">
              Your complete hub for managing a project from idea to production and driving the full marketing and sales process — solo.
            </p>
            <div className="text-xs text-white/20 space-y-1">
              <p>Empowered Solutions Ltd Co</p>
              <a href="https://www.solofounder.work" className="text-[#00d4ff]/40 hover:text-[#00d4ff]/70 transition-colors">solofounder.work</a>
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group}>
              <h4 className="text-xs font-bold text-white/50 tracking-widest uppercase mb-4">{group}</h4>
              <ul className="space-y-2.5">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <a
                      href={href}
                      className="text-sm text-white/35 hover:text-white/70 transition-colors duration-200"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/[0.05] pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/20">
            &copy; {new Date().getFullYear()} Empowered Solutions Ltd Co. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-xs text-white/20">
            <span>solofounder.work</span>
            <span className="w-px h-3 bg-white/10" />
            <span>Powered by AI</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
