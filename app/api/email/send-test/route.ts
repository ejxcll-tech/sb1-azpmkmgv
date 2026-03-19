import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { sendEmail } from '@/lib/email/service';

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { email_id, to } = await request.json();
  if (!email_id || !to) {
    return NextResponse.json({ error: 'email_id and to are required' }, { status: 400 });
  }

  const { data: workspace } = await supabase
    .from('workspaces')
    .select('name')
    .eq('user_id', user.id)
    .maybeSingle();

  const { data: email } = await supabase
    .from('sequence_emails')
    .select('subject, body')
    .eq('id', email_id)
    .maybeSingle();

  if (!email) return NextResponse.json({ error: 'Email not found' }, { status: 404 });

  const result = await sendEmail({
    to,
    subject: `[TEST] ${email.subject}`,
    body: email.body,
    fromName: workspace?.name ?? 'Launch Pad',
    contactName: 'Test User',
  });

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
