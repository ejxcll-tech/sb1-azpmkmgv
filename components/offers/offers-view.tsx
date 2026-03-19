'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Offer, StripeConfig } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CreditCard, Plus, Trash2, Loader as Loader2, Save, Star, DollarSign, Key, Eye, EyeOff, CircleCheck as CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface NewOfferForm { name: string; description: string; price: number; currency: string; billing_type: 'one_time' | 'subscription'; stripe_price_id: string; }
interface Props { workspaceId: string; offers: Offer[]; stripeConfig: StripeConfig | null; totalRevenue: number; }

const emptyOffer: NewOfferForm = { name: '', description: '', price: 0, currency: 'usd', billing_type: 'one_time', stripe_price_id: '' };

export function OffersView({ workspaceId, offers, stripeConfig, totalRevenue }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [showNewOffer, setShowNewOffer] = useState(false);
  const [newOffer, setNewOffer] = useState<NewOfferForm>({ ...emptyOffer });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [stripeKeys, setStripeKeys] = useState({ publishable: stripeConfig?.stripe_publishable_key ?? '', secret: stripeConfig?.stripe_secret_key ?? '', webhook: stripeConfig?.stripe_webhook_secret ?? '' });
  const [showSecret, setShowSecret] = useState(false);
  const [savingStripe, setSavingStripe] = useState(false);

  async function handleCreateOffer() {
    if (!newOffer.name) { toast.error('Offer name is required'); return; }
    if (newOffer.price <= 0) { toast.error('Price must be greater than 0'); return; }
    if (offers.filter(o => o.is_active).length >= 2) { toast.error('Maximum 2 active offers'); return; }
    setSaving(true);
    const isPrimary = offers.filter(o => o.is_primary).length === 0;
    const { error } = await supabase.from('offers').insert({ workspace_id: workspaceId, name: newOffer.name, description: newOffer.description, price: Math.round(newOffer.price * 100), currency: newOffer.currency, billing_type: newOffer.billing_type, stripe_price_id: newOffer.stripe_price_id, is_active: true, is_primary: isPrimary });
    if (error) { toast.error(error.message); setSaving(false); return; }
    toast.success('Offer created');
    setShowNewOffer(false);
    setNewOffer({ ...emptyOffer });
    router.refresh();
    setSaving(false);
  }

  async function handleDeleteOffer(id: string) {
    setDeleting(id);
    const { error } = await supabase.from('offers').delete().eq('id', id);
    if (error) { toast.error(error.message); setDeleting(null); return; }
    toast.success('Offer deleted');
    router.refresh();
    setDeleting(null);
  }

  async function handleToggleActive(offer: Offer) {
    const { error } = await supabase.from('offers').update({ is_active: !offer.is_active }).eq('id', offer.id);
    if (error) { toast.error(error.message); return; }
    toast.success('Updated');
    router.refresh();
  }

  async function handleSetPrimary(id: string) {
    await supabase.from('offers').update({ is_primary: false }).eq('workspace_id', workspaceId);
    await supabase.from('offers').update({ is_primary: true }).eq('id', id);
    toast.success('Primary offer updated');
    router.refresh();
  }

  async function handleSaveStripe() {
    setSavingStripe(true);
    const payload = { stripe_publishable_key: stripeKeys.publishable, stripe_secret_key: stripeKeys.secret, stripe_webhook_secret: stripeKeys.webhook, is_connected: !!(stripeKeys.publishable && stripeKeys.secret), updated_at: new Date().toISOString() };
    if (stripeConfig?.id) {
      const { error } = await supabase.from('stripe_configs').update(payload).eq('id', stripeConfig.id);
      if (error) { toast.error(error.message); setSavingStripe(false); return; }
    } else {
      const { error } = await supabase.from('stripe_configs').insert({ ...payload, workspace_id: workspaceId });
      if (error) { toast.error(error.message); setSavingStripe(false); return; }
    }
    toast.success('Stripe configuration saved');
    router.refresh();
    setSavingStripe(false);
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8"><h1 className="text-2xl font-bold">Offers & Billing</h1><p className="text-muted-foreground text-sm mt-1">Manage your offers and Stripe integration</p></div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <Card><CardContent className="p-5 flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center"><DollarSign className="h-5 w-5 text-emerald-600" /></div><div><p className="text-2xl font-bold tabular-nums">${totalRevenue.toFixed(2)}</p><p className="text-xs text-muted-foreground">Total Revenue</p></div></CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-3"><div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center"><CreditCard className="h-5 w-5 text-blue-600" /></div><div><p className="text-2xl font-bold tabular-nums">{offers.filter(o => o.is_active).length}/2</p><p className="text-xs text-muted-foreground">Active Offers</p></div></CardContent></Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div><CardTitle className="text-base">Your Offers</CardTitle><CardDescription>Up to 2 active offers. The primary one is used for the landing page CTA.</CardDescription></div>
              {offers.length < 2 && <Button size="sm" onClick={() => setShowNewOffer(true)} className="gap-2"><Plus className="h-4 w-4" /> New Offer</Button>}
            </div>
          </CardHeader>
          <CardContent>
            {offers.length === 0 ? (
              <div className="text-center py-10 border border-dashed rounded-lg">
                <CreditCard className="h-8 w-8 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground font-medium">No offers yet</p>
                <p className="text-sm text-muted-foreground mt-1 mb-4">Create an offer to accept payments</p>
                <Button size="sm" onClick={() => setShowNewOffer(true)} className="gap-2"><Plus className="h-4 w-4" /> Create First Offer</Button>
              </div>
            ) : (
              <div className="space-y-3">
                {offers.map(offer => (
                  <div key={offer.id} className="flex items-start gap-4 p-4 rounded-lg border hover:bg-muted/20 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold">{offer.name}</p>
                        {offer.is_primary && <Badge variant="default" className="text-xs gap-1"><Star className="h-2.5 w-2.5" /> Primary</Badge>}
                        <Badge variant={offer.is_active ? 'outline' : 'secondary'} className="text-xs">{offer.is_active ? 'Active' : 'Inactive'}</Badge>
                        <Badge variant="outline" className="text-xs">{offer.billing_type === 'one_time' ? 'One-time' : 'Subscription'}</Badge>
                      </div>
                      {offer.description && <p className="text-sm text-muted-foreground mt-1">{offer.description}</p>}
                      <p className="text-lg font-bold mt-1">${(offer.price / 100).toFixed(2)}{offer.billing_type === 'subscription' && <span className="text-sm font-normal text-muted-foreground">/mo</span>}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Switch checked={offer.is_active} onCheckedChange={() => handleToggleActive(offer)} className="scale-90" />
                      {!offer.is_primary && <Button variant="ghost" size="sm" className="h-8 text-xs gap-1" onClick={() => handleSetPrimary(offer.id)}><Star className="h-3.5 w-3.5" /> Primary</Button>}
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive" onClick={() => handleDeleteOffer(offer.id)} disabled={deleting === offer.id}>
                        {deleting === offer.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-blue-50 flex items-center justify-center"><Key className="h-4 w-4 text-blue-600" /></div>
              <div>
                <CardTitle className="text-base">Stripe Integration</CardTitle>
                <CardDescription>{stripeConfig?.is_connected ? <span className="flex items-center gap-1.5 text-emerald-600"><CheckCircle2 className="h-3.5 w-3.5" /> Connected</span> : 'Enter your Stripe API keys to accept payments'}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>Publishable Key</Label><Input value={stripeKeys.publishable} onChange={e => setStripeKeys({ ...stripeKeys, publishable: e.target.value })} placeholder="pk_live_..." className="font-mono text-sm" /></div>
            <div className="space-y-2">
              <Label>Secret Key</Label>
              <div className="relative">
                <Input type={showSecret ? 'text' : 'password'} value={stripeKeys.secret} onChange={e => setStripeKeys({ ...stripeKeys, secret: e.target.value })} placeholder="sk_live_..." className="font-mono text-sm pr-10" />
                <button type="button" onClick={() => setShowSecret(!showSecret)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">{showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
              </div>
            </div>
            <div className="space-y-2"><Label>Webhook Secret</Label><Input value={stripeKeys.webhook} onChange={e => setStripeKeys({ ...stripeKeys, webhook: e.target.value })} placeholder="whsec_..." className="font-mono text-sm" type="password" /></div>
            <div className="p-3 rounded-lg bg-blue-50/50 border border-blue-100 text-sm text-blue-800">
              <p className="font-medium mb-1">Webhook endpoint</p>
              <code className="text-xs bg-blue-100 px-2 py-1 rounded">/api/webhooks/stripe</code>
              <p className="mt-1 text-xs text-blue-600">Add this URL in Stripe Dashboard › Webhooks. Listen for: checkout.session.completed</p>
            </div>
            <Button onClick={handleSaveStripe} disabled={savingStripe} className="gap-2">{savingStripe ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save Stripe Config</Button>
          </CardContent>
        </Card>
      </div>

      <Dialog open={showNewOffer} onOpenChange={setShowNewOffer}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create new offer</DialogTitle><DialogDescription>Add an offer shown on your landing page</DialogDescription></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Offer Name</Label><Input value={newOffer.name} onChange={e => setNewOffer({ ...newOffer, name: e.target.value })} placeholder="e.g. Founding Member, Pro Plan..." /></div>
            <div className="space-y-2"><Label>Description</Label><Textarea value={newOffer.description} onChange={e => setNewOffer({ ...newOffer, description: e.target.value })} placeholder="What does the buyer get?" rows={3} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Price (USD)</Label><Input type="number" min={0} step={0.01} value={newOffer.price || ''} onChange={e => setNewOffer({ ...newOffer, price: parseFloat(e.target.value) || 0 })} placeholder="49.00" /></div>
              <div className="space-y-2"><Label>Billing type</Label><Select value={newOffer.billing_type} onValueChange={v => setNewOffer({ ...newOffer, billing_type: v as 'one_time' | 'subscription' })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="one_time">One-time</SelectItem><SelectItem value="subscription">Subscription</SelectItem></SelectContent></Select></div>
            </div>
            <div className="space-y-2"><Label>Stripe Price ID <span className="text-muted-foreground">(optional)</span></Label><Input value={newOffer.stripe_price_id} onChange={e => setNewOffer({ ...newOffer, stripe_price_id: e.target.value })} placeholder="price_..." className="font-mono text-sm" /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewOffer(false)}>Cancel</Button>
            <Button onClick={handleCreateOffer} disabled={saving} className="gap-2">{saving && <Loader2 className="h-4 w-4 animate-spin" />}Create Offer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
