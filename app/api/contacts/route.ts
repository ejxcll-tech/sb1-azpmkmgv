import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { checkContactLimit, trackUsageEvent } from '@/lib/billing/limits';

export async function POST(request: NextRequest) {
  try {
    const { email, name, workspace_id } = await request.json();
    if (!email || !workspace_id) return NextResponse.json({ error: 'Email and workspace_id are required' }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });

    const supabase = createAdminClient();

    const { data: existing } = await supabase
      .from('contacts')
      .select('id')
      .eq('workspace_id', workspace_id)
      .eq('email', email.toLowerCase())
      .maybeSingle();

    if (existing) return NextResponse.json({ message: 'Already on the waitlist!', contact: existing });

    const limit = await checkContactLimit(workspace_id);
    if (!limit.allowed) {
      return NextResponse.json({ error: 'Contact limit reached for this workspace' }, { status: 403 });
    }

    const { data: contact, error } = await supabase
      .from('contacts')
      .insert({ workspace_id, email: email.toLowerCase(), name: name?.trim() ?? '', status: 'waitlist', source: 'landing_page' })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await trackUsageEvent(workspace_id, 'contact_created');

    return NextResponse.json({ message: 'Successfully joined the waitlist!', contact });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
