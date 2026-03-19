import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { AssetsView } from '@/components/assets/assets-view';
import { WorkspacePhase } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AssetsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: workspace } = await supabase
    .from('workspaces')
    .select('id, phase')
    .eq('user_id', user.id)
    .maybeSingle();
  if (!workspace) redirect('/onboarding');

  const { data: assets } = await supabase
    .from('workspace_assets')
    .select('*')
    .eq('workspace_id', workspace.id)
    .order('created_at', { ascending: false });

  return (
    <AssetsView
      workspaceId={workspace.id}
      assets={assets ?? []}
      currentPhase={(workspace.phase as WorkspacePhase) ?? 'ideation'}
    />
  );
}
