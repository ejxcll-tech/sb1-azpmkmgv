import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { OffersView } from '@/components/offers/offers-view';

export default async function OffersPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: workspace } = await supabase.from('workspaces').select('id').eq('user_id', user.id).maybeSingle();
  if (!workspace) redirect('/onboarding');
  const [{ data: offers }, { data: stripeConfig }, { data: payments }] = await Promise.all([
    supabase.from('offers').select('*').eq('workspace_id', workspace.id).order('created_at'),
    supabase.from('stripe_configs').select('*').eq('workspace_id', workspace.id).maybeSingle(),
    supabase.from('payments').select('amount').eq('workspace_id', workspace.id).eq('status', 'completed'),
  ]);
  const totalRevenue = (payments ?? []).reduce((s, p) => s + p.amount / 100, 0);
  return <div className="h-full overflow-y-auto"><OffersView workspaceId={workspace.id} offers={offers ?? []} stripeConfig={stripeConfig} totalRevenue={totalRevenue} /></div>;
}
