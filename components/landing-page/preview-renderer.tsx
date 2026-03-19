'use client';
import { useState } from 'react';
import { Feature, Testimonial, FaqItem, Offer, Workspace, LandingPage } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CircleCheck as CheckCircle2, ChevronDown, ChevronUp, Star, Zap, ArrowRight } from 'lucide-react';

export interface PreviewData {
  workspace: Workspace;
  hero: { headline: string; subheadline: string; ctaText: string; imageUrl: string };
  problem: { title: string; body: string };
  solution: { title: string };
  features: Feature[];
  testimonials: Testimonial[];
  pricing: { title: string; subtitle: string };
  faqItems: FaqItem[];
  visibility: { problem: boolean; features: boolean; testimonials: boolean; pricing: boolean; faq: boolean };
  isLaunched: boolean;
  offers: Offer[];
}

function AccordionFaq({ faq }: { faq: FaqItem }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors">
        <span className="font-medium text-gray-900 text-sm">{faq.question}</span>
        {open ? <ChevronUp className="h-4 w-4 text-gray-400 flex-shrink-0" /> : <ChevronDown className="h-4 w-4 text-gray-400 flex-shrink-0" />}
      </button>
      {open && <div className="px-5 pb-5 text-gray-600 text-xs leading-relaxed border-t border-gray-100 pt-3">{faq.answer}</div>}
    </div>
  );
}

