import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Sidebar } from '@/components/dashboard/sidebar';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: workspace } = await supabase.from('workspaces').select('id, name, slug').eq('user_id', user.id).maybeSingle();
  if (!workspace) redirect('/onboarding');
  return (
    <div className="flex h-screen bg-muted/30 overflow-hidden">
      <Sidebar workspaceName={workspace.name} workspaceSlug={workspace.slug} />
      <main className="flex-1 overflow-hidden">{children}</main>
    </div>
  );
}
