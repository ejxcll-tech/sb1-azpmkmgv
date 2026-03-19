import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { LandingPageEditor } from '@/components/landing-page/editor';

export default async function LandingPageDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: workspace } = await supabase.from('workspaces').select('*').eq('user_id', user.id).maybeSingle();
  if (!workspace) redirect('/onboarding');
  const { data: landingPage } = await supabase.from('landing_pages').select('*').eq('workspace_id', workspace.id).maybeSingle();
  const { data: offers } = await supabase.from('offers').select('*').eq('workspace_id', workspace.id).eq('is_active', true);
  return <LandingPageEditor workspace={workspace} landingPage={landingPage} offers={offers ?? []} />;
}