export function LandingPagePreview({ data }: { data: PreviewData }) {
  const { workspace, hero, problem, solution, features, testimonials, pricing, faqItems, visibility, isLaunched, offers } = data;
  const primaryOffer = offers.find(o => o.is_primary) ?? offers[0];

  return (
    <div className="min-h-full bg-white text-[13px] leading-snug">
      <nav className="border-b border-gray-100 px-4 py-3 sticky top-0 bg-white/95 backdrop-blur z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-md bg-primary flex items-center justify-center"><Zap className="h-3 w-3 text-white" /></div>
            <span className="font-semibold text-gray-900 text-sm">{workspace.name}</span>
          </div>
          {isLaunched && primaryOffer && (
            <Button size="sm" className="h-7 text-xs gap-1 px-3">Get started <ArrowRight className="h-3 w-3" /></Button>
          )}
        </div>
      </nav>

      <section className="pt-12 pb-16 px-4 bg-gradient-to-b from-blue-50/50 to-white">
        <div className="text-center max-w-xl mx-auto">
          <Badge variant="secondary" className="mb-4 text-xs">{isLaunched ? 'Now Available' : 'Coming Soon'}</Badge>
          <h1 className="text-2xl font-bold text-gray-900 leading-tight mb-4">
            {hero.headline || 'Your Compelling Headline Here'}
          </h1>
          <p className="text-sm text-gray-600 leading-relaxed mb-8 max-w-md mx-auto">
            {hero.subheadline || 'A brief description of what you are building.'}
          </p>
          {isLaunched ? (
            <Button size="sm" className="gap-2 h-10 px-6 text-sm">
              {hero.ctaText || 'Get Started'} <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <div className="flex flex-col gap-2 w-full max-w-sm mx-auto">
              <div className="h-10 rounded-md border border-gray-200 bg-white/80 flex items-center px-3 text-gray-400 text-sm">Your name (optional)</div>
              <div className="flex gap-2">
                <div className="h-10 rounded-md border border-gray-200 bg-white/80 flex-1 flex items-center px-3 text-gray-400 text-sm">your@email.com</div>
                <Button size="sm" className="h-10 px-4 text-sm whitespace-nowrap">{hero.ctaText || 'Join Waitlist'}</Button>
              </div>
            </div>
          )}
        </div>
        {hero.imageUrl && (
          <div className="max-w-2xl mx-auto mt-10">
            <img src={hero.imageUrl} alt={workspace.name} className="rounded-xl shadow-lg w-full object-cover" />
          </div>
        )}
      </section>

      {visibility.problem && (problem.title || problem.body) && (
        <section className="py-12 px-4 bg-gray-900 text-white">
          <div className="max-w-xl mx-auto text-center">
            <h2 className="text-xl font-bold mb-4">{problem.title}</h2>
            <p className="text-gray-300 leading-relaxed text-sm">{problem.body}</p>
          </div>
        </section>
      )}

      {visibility.features && features.filter(f => f.title).length > 0 && (
        <section className="py-12 px-4">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10"><h2 className="text-xl font-bold text-gray-900">{solution.title || 'The Solution'}</h2></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {features.filter(f => f.title).map((feature, idx) => (
                <div key={feature.id || idx} className="p-4 rounded-xl border border-gray-100 hover:border-primary/30 hover:shadow-sm transition-all">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center mb-3"><CheckCircle2 className="h-4 w-4 text-primary" /></div>
                  <h3 className="font-semibold text-gray-900 mb-1 text-sm">{feature.title}</h3>
                  <p className="text-gray-600 text-xs leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {visibility.testimonials && testimonials.filter(t => t.quote).length > 0 && (
        <section className="py-12 px-4 bg-gray-50">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10"><h2 className="text-xl font-bold text-gray-900">What people say</h2></div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {testimonials.filter(t => t.quote).map((t, idx) => (
                <div key={t.id || idx} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                  <div className="flex gap-0.5 mb-3">{[...Array(5)].map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />)}</div>
                  <p className="text-gray-700 text-xs leading-relaxed mb-3 italic">&ldquo;{t.quote}&rdquo;</p>
                  <p className="font-semibold text-gray-900 text-xs">{t.name}</p>
                  <p className="text-gray-500 text-xs">{t.role}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {visibility.pricing && offers.length > 0 && (
        <section className="py-12 px-4">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-xl font-bold text-gray-900">{pricing.title || 'Simple Pricing'}</h2>
              {pricing.subtitle && <p className="text-gray-500 mt-1 text-sm">{pricing.subtitle}</p>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto">
              {offers.map(offer => (
                <div key={offer.id} className={`relative p-6 rounded-xl border-2 ${offer.is_primary ? 'border-primary bg-primary/5 shadow-md' : 'border-gray-200'}`}>
                  {offer.is_primary && <div className="absolute -top-3 left-1/2 -translate-x-1/2"><Badge className="text-xs">Most Popular</Badge></div>}
                  <p className="font-bold text-base text-gray-900 mb-1">{offer.name}</p>
                  <div className="flex items-baseline gap-1 mb-3">
                    <span className="text-3xl font-bold text-gray-900">${(offer.price / 100).toFixed(0)}</span>
                    <span className="text-gray-500 text-xs">{offer.billing_type === 'subscription' ? '/mo' : ' one-time'}</span>
                  </div>
                  {offer.description && <p className="text-gray-600 text-xs leading-relaxed mb-4">{offer.description}</p>}
                  {isLaunched ? (
                    <Button className="w-full gap-2 text-xs h-9" variant={offer.is_primary ? 'default' : 'outline'}>Get Started <ArrowRight className="h-3 w-3" /></Button>
                  ) : (
                    <p className="text-xs text-gray-400 text-center">Available at launch</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {visibility.faq && faqItems.filter(f => f.question).length > 0 && (
        <section className="py-12 px-4 bg-gray-50">
          <div className="max-w-xl mx-auto">
            <div className="text-center mb-10"><h2 className="text-xl font-bold text-gray-900">Frequently asked questions</h2></div>
            <div className="space-y-2">
              {faqItems.filter(f => f.question).map((faq, idx) => <AccordionFaq key={faq.id || idx} faq={faq} />)}
            </div>
          </div>
        </section>
      )}

      {!isLaunched && (
        <section className="py-12 px-4 bg-gradient-to-b from-white to-blue-50/30">
          <div className="max-w-md mx-auto text-center">
            <h2 className="text-xl font-bold text-gray-900 mb-3">Join the waitlist</h2>
            <p className="text-gray-600 mb-6 text-sm">Be first to know when we launch.</p>
            <div className="flex flex-col gap-2">
              <div className="h-10 rounded-md border border-gray-200 bg-white/80 flex items-center px-3 text-gray-400 text-sm">Your name (optional)</div>
              <div className="flex gap-2">
                <div className="h-10 rounded-md border border-gray-200 bg-white/80 flex-1 flex items-center px-3 text-gray-400 text-sm">your@email.com</div>
                <Button size="sm" className="h-10 px-4 text-sm whitespace-nowrap">{hero.ctaText || 'Join Waitlist'}</Button>
              </div>
            </div>
          </div>
        </section>
      )}

      <footer className="border-t border-gray-100 py-6 px-4 text-center text-xs text-gray-400">
        <p>© {new Date().getFullYear()} {workspace.name}. All rights reserved.</p>
      </footer>
    </div>
  );
}
