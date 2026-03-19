import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ContactsView } from '@/components/contacts/contacts-view';

export default async function ContactsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: workspace } = await supabase.from('workspaces').select('id').eq('user_id', user.id).maybeSingle();
  if (!workspace) redirect('/onboarding');
  const { data: contacts } = await supabase.from('contacts').select('*').eq('workspace_id', workspace.id).order('created_at', { ascending: false });
  return <div className="h-full overflow-y-auto"><ContactsView contacts={contacts ?? []} workspaceId={workspace.id} /></div>;
}
