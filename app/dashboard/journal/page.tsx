import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { JournalView } from '@/components/journal/journal-view';
import { JournalEntry } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function JournalPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: workspace } = await supabase
    .from('workspaces')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!workspace) redirect('/onboarding');

  const { data: entries } = await supabase
    .from('journal_entries')
    .select('*')
    .eq('workspace_id', workspace.id)
    .order('created_at', { ascending: false });

  return (
    <JournalView
      workspaceId={workspace.id}
      initialEntries={(entries ?? []) as JournalEntry[]}
    />
  );
}
