'use client';
import { useState } from 'react';
import { Workspace, LandingPage, Offer, Feature, Testimonial, FaqItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { CircleCheck as CheckCircle2, ChevronDown, ChevronUp, ArrowRight, Star, Loader as Loader2, Zap } from 'lucide-react';
import { toast } from 'sonner';

interface Props { workspace: Workspace; landingPage: LandingPage | null; offers: Offer[]; }

function WaitlistForm({ workspaceId, ctaText }: { workspaceId: string; ctaText: string }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    const res = await fetch('/api/contacts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, name, workspace_id: workspaceId }) });
    const data = await res.json();
    if (!res.ok) { toast.error(data.error ?? 'Something went wrong'); setLoading(false); return; }
    setDone(true);
    setLoading(false);
  }

  if (done) return (
    <div className="flex flex-col items-center gap-3 py-4">
      <div className="h-14 w-14 rounded-full bg-emerald-100 flex items-center justify-center"><CheckCircle2 className="h-7 w-7 text-emerald-600" /></div>
      <p className="text-lg font-semibold text-gray-900">You&apos;re on the list!</p>
      <p className="text-gray-500 text-sm text-center">We&apos;ll let you know when we launch.</p>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 w-full max-w-md mx-auto">
      <Input value={name} onChange={e => setName(e.target.value)} placeholder="Your name (optional)" className="bg-white/80 h-12" />
      <div className="flex gap-2">
        <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" required className="bg-white/80 h-12 flex-1" />
        <Button type="submit" disabled={loading} size="lg" className="gap-2 h-12 px-6">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}{ctaText}</Button>
      </div>
    </form>
  );
}

function FaqAccordionItem({ faq }: { faq: FaqItem }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors">
        <span className="font-medium text-gray-900">{faq.question}</span>
        {open ? <ChevronUp className="h-5 w-5 text-gray-400 flex-shrink-0" /> : <ChevronDown className="h-5 w-5 text-gray-400 flex-shrink-0" />}
      </button>
      {open && <div className="px-5 pb-5 text-gray-600 text-sm leading-relaxed border-t border-gray-100 pt-4">{faq.answer}</div>}
    </div>
  );
}

