'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Rocket, Loader as Loader2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').substring(0, 50);
}

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = createClient();
  const [projectName, setProjectName] = useState('');
  const [description, setDescription] = useState('');
  const [slug, setSlug] = useState('');
  const [loading, setLoading] = useState(false);

  function handleNameChange(value: string) {
    setProjectName(value);
    setSlug(slugify(value));
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!projectName.trim() || !slug.trim()) { toast.error('Please enter a project name'); return; }
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push('/login'); return; }

    const { data: workspace, error: wsError } = await supabase
      .from('workspaces')
      .insert({ user_id: user.id, name: projectName, slug, description })
      .select().single();

    if (wsError) {
      toast.error(wsError.code === '23505' ? 'That URL slug is taken. Try a different name.' : wsError.message);
      setLoading(false);
      return;
    }

    await Promise.all([
      supabase.from('landing_pages').insert({ workspace_id: workspace.id }),
      supabase.from('email_sequences').insert({ workspace_id: workspace.id }),
      supabase.from('stripe_configs').insert({ workspace_id: workspace.id }),
    ]);

    toast.success('Workspace created!');
    router.push('/dashboard');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center shadow-lg">
              <Rocket className="h-5 w-5 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-3xl font-bold">Name your project</h1>
          <p className="text-muted-foreground mt-2">This becomes your public landing page URL.</p>
        </div>
        <Card className="shadow-xl border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Project details</CardTitle>
            <CardDescription>Tell us what you&apos;re building</CardDescription>
          </CardHeader>
          <form onSubmit={handleCreate}>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label>Project name</Label>
                <Input placeholder="e.g. AcmeSaaS, The Email Playbook..." value={projectName} onChange={e => handleNameChange(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Public URL</Label>
                <div className="flex items-center rounded-md border border-input overflow-hidden focus-within:ring-2 focus-within:ring-ring">
                  <span className="px-3 py-2 text-sm text-muted-foreground bg-muted border-r border-input whitespace-nowrap">/p/</span>
                  <Input className="border-0 focus-visible:ring-0 rounded-none" placeholder="your-project" value={slug} onChange={e => setSlug(slugify(e.target.value))} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>One-line description <span className="text-muted-foreground">(optional)</span></Label>
                <Textarea placeholder="What does your product do in one sentence?" value={description} onChange={e => setDescription(e.target.value)} rows={2} />
              </div>
              <Button type="submit" className="w-full gap-2" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                Launch my workspace
              </Button>
            </CardContent>
          </form>
        </Card>
      </div>
    </div>
  );
}
