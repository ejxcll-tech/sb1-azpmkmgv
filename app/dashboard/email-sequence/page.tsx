import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { EmailSequenceEditor } from '@/components/email-sequence/sequence-editor';

export default async function EmailSequencePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: workspace } = await supabase.from('workspaces').select('id').eq('user_id', user.id).maybeSingle();
  if (!workspace) redirect('/onboarding');

  const [{ data: sequence }, { data: emails }, { count: totalContacts }, { data: emailLogs }] = await Promise.all([
    supabase.from('email_sequences').select('*').eq('workspace_id', workspace.id).maybeSingle(),
    supabase.from('sequence_emails').select('*').eq('workspace_id', workspace.id).order('position', { ascending: true }),
    supabase.from('contacts').select('*', { count: 'exact', head: true }).eq('workspace_id', workspace.id),
    supabase.from('email_logs').select('sequence_email_id, status').eq('workspace_id', workspace.id),
  ]);

  const sentCounts: Record<string, number> = {};
  for (const log of emailLogs ?? []) {
    if (log.status === 'sent') sentCounts[log.sequence_email_id] = (sentCounts[log.sequence_email_id] ?? 0) + 1;
  }

  return <div className="h-full overflow-y-auto"><EmailSequenceEditor workspaceId={workspace.id} sequence={sequence} emails={emails ?? []} totalContacts={totalContacts ?? 0} sentCounts={sentCounts} /></div>;
}
