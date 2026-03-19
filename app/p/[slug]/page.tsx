import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { PublicLandingPage } from '@/components/landing-page/public-page';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

interface Props { params: { slug: string }; }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = await createClient();
  const { data: workspace } = await supabase.from('workspaces').select('name, description').eq('slug', params.slug).maybeSingle();
  if (!workspace) return { title: 'Not Found' };
  return { title: workspace.name, description: workspace.description };
}

export default async function PublicPage({ params }: Props) {
  const supabase = await createClient();
  const { data: workspace } = await supabase.from('workspaces').select('*').eq('slug', params.slug).maybeSingle();
  if (!workspace) notFound();

  const [{ data: landingPage }, { data: offers }] = await Promise.all([
    supabase.from('landing_pages').select('*').eq('workspace_id', workspace.id).maybeSingle(),
    supabase.from('offers').select('*').eq('workspace_id', workspace.id).eq('is_active', true),
  ]);

  await supabase.from('page_views').insert({ workspace_id: workspace.id });

  return <PublicLandingPage workspace={workspace} landingPage={landingPage} offers={offers ?? []} />;
}
