import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function POST(request: NextRequest) {
  try {
    const { offer_id, workspace_id, customer_email } = await request.json();
    if (!offer_id || !workspace_id) return NextResponse.json({ error: 'offer_id and workspace_id are required' }, { status: 400 });

    const supabase = createAdminClient();

    const { data: offer } = await supabase.from('offers').select('*').eq('id', offer_id).eq('workspace_id', workspace_id).eq('is_active', true).maybeSingle();
    if (!offer) return NextResponse.json({ error: 'Offer not found' }, { status: 404 });

    const { data: stripeConfig } = await supabase.from('stripe_configs').select('stripe_secret_key, is_connected').eq('workspace_id', workspace_id).maybeSingle();
    if (!stripeConfig?.is_connected || !stripeConfig.stripe_secret_key) return NextResponse.json({ error: 'Stripe is not configured for this workspace' }, { status: 400 });

    const origin = request.headers.get('origin') ?? 'http://localhost:3000';
    const Stripe = (await import('stripe')).default;
    const stripeClient = new Stripe(stripeConfig.stripe_secret_key);

    const sessionParams: any = {
      mode: offer.billing_type === 'subscription' ? 'subscription' : 'payment',
      success_url: `${origin}/p/${workspace_id}?success=1`,
      cancel_url: `${origin}?cancelled=1`,
      metadata: { workspace_id, offer_id },
    };
    if (customer_email) sessionParams.customer_email = customer_email;
    if (offer.stripe_price_id) {
      sessionParams.line_items = [{ price: offer.stripe_price_id, quantity: 1 }];
    } else {
      sessionParams.line_items = [{ price_data: { currency: offer.currency ?? 'usd', product_data: { name: offer.name }, ...(offer.billing_type === 'subscription' ? { recurring: { interval: 'month' }, unit_amount: offer.price } : { unit_amount: offer.price }) }, quantity: 1 }];
    }

    const session = await stripeClient.checkout.sessions.create(sessionParams);
    return NextResponse.json({ url: session.url });
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? 'Checkout failed' }, { status: 500 });
  }
}
