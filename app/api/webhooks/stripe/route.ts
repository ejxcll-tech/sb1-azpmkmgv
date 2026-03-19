import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function POST(request: NextRequest) {
  const supabase = createAdminClient();
  const body = await request.text();
  const sig = request.headers.get('stripe-signature');
  const workspaceId = request.nextUrl.searchParams.get('workspace_id');

  let stripeWebhookSecret: string | undefined;
  if (workspaceId) {
    const { data: config } = await supabase.from('stripe_configs').select('stripe_webhook_secret').eq('workspace_id', workspaceId).maybeSingle();
    stripeWebhookSecret = config?.stripe_webhook_secret;
  }

  try {
    const Stripe = (await import('stripe')).default;
    let event: any;
    if (sig && stripeWebhookSecret) {
      const stripeClient = new Stripe('placeholder');
      event = stripeClient.webhooks.constructEvent(body, sig, stripeWebhookSecret);
    } else {
      event = JSON.parse(body);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const wsId = session.metadata?.workspace_id;
      const offerId = session.metadata?.offer_id;
      const customerEmail = session.customer_email ?? session.customer_details?.email;

      if (wsId) {
        await supabase.from('payments').insert({ workspace_id: wsId, offer_id: offerId ?? null, amount: session.amount_total ?? 0, currency: session.currency ?? 'usd', stripe_session_id: session.id, stripe_payment_intent_id: session.payment_intent ?? '', status: 'completed' });
        if (customerEmail) {
          const { data: existing } = await supabase.from('contacts').select('id').eq('workspace_id', wsId).eq('email', customerEmail.toLowerCase()).maybeSingle();
          if (existing) {
            await supabase.from('contacts').update({ status: 'customer', updated_at: new Date().toISOString() }).eq('id', existing.id);
          } else {
            await supabase.from('contacts').insert({ workspace_id: wsId, email: customerEmail.toLowerCase(), status: 'customer', source: 'checkout' });
          }
        }
      }
    }
    return NextResponse.json({ received: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
