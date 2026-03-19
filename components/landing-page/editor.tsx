'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Workspace, LandingPage, Offer, Feature, Testimonial, FaqItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Loader as Loader2, Save, ExternalLink, Zap, Plus, Trash2, Eye, EyeOff, ToggleLeft, ToggleRight, Monitor, PanelRight } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LandingPagePreview } from './preview-renderer';

interface Props { workspace: Workspace; landingPage: LandingPage | null; offers: Offer[]; }

const defaultLP = {
  hero_headline: 'Your Compelling Headline Here',
  hero_subheadline: 'A brief description of what you are building and why it matters.',
  hero_cta_text: 'Join the Waitlist',
  hero_image_url: '',
  problem_title: 'The Problem',
  problem_body: 'Describe the pain your target customer feels every day.',
  solution_title: 'The Solution',
  features: [] as Feature[],
  testimonials: [] as Testimonial[],
  pricing_title: 'Simple Pricing',
  pricing_subtitle: '',
  faq_items: [] as FaqItem[],
  show_problem: true, show_features: true, show_testimonials: false, show_pricing: true, show_faq: true,
};

export function LandingPageEditor({ workspace, landingPage, offers }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const lp = { ...defaultLP, ...landingPage };

  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [isLaunched, setIsLaunched] = useState(workspace.is_launched);
  const [launchToggling, setLaunchToggling] = useState(false);
  const [hero, setHero] = useState({ headline: lp.hero_headline, subheadline: lp.hero_subheadline, ctaText: lp.hero_cta_text, imageUrl: lp.hero_image_url });
  const [problem, setProblem] = useState({ title: lp.problem_title, body: lp.problem_body });
  const [solution, setSolution] = useState({ title: lp.solution_title });
  const [features, setFeatures] = useState<Feature[]>(lp.features as Feature[]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(lp.testimonials as Testimonial[]);
  const [pricing, setPricing] = useState({ title: lp.pricing_title, subtitle: lp.pricing_subtitle });
  const [faqItems, setFaqItems] = useState<FaqItem[]>(lp.faq_items as FaqItem[]);
  const [visibility, setVisibility] = useState({ problem: lp.show_problem, features: lp.show_features, testimonials: lp.show_testimonials, pricing: lp.show_pricing, faq: lp.show_faq });

  const previewData = {
    workspace: { ...workspace, is_launched: isLaunched },
    hero, problem, solution, features, testimonials, pricing, faqItems, visibility, isLaunched, offers,
  };

  async function handleSave() {
    setSaving(true);
    const payload = {
      hero_headline: hero.headline, hero_subheadline: hero.subheadline, hero_cta_text: hero.ctaText, hero_image_url: hero.imageUrl,
      problem_title: problem.title, problem_body: problem.body,
      solution_title: solution.title, features, testimonials,
      pricing_title: pricing.title, pricing_subtitle: pricing.subtitle, faq_items: faqItems,
      show_problem: visibility.problem, show_features: visibility.features, show_testimonials: visibility.testimonials,
      show_pricing: visibility.pricing, show_faq: visibility.faq,
      updated_at: new Date().toISOString(),
    };
    if (landingPage?.id) {
      const { error } = await supabase.from('landing_pages').update(payload).eq('id', landingPage.id);
      if (error) { toast.error(error.message); setSaving(false); return; }
    } else {
      const { error } = await supabase.from('landing_pages').insert({ ...payload, workspace_id: workspace.id });
      if (error) { toast.error(error.message); setSaving(false); return; }
    }
    toast.success('Landing page saved');
    router.refresh();
    setSaving(false);
  }

  async function toggleLaunch() {
    setLaunchToggling(true);
    const { error } = await supabase.from('workspaces').update({ is_launched: !isLaunched }).eq('id', workspace.id);
    if (error) { toast.error(error.message); setLaunchToggling(false); return; }
    setIsLaunched(!isLaunched);
    toast.success(isLaunched ? 'Switched to waitlist mode' : 'Page is now live!');
    router.refresh();
    setLaunchToggling(false);
  }

  const editorPanel = (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-6 py-4 border-b bg-white sticky top-0 z-10">
        <div>
          <h1 className="text-lg font-bold">Landing Page</h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            Live at{' '}
            <Link href={`/p/${workspace.slug}`} target="_blank" className="text-primary hover:underline inline-flex items-center gap-1">
              /p/{workspace.slug} <ExternalLink className="h-3 w-3" />
            </Link>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted">
            <span className="text-xs text-muted-foreground">Mode:</span>
            <Badge variant={isLaunched ? 'default' : 'secondary'} className="text-xs">{isLaunched ? 'Live' : 'Waitlist'}</Badge>
            <Button variant="ghost" size="sm" className="h-6 px-2" onClick={toggleLaunch} disabled={launchToggling}>
              {launchToggling ? <Loader2 className="h-3 w-3 animate-spin" /> : isLaunched ? <ToggleRight className="h-4 w-4 text-primary" /> : <ToggleLeft className="h-4 w-4 text-muted-foreground" />}
            </Button>
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => setShowPreview(!showPreview)}>
            {showPreview ? <PanelRight className="h-3.5 w-3.5" /> : <Monitor className="h-3.5 w-3.5" />}
            {showPreview ? 'Hide preview' : 'Show preview'}
          </Button>
          <Button onClick={handleSave} disabled={saving} size="sm" className="gap-1.5">
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}Save
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <Tabs defaultValue="hero">
          <TabsList className="mb-6 grid grid-cols-3 lg:grid-cols-6 w-full">
            <TabsTrigger value="hero">Hero</TabsTrigger>
            <TabsTrigger value="problem">Problem</TabsTrigger>
            <TabsTrigger value="features">Features</TabsTrigger>
            <TabsTrigger value="proof">Proof</TabsTrigger>
            <TabsTrigger value="pricing">Pricing</TabsTrigger>
            <TabsTrigger value="faq">FAQ</TabsTrigger>
          </TabsList>

          <TabsContent value="hero">
            <Card>
              <CardHeader><CardTitle className="text-base">Hero Section</CardTitle><CardDescription>The first thing visitors see.</CardDescription></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2"><Label>Headline</Label><Input value={hero.headline} onChange={e => setHero({ ...hero, headline: e.target.value })} placeholder="The headline that hooks your visitor" /></div>
                <div className="space-y-2"><Label>Subheadline</Label><Textarea value={hero.subheadline} onChange={e => setHero({ ...hero, subheadline: e.target.value })} rows={2} /></div>
                <div className="space-y-2"><Label>CTA Button Text</Label><Input value={hero.ctaText} onChange={e => setHero({ ...hero, ctaText: e.target.value })} placeholder="Join the Waitlist" /><p className="text-xs text-muted-foreground">In waitlist mode this opens the signup form. In live mode it links to your offer.</p></div>
                <div className="space-y-2"><Label>Hero Image URL <span className="text-muted-foreground">(optional)</span></Label><Input value={hero.imageUrl} onChange={e => setHero({ ...hero, imageUrl: e.target.value })} placeholder="https://images.pexels.com/..." /></div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="problem">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div><CardTitle className="text-base">Problem Section</CardTitle><CardDescription>Articulate the pain point clearly</CardDescription></div>
                  <div className="flex items-center gap-2">{visibility.problem ? <Eye className="h-4 w-4 text-muted-foreground" /> : <EyeOff className="h-4 w-4 text-muted-foreground" />}<Switch checked={visibility.problem} onCheckedChange={v => setVisibility({ ...visibility, problem: v })} /></div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2"><Label>Section Title</Label><Input value={problem.title} onChange={e => setProblem({ ...problem, title: e.target.value })} /></div>
                <div className="space-y-2"><Label>Problem Description</Label><Textarea value={problem.body} onChange={e => setProblem({ ...problem, body: e.target.value })} rows={4} /></div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="features">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div><CardTitle className="text-base">Solution / Features</CardTitle><CardDescription>Up to 6 feature bullets</CardDescription></div>
                  <div className="flex items-center gap-2">{visibility.features ? <Eye className="h-4 w-4 text-muted-foreground" /> : <EyeOff className="h-4 w-4 text-muted-foreground" />}<Switch checked={visibility.features} onCheckedChange={v => setVisibility({ ...visibility, features: v })} /></div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2"><Label>Section Title</Label><Input value={solution.title} onChange={e => setSolution({ title: e.target.value })} /></div>
                <Separator />
                <div className="space-y-3">
                  {features.map((f, idx) => (
                    <div key={f.id} className="p-3 rounded-lg border bg-muted/30 space-y-2">
                      <div className="flex items-center justify-between"><span className="text-xs font-medium text-muted-foreground">Feature {idx + 1}</span><Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive" onClick={() => setFeatures(features.filter(x => x.id !== f.id))}><Trash2 className="h-3.5 w-3.5" /></Button></div>
                      <Input value={f.title} onChange={e => setFeatures(features.map(x => x.id === f.id ? { ...x, title: e.target.value } : x))} placeholder="Feature title" className="bg-white" />
                      <Textarea value={f.description} onChange={e => setFeatures(features.map(x => x.id === f.id ? { ...x, description: e.target.value } : x))} placeholder="Brief description" rows={2} className="bg-white" />
                    </div>
                  ))}
                  {features.length < 6 && <Button variant="outline" size="sm" onClick={() => setFeatures([...features, { id: crypto.randomUUID(), title: '', description: '' }])} className="gap-2"><Plus className="h-4 w-4" /> Add Feature</Button>}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="proof">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div><CardTitle className="text-base">Social Proof</CardTitle><CardDescription>Up to 3 testimonials</CardDescription></div>
                  <div className="flex items-center gap-2">{visibility.testimonials ? <Eye className="h-4 w-4 text-muted-foreground" /> : <EyeOff className="h-4 w-4 text-muted-foreground" />}<Switch checked={visibility.testimonials} onCheckedChange={v => setVisibility({ ...visibility, testimonials: v })} /></div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {testimonials.map((t, idx) => (
                  <div key={t.id} className="p-3 rounded-lg border bg-muted/30 space-y-2">
                    <div className="flex items-center justify-between"><span className="text-xs font-medium text-muted-foreground">Testimonial {idx + 1}</span><Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive" onClick={() => setTestimonials(testimonials.filter(x => x.id !== t.id))}><Trash2 className="h-3.5 w-3.5" /></Button></div>
                    <div className="grid grid-cols-2 gap-2">
                      <Input value={t.name} onChange={e => setTestimonials(testimonials.map(x => x.id === t.id ? { ...x, name: e.target.value } : x))} placeholder="Name" className="bg-white" />
                      <Input value={t.role} onChange={e => setTestimonials(testimonials.map(x => x.id === t.id ? { ...x, role: e.target.value } : x))} placeholder="Role / Company" className="bg-white" />
                    </div>
                    <Textarea value={t.quote} onChange={e => setTestimonials(testimonials.map(x => x.id === t.id ? { ...x, quote: e.target.value } : x))} placeholder="Their quote..." rows={2} className="bg-white" />
                  </div>
                ))}
                {testimonials.length < 3 && <Button variant="outline" size="sm" onClick={() => setTestimonials([...testimonials, { id: crypto.randomUUID(), name: '', role: '', quote: '' }])} className="gap-2"><Plus className="h-4 w-4" /> Add Testimonial</Button>}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pricing">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div><CardTitle className="text-base">Pricing Section</CardTitle><CardDescription>Offers are pulled from the Offers page</CardDescription></div>
                  <div className="flex items-center gap-2">{visibility.pricing ? <Eye className="h-4 w-4 text-muted-foreground" /> : <EyeOff className="h-4 w-4 text-muted-foreground" />}<Switch checked={visibility.pricing} onCheckedChange={v => setVisibility({ ...visibility, pricing: v })} /></div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2"><Label>Section Title</Label><Input value={pricing.title} onChange={e => setPricing({ ...pricing, title: e.target.value })} /></div>
                <div className="space-y-2"><Label>Subtitle <span className="text-muted-foreground">(optional)</span></Label><Input value={pricing.subtitle} onChange={e => setPricing({ ...pricing, subtitle: e.target.value })} placeholder="No hidden fees. Cancel anytime." /></div>
                {offers.length === 0 ? (
                  <div className="rounded-lg border border-dashed p-6 text-center">
                    <p className="text-sm text-muted-foreground mb-2">No active offers yet</p>
                    <Link href="/dashboard/offers"><Button variant="outline" size="sm" className="gap-2"><Zap className="h-4 w-4" /> Create an Offer</Button></Link>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Active offers shown on page</Label>
                    {offers.map(offer => (
                      <div key={offer.id} className="flex items-center gap-3 p-3 rounded-lg border bg-muted/30">
                        <div className="flex-1"><p className="text-sm font-medium">{offer.name}</p><p className="text-xs text-muted-foreground">${(offer.price / 100).toFixed(2)} · {offer.billing_type}{offer.is_primary && <Badge variant="outline" className="ml-2 text-xs">Primary</Badge>}</p></div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="faq">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div><CardTitle className="text-base">FAQ</CardTitle><CardDescription>Answer common objections</CardDescription></div>
                  <div className="flex items-center gap-2">{visibility.faq ? <Eye className="h-4 w-4 text-muted-foreground" /> : <EyeOff className="h-4 w-4 text-muted-foreground" />}<Switch checked={visibility.faq} onCheckedChange={v => setVisibility({ ...visibility, faq: v })} /></div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {faqItems.map((faq, idx) => (
                  <div key={faq.id} className="p-3 rounded-lg border bg-muted/30 space-y-2">
                    <div className="flex items-center justify-between"><span className="text-xs font-medium text-muted-foreground">Q{idx + 1}</span><Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive" onClick={() => setFaqItems(faqItems.filter(x => x.id !== faq.id))}><Trash2 className="h-3.5 w-3.5" /></Button></div>
                    <Input value={faq.question} onChange={e => setFaqItems(faqItems.map(x => x.id === faq.id ? { ...x, question: e.target.value } : x))} placeholder="Question" className="bg-white" />
                    <Textarea value={faq.answer} onChange={e => setFaqItems(faqItems.map(x => x.id === faq.id ? { ...x, answer: e.target.value } : x))} placeholder="Answer" rows={2} className="bg-white" />
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={() => setFaqItems([...faqItems, { id: crypto.randomUUID(), question: '', answer: '' }])} className="gap-2"><Plus className="h-4 w-4" /> Add FAQ</Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="mt-6 flex justify-end">
          <Button onClick={handleSave} disabled={saving} size="lg" className="gap-2">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save Changes
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`flex h-full ${showPreview ? 'divide-x' : ''}`}>
      <div className={`${showPreview ? 'w-1/2' : 'w-full'} flex flex-col overflow-hidden transition-all duration-300`}>
        {editorPanel}
      </div>

      {showPreview && (
        <div className="w-1/2 flex flex-col overflow-hidden bg-gray-100">
          <div className="flex items-center justify-between px-4 py-2 bg-gray-200 border-b border-gray-300">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="h-3 w-3 rounded-full bg-red-400" />
                <div className="h-3 w-3 rounded-full bg-yellow-400" />
                <div className="h-3 w-3 rounded-full bg-green-400" />
              </div>
              <span className="text-xs text-gray-500 font-mono">/p/{workspace.slug}</span>
            </div>
            <Badge variant="secondary" className="text-xs">Live Preview</Badge>
          </div>
          <div className="flex-1 overflow-y-auto bg-white">
            <LandingPagePreview data={previewData} />
          </div>
        </div>
      )}
    </div>
  );
}
