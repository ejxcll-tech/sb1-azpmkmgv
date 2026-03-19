'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Copy, Trash2, X, Check, Loader as Loader2, ToggleLeft, ToggleRight } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { createClient } from '@/lib/supabase/client';

interface LicenseKey {
  id: string;
  key: string;
  issued_to_email: string;
  issued_to_name: string;
  note: string;
  plan_id: string;
  is_active: boolean;
  redeemed_by: string | null;
  redeemed_at: string | null;
  expires_at: string | null;
  created_at: string;
}

interface Props {
  initialKeys: LicenseKey[];
  adminUserId: string;
}

function generateKey(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const segment = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `${segment()}-${segment()}-${segment()}-${segment()}`;
}

export function LicenseManager({ initialKeys, adminUserId }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [keys, setKeys] = useState<LicenseKey[]>(initialKeys);
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'redeemed' | 'disabled'>('all');
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState<string | null>(null);

  const [form, setForm] = useState({
    key: generateKey(),
    issued_to_email: '',
    issued_to_name: '',
    note: '',
    plan_id: 'growth',
    expires_at: '',
    quantity: 1,
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error('Not authenticated'); setSaving(false); return; }

    const keysToInsert = Array.from({ length: form.quantity }, (_, i) => ({
      key: i === 0 ? form.key : generateKey(),
      issued_to_email: form.issued_to_email,
      issued_to_name: form.issued_to_name,
      note: form.note,
      plan_id: form.plan_id,
      issued_by: user.id,
      expires_at: form.expires_at ? new Date(form.expires_at).toISOString() : null,
    }));

    const { data, error } = await supabase
      .from('license_keys')
      .insert(keysToInsert)
      .select();

    if (error) { toast.error(error.message); setSaving(false); return; }
    toast.success(form.quantity === 1 ? 'License key created' : `${form.quantity} license keys created`);
    setKeys(prev => [...(data as LicenseKey[]), ...prev]);
    setShowCreate(false);
    setForm({ key: generateKey(), issued_to_email: '', issued_to_name: '', note: '', plan_id: 'growth', expires_at: '', quantity: 1 });
    setSaving(false);
    router.refresh();
  }

  async function toggleActive(id: string, current: boolean) {
    const { error } = await supabase.from('license_keys').update({ is_active: !current }).eq('id', id);
    if (error) { toast.error(error.message); return; }
    setKeys(prev => prev.map(k => k.id === id ? { ...k, is_active: !current } : k));
    toast.success(current ? 'Key disabled' : 'Key enabled');
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from('license_keys').delete().eq('id', id);
    if (error) { toast.error(error.message); return; }
    setKeys(prev => prev.filter(k => k.id !== id));
    toast.success('License key deleted');
  }

  function copyKey(key: string) {
    navigator.clipboard.writeText(key);
    setCopied(key);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(null), 2000);
  }

  const filtered = keys.filter(k => {
    const matchesFilter =
      filter === 'all' ? true :
      filter === 'redeemed' ? !!k.redeemed_at :
      filter === 'active' ? (!k.redeemed_at && k.is_active) :
      filter === 'disabled' ? !k.is_active : true;

    const q = search.toLowerCase();
    const matchesSearch = !q || k.key.toLowerCase().includes(q) || k.issued_to_email.toLowerCase().includes(q) || k.issued_to_name.toLowerCase().includes(q) || k.note.toLowerCase().includes(q);

    return matchesFilter && matchesSearch;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">License Keys</h1>
          <p className="text-gray-400 text-sm mt-0.5">{keys.length} total keys issued</p>
        </div>
        <Button
          onClick={() => { setForm({ key: generateKey(), issued_to_email: '', issued_to_name: '', note: '', plan_id: 'growth', expires_at: '', quantity: 1 }); setShowCreate(true); }}
          className="bg-red-600 hover:bg-red-700 text-white gap-2"
        >
          <Plus className="h-4 w-4" />
          Issue Key
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <Input
          placeholder="Search by key, email, name, or note..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="bg-gray-900 border-gray-700 text-white placeholder:text-gray-500 flex-1"
        />
        <div className="flex gap-1">
          {(['all', 'active', 'redeemed', 'disabled'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize ${filter === f ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-gray-900 border border-gray-800 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-500 text-sm">No license keys match your filter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Key</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Issued To</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plan</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Note</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expires</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((k, i) => (
                  <tr key={k.id} className={i !== filtered.length - 1 ? 'border-b border-gray-800/50' : ''}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-emerald-400 tracking-wider">{k.key}</span>
                        <button
                          onClick={() => copyKey(k.key)}
                          className="text-gray-600 hover:text-gray-300 transition-colors"
                        >
                          {copied === k.key ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div>
                        {k.issued_to_name && <p className="text-white text-xs font-medium">{k.issued_to_name}</p>}
                        {k.issued_to_email && <p className="text-gray-500 text-xs">{k.issued_to_email}</p>}
                        {!k.issued_to_name && !k.issued_to_email && <span className="text-gray-700">—</span>}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-500/10 text-blue-400 capitalize">{k.plan_id}</span>
                    </td>
                    <td className="px-5 py-3 text-gray-400 text-xs max-w-[180px] truncate">{k.note || <span className="text-gray-700">—</span>}</td>
                    <td className="px-5 py-3">
                      {k.redeemed_at ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-700 text-gray-400">Redeemed</span>
                      ) : k.is_active ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-500/10 text-emerald-400">Active</span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-500/10 text-red-400">Disabled</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-gray-500 text-xs">{k.expires_at ? new Date(k.expires_at).toLocaleDateString() : <span className="text-gray-700">Never</span>}</td>
                    <td className="px-5 py-3 text-gray-500 text-xs">{new Date(k.created_at).toLocaleDateString()}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-1">
                        {!k.redeemed_at && (
                          <button
                            onClick={() => toggleActive(k.id, k.is_active)}
                            className="p-1.5 rounded hover:bg-gray-800 text-gray-500 hover:text-white transition-colors"
                            title={k.is_active ? 'Disable key' : 'Enable key'}
                          >
                            {k.is_active ? <ToggleRight className="h-4 w-4 text-emerald-400" /> : <ToggleLeft className="h-4 w-4" />}
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(k.id)}
                          className="p-1.5 rounded hover:bg-red-900/40 text-gray-600 hover:text-red-400 transition-colors"
                          title="Delete key"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">Issue License Key</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label className="text-gray-300">License Key</Label>
              <div className="flex gap-2">
                <Input
                  value={form.key}
                  onChange={e => setForm(p => ({ ...p, key: e.target.value.toUpperCase() }))}
                  className="font-mono bg-gray-800 border-gray-700 text-emerald-400 tracking-wider"
                  required
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="border-gray-700 text-gray-300 hover:bg-gray-800 shrink-0"
                  onClick={() => setForm(p => ({ ...p, key: generateKey() }))}
                >
                  Regenerate
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-gray-300">Recipient Name</Label>
                <Input
                  placeholder="Jane Smith"
                  value={form.issued_to_name}
                  onChange={e => setForm(p => ({ ...p, issued_to_name: e.target.value }))}
                  className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-600"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-gray-300">Recipient Email</Label>
                <Input
                  type="email"
                  placeholder="jane@example.com"
                  value={form.issued_to_email}
                  onChange={e => setForm(p => ({ ...p, issued_to_email: e.target.value }))}
                  className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-gray-300">Plan</Label>
                <Select value={form.plan_id} onValueChange={v => setForm(p => ({ ...p, plan_id: v }))}>
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    <SelectItem value="free" className="text-white">Free</SelectItem>
                    <SelectItem value="growth" className="text-white">Growth</SelectItem>
                    <SelectItem value="scale" className="text-white">Scale</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-gray-300">Quantity</Label>
                <Input
                  type="number"
                  min={1}
                  max={100}
                  value={form.quantity}
                  onChange={e => setForm(p => ({ ...p, quantity: Math.max(1, Math.min(100, parseInt(e.target.value) || 1)) }))}
                  className="bg-gray-800 border-gray-700 text-white"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-gray-300">Expires At <span className="text-gray-600">(optional)</span></Label>
              <Input
                type="date"
                value={form.expires_at}
                onChange={e => setForm(p => ({ ...p, expires_at: e.target.value }))}
                className="bg-gray-800 border-gray-700 text-white"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-gray-300">Note / Purpose</Label>
              <Textarea
                placeholder="e.g. Promo for ProductHunt launch, Partnership deal, Conference giveaway..."
                value={form.note}
                onChange={e => setForm(p => ({ ...p, note: e.target.value }))}
                rows={2}
                className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-600 resize-none"
              />
            </div>

            <div className="flex gap-3 pt-1">
              <Button
                type="button"
                variant="outline"
                className="flex-1 border-gray-700 text-gray-300 hover:bg-gray-800"
                onClick={() => setShowCreate(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving} className="flex-1 bg-red-600 hover:bg-red-700 text-white">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : `Issue ${form.quantity > 1 ? `${form.quantity} Keys` : 'Key'}`}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