export function PublicLandingPage({ workspace, landingPage: lp, offers }: Props) {
  const primaryOffer = offers.find(o => o.is_primary) ?? offers[0];

  async function handleBuyNow() {
    if (!primaryOffer) { toast.error('No offer configured'); return; }
    const res = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ offer_id: primaryOffer.id, workspace_id: workspace.id }) });
    const data = await res.json();
    if (!res.ok) { toast.error(data.error ?? 'Checkout failed'); return; }
    if (data.url) window.location.href = data.url;
  }

  const features: Feature[] = (lp?.features as Feature[]) ?? [];
  const testimonials: Testimonial[] = (lp?.testimonials as Testimonial[]) ?? [];
  const faqItems: FaqItem[] = (lp?.faq_items as FaqItem[]) ?? [];

  return (
    <div className="min-h-screen bg-white">
      <nav className="border-b border-gray-100 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center"><Zap className="h-3.5 w-3.5 text-white" /></div>
            <span className="font-semibold text-gray-900">{workspace.name}</span>
          </div>
          {workspace.is_launched && primaryOffer && (
            <Button size="sm" onClick={handleBuyNow} className="gap-2">Get started <ArrowRight className="h-3.5 w-3.5" /></Button>
          )}
        </div>
      </nav>

      <section className="pt-20 pb-24 px-6 bg-gradient-to-b from-blue-50/50 to-white">
        <div className="max-w-3xl mx-auto text-center">
          <Badge variant="secondary" className="mb-6 text-xs font-medium">{workspace.is_launched ? 'Now Available' : 'Coming Soon'}</Badge>
          <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-6">{lp?.hero_headline ?? 'Your Compelling Headline Here'}</h1>
          <p className="text-xl text-gray-600 leading-relaxed mb-10 max-w-2xl mx-auto">{lp?.hero_subheadline ?? 'A brief description of what you are building.'}</p>
          {workspace.is_launched ? (
            <Button size="lg" onClick={handleBuyNow} className="gap-2 h-14 px-8 text-base">{lp?.hero_cta_text ?? 'Get Started'} <ArrowRight className="h-4 w-4" /></Button>
          ) : (
            <WaitlistForm workspaceId={workspace.id} ctaText={lp?.hero_cta_text ?? 'Join Waitlist'} />
          )}
        </div>
        {lp?.hero_image_url && (
          <div className="max-w-4xl mx-auto mt-16"><img src={lp.hero_image_url} alt={workspace.name} className="rounded-2xl shadow-2xl w-full object-cover" /></div>
        )}
      </section>

      {lp?.show_problem && (lp.problem_title || lp.problem_body) && (
        <section className="py-20 px-6 bg-gray-900 text-white">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-6">{lp.problem_title}</h2>
            <p className="text-xl text-gray-300 leading-relaxed">{lp.problem_body}</p>
          </div>
        </section>
      )}

      {lp?.show_features && features.length > 0 && (
        <section className="py-20 px-6">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-14"><h2 className="text-3xl font-bold text-gray-900">{lp?.solution_title ?? 'The Solution'}</h2></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, idx) => (
                <div key={feature.id || idx} className="p-6 rounded-2xl border border-gray-100 hover:border-primary/30 hover:shadow-md transition-all">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4"><CheckCircle2 className="h-5 w-5 text-primary" /></div>
                  <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {lp?.show_testimonials && testimonials.length > 0 && (
        <section className="py-20 px-6 bg-gray-50">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-14"><h2 className="text-3xl font-bold text-gray-900">What people say</h2></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t, idx) => (
                <div key={t.id || idx} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                  <div className="flex gap-0.5 mb-4">{[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />)}</div>
                  <p className="text-gray-700 text-sm leading-relaxed mb-4 italic">&ldquo;{t.quote}&rdquo;</p>
                  <div><p className="font-semibold text-gray-900 text-sm">{t.name}</p><p className="text-gray-500 text-xs">{t.role}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {lp?.show_pricing && offers.length > 0 && (
        <section className="py-20 px-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-14">
              <h2 className="text-3xl font-bold text-gray-900">{lp?.pricing_title ?? 'Simple Pricing'}</h2>
              {lp?.pricing_subtitle && <p className="text-gray-500 mt-2">{lp.pricing_subtitle}</p>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
              {offers.map(offer => (
                <div key={offer.id} className={`relative p-8 rounded-2xl border-2 ${offer.is_primary ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10' : 'border-gray-200'}`}>
                  {offer.is_primary && <div className="absolute -top-3 left-1/2 -translate-x-1/2"><Badge className="text-xs">Most Popular</Badge></div>}
                  <p className="font-bold text-xl text-gray-900 mb-1">{offer.name}</p>
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-4xl font-bold text-gray-900">${(offer.price / 100).toFixed(0)}</span>
                    <span className="text-gray-500 text-sm">{offer.billing_type === 'subscription' ? '/month' : ' one-time'}</span>
                  </div>
                  {offer.description && <p className="text-gray-600 text-sm leading-relaxed mb-6">{offer.description}</p>}
                  {workspace.is_launched ? (
                    <Button className="w-full gap-2" variant={offer.is_primary ? 'default' : 'outline'} onClick={handleBuyNow}>Get Started <ArrowRight className="h-4 w-4" /></Button>
                  ) : (
                    <p className="text-sm text-gray-400 text-center">Available at launch</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {lp?.show_faq && faqItems.length > 0 && (
        <section className="py-20 px-6 bg-gray-50">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-14"><h2 className="text-3xl font-bold text-gray-900">Frequently asked questions</h2></div>
            <div className="space-y-3">{faqItems.map((faq, idx) => <FaqAccordionItem key={faq.id || idx} faq={faq} />)}</div>
          </div>
        </section>
      )}

      {!workspace.is_launched && (
        <section className="py-20 px-6 bg-gradient-to-b from-white to-blue-50/30">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Join the waitlist</h2>
            <p className="text-gray-600 mb-8">Be first to know when we launch.</p>
            <WaitlistForm workspaceId={workspace.id} ctaText={lp?.hero_cta_text ?? 'Join Waitlist'} />
          </div>
        </section>
      )}

      <footer className="border-t border-gray-100 py-8 px-6 text-center text-sm text-gray-400">
        <p>© {new Date().getFullYear()} {workspace.name}. All rights reserved.</p>
      </footer>
    </div>
  );
}
