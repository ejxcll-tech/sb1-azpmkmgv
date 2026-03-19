import { createAdminClient } from '@/lib/supabase/admin';
import { trackUsageEvent } from '@/lib/billing/limits';
import { sendEmail } from './service';

export async function processSequences(): Promise<{
  processed: number;
  sent: number;
  failed: number;
  errors: string[];
}> {
  const supabase = createAdminClient();

  const result = { processed: 0, sent: 0, failed: 0, errors: [] as string[] };

  const { data: sequences, error: seqError } = await supabase
    .from('email_sequences')
    .select('id, workspace_id')
    .eq('is_active', true);

  if (seqError || !sequences?.length) return result;

  for (const sequence of sequences) {
    const { data: emails } = await supabase
      .from('sequence_emails')
      .select('*')
      .eq('sequence_id', sequence.id)
      .eq('is_active', true)
      .order('position', { ascending: true });

    if (!emails?.length) continue;

    const { data: workspace } = await supabase
      .from('workspaces')
      .select('name')
      .eq('id', sequence.workspace_id)
      .maybeSingle();

    const { data: contacts } = await supabase
      .from('contacts')
      .select('id, email, name, created_at')
      .eq('workspace_id', sequence.workspace_id)
      .in('status', ['waitlist', 'subscriber', 'customer']);

    if (!contacts?.length) continue;

    const { data: sentLogs } = await supabase
      .from('email_logs')
      .select('contact_id, sequence_email_id')
      .eq('workspace_id', sequence.workspace_id);

    const sentSet = new Set(
      (sentLogs ?? []).map((l) => `${l.contact_id}::${l.sequence_email_id}`)
    );

    for (const contact of contacts) {
      const signupDate = new Date(contact.created_at);

      for (const email of emails) {
        const key = `${contact.id}::${email.id}`;
        if (sentSet.has(key)) continue;

        const sendAfter = new Date(signupDate);
        sendAfter.setDate(sendAfter.getDate() + email.delay_days);

        if (new Date() < sendAfter) continue;

        result.processed++;

        const { success, error } = await sendEmail({
          to: contact.email,
          subject: email.subject,
          body: email.body,
          fromName: workspace?.name ?? 'Launch Pad',
          contactName: contact.name ?? '',
        });

        await supabase.from('email_logs').insert({
          contact_id: contact.id,
          sequence_email_id: email.id,
          workspace_id: sequence.workspace_id,
          status: success ? 'sent' : 'failed',
          sent_at: new Date().toISOString(),
        });

        if (success) {
          result.sent++;
          await trackUsageEvent(sequence.workspace_id, 'email_sent');
        } else {
          result.failed++;
          result.errors.push(`${contact.email} / email ${email.id}: ${error}`);
        }

        await new Promise((r) => setTimeout(r, 100));
      }
    }
  }

  return result;
}
