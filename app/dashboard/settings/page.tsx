import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { SettingsView } from '@/components/settings/settings-view';

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: workspace } = await supabase.from('workspaces').select('*').eq('user_id', user.id).maybeSingle();
  if (!workspace) redirect('/onboarding');
  return <div className="h-full overflow-y-auto"><SettingsView workspace={workspace} userEmail={user.email ?? ''} /></div>;
}
