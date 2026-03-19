'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { WorkspaceAsset, AssetType, WorkspacePhase } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Trash2, ExternalLink, Pin, Search, GitBranch, Sheet, FileText, Megaphone, Palette, ChartBar as BarChart2, Calendar, Package, Loader as Loader2, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

const ASSET_TYPES: { value: AssetType; label: string; icon: React.ElementType; color: string }[] = [
  { value: 'repository', label: 'Repository', icon: GitBranch, color: 'text-slate-600 bg-slate-100' },
  { value: 'spreadsheet', label: 'Spreadsheet', icon: Sheet, color: 'text-emerald-600 bg-emerald-100' },
  { value: 'document', label: 'Document', icon: FileText, color: 'text-blue-600 bg-blue-100' },
  { value: 'marketing', label: 'Marketing', icon: Megaphone, color: 'text-orange-600 bg-orange-100' },
  { value: 'design', label: 'Design', icon: Palette, color: 'text-pink-600 bg-pink-100' },
  { value: 'analytics', label: 'Analytics', icon: BarChart2, color: 'text-violet-600 bg-violet-100' },
  { value: 'scheduling', label: 'Scheduling', icon: Calendar, color: 'text-cyan-600 bg-cyan-100' },
  { value: 'other', label: 'Other', icon: Package, color: 'text-gray-600 bg-gray-100' },
];

const PHASES: { value: WorkspacePhase; label: string; color: string }[] = [
  { value: 'ideation', label: 'Ideation', color: 'bg-gray-100 text-gray-700' },
  { value: 'building', label: 'Building', color: 'bg-blue-100 text-blue-700' },
  { value: 'pre_launch', label: 'Pre-launch', color: 'bg-amber-100 text-amber-700' },
  { value: 'live', label: 'Live', color: 'bg-emerald-100 text-emerald-700' },
  { value: 'scaling', label: 'Scaling', color: 'bg-sky-100 text-sky-700' },
  { value: 'archived', label: 'Archived', color: 'bg-red-100 text-red-600' },
];

interface AssetForm {
  name: string;
  url: string;
  asset_type: AssetType;
  note: string;
  is_pinned: boolean;
}

const emptyForm: AssetForm = {
  name: '',
  url: '',
  asset_type: 'other',
  note: '',
  is_pinned: false,
};

interface Props {
  workspaceId: string;
  assets: WorkspaceAsset[];
  currentPhase: WorkspacePhase;
}

export function AssetsView({ workspaceId, assets: initialAssets, currentPhase }: Props) {
  const router = useRouter();
  const supabase = createClient();

  const [assets, setAssets] = useState<WorkspaceAsset[]>(initialAssets);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<AssetType | 'all'>('all');
  const [showDialog, setShowDialog] = useState(false);
  const [editingAsset, setEditingAsset] = useState<WorkspaceAsset | null>(null);
  const [form, setForm] = useState<AssetForm>({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingPinId, setTogglingPinId] = useState<string | null>(null);
  const [savingPhase, setSavingPhase] = useState(false);
  const [phase, setPhase] = useState<WorkspacePhase>(currentPhase);

  const filtered = assets.filter(a => {
    const matchesType = typeFilter === 'all' || a.asset_type === typeFilter;
    const q = search.toLowerCase();
    const matchesSearch = !q || a.name.toLowerCase().includes(q) || a.url.toLowerCase().includes(q) || a.note.toLowerCase().includes(q);
    return matchesType && matchesSearch;
  });

  function openNew() {
    setEditingAsset(null);
    setForm({ ...emptyForm });
    setShowDialog(true);
  }

  function openEdit(asset: WorkspaceAsset) {
    setEditingAsset(asset);
    setForm({ name: asset.name, url: asset.url, asset_type: asset.asset_type, note: asset.note, is_pinned: asset.is_pinned });
    setShowDialog(true);
  }

  function closeDialog() {
    setShowDialog(false);
    setEditingAsset(null);
    setForm({ ...emptyForm });
  }

  async function handleSave() {
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    if (!form.url.trim()) { toast.error('URL is required'); return; }
    const url = form.url.startsWith('http') ? form.url : `https://${form.url}`;
    setSaving(true);
    if (editingAsset) {
      const { error } = await supabase
        .from('workspace_assets')
        .update({ name: form.name.trim(), url, asset_type: form.asset_type, note: form.note.trim(), is_pinned: form.is_pinned })
        .eq('id', editingAsset.id);
      if (error) { toast.error(error.message); setSaving(false); return; }
      setAssets(prev => prev.map(a => a.id === editingAsset.id ? { ...a, name: form.name.trim(), url, asset_type: form.asset_type, note: form.note.trim(), is_pinned: form.is_pinned } : a));
      toast.success('Asset updated');
    } else {
      const { data, error } = await supabase
        .from('workspace_assets')
        .insert({ workspace_id: workspaceId, name: form.name.trim(), url, asset_type: form.asset_type, note: form.note.trim(), is_pinned: form.is_pinned })
        .select()
        .single();
      if (error) { toast.error(error.message); setSaving(false); return; }
      setAssets(prev => [data, ...prev]);
      toast.success('Asset added');
    }
    setSaving(false);
    closeDialog();
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    const { error } = await supabase.from('workspace_assets').delete().eq('id', id);
    if (error) { toast.error(error.message); setDeletingId(null); return; }
    setAssets(prev => prev.filter(a => a.id !== id));
    toast.success('Asset removed');
    setDeletingId(null);
  }

  async function togglePin(asset: WorkspaceAsset) {
    setTogglingPinId(asset.id);
    const newVal = !asset.is_pinned;
    const { error } = await supabase.from('workspace_assets').update({ is_pinned: newVal }).eq('id', asset.id);
    if (error) { toast.error(error.message); setTogglingPinId(null); return; }
    setAssets(prev => prev.map(a => a.id === asset.id ? { ...a, is_pinned: newVal } : a));
    toast.success(newVal ? 'Pinned to dashboard' : 'Unpinned from dashboard');
    setTogglingPinId(null);
    router.refresh();
  }

  async function handlePhaseChange(newPhase: WorkspacePhase) {
    setSavingPhase(true);
    const { error } = await supabase.from('workspaces').update({ phase: newPhase }).eq('id', workspaceId);
    if (error) { toast.error(error.message); setSavingPhase(false); return; }
    setPhase(newPhase);
    toast.success('Project phase updated');
    setSavingPhase(false);
    router.refresh();
  }

  function getTypeInfo(type: AssetType) {
    return ASSET_TYPES.find(t => t.value === type) ?? ASSET_TYPES[ASSET_TYPES.length - 1];
  }

  function getPhaseInfo(p: WorkspacePhase) {
    return PHASES.find(ph => ph.value === p) ?? PHASES[0];
  }

  const typeCounts = ASSET_TYPES.map(t => ({ ...t, count: assets.filter(a => a.asset_type === t.value).length }));

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-8 max-w-5xl mx-auto">
        <div className="flex items-start justify-between mb-8 gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Asset Hub</h1>
            <p className="text-muted-foreground text-sm mt-1">All your project links in one place — repos, docs, tools, and more.</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Phase:</span>
              <div className="relative">
                {savingPhase && <Loader2 className="h-3 w-3 animate-spin absolute -right-5 top-1/2 -translate-y-1/2 text-muted-foreground" />}
                <Select value={phase} onValueChange={(v) => handlePhaseChange(v as WorkspacePhase)}>
                  <SelectTrigger className="h-8 text-sm w-36 border-border">
                    <SelectValue>
                      <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', getPhaseInfo(phase).color)}>
                        {getPhaseInfo(phase).label}
                      </span>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {PHASES.map(p => (
                      <SelectItem key={p.value} value={p.value}>
                        <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', p.color)}>{p.label}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={openNew} size="sm" className="gap-2">
              <Plus className="h-4 w-4" /> Add Asset
            </Button>
          </div>
        </div>

        <div className="flex gap-3 mb-6 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search assets..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            <button
              onClick={() => setTypeFilter('all')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                typeFilter === 'all' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80'
              )}
            >
              All ({assets.length})
            </button>
            {typeCounts.filter(t => t.count > 0).map(t => {
              const Icon = t.icon;
              return (
                <button
                  key={t.value}
                  onClick={() => setTypeFilter(t.value)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5',
                    typeFilter === t.value ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80'
                  )}
                >
                  <Icon className="h-3 w-3" />
                  {t.label} ({t.count})
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-border rounded-xl">
            <Package className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            {assets.length === 0 ? (
              <>
                <p className="text-sm font-medium text-muted-foreground">No assets yet</p>
                <p className="text-xs text-muted-foreground/70 mt-1 mb-4">Add links to your repo, docs, design files, and more.</p>
                <Button onClick={openNew} size="sm" variant="outline" className="gap-2">
                  <Plus className="h-4 w-4" /> Add your first asset
                </Button>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-muted-foreground">No assets match your filters</p>
                <p className="text-xs text-muted-foreground/70 mt-1">Try adjusting your search or type filter.</p>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.map(asset => {
              const typeInfo = getTypeInfo(asset.asset_type);
              const Icon = typeInfo.icon;
              return (
                <Card key={asset.id} className="group border border-border shadow-sm hover:shadow-md transition-all duration-200 relative overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={cn('h-9 w-9 rounded-lg flex items-center justify-center flex-shrink-0', typeInfo.color)}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-semibold text-foreground truncate flex-1">{asset.name}</p>
                          {asset.is_pinned && (
                            <Pin className="h-3 w-3 text-primary flex-shrink-0 fill-primary" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">{asset.url.replace(/^https?:\/\//, '')}</p>
                        {asset.note && (
                          <p className="text-xs text-muted-foreground/80 mt-1.5 line-clamp-2 leading-relaxed">{asset.note}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-border/50">
                      <a
                        href={asset.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors"
                      >
                        <ExternalLink className="h-3 w-3" /> Open
                      </a>
                      <button
                        onClick={() => togglePin(asset)}
                        disabled={togglingPinId === asset.id}
                        title={asset.is_pinned ? 'Unpin from dashboard' : 'Pin to dashboard'}
                        className={cn(
                          'p-1.5 rounded-md transition-colors',
                          asset.is_pinned
                            ? 'bg-primary/10 text-primary hover:bg-primary/20'
                            : 'bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80'
                        )}
                      >
                        {togglingPinId === asset.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Pin className={cn('h-3.5 w-3.5', asset.is_pinned && 'fill-current')} />
                        )}
                      </button>
                      <button
                        onClick={() => openEdit(asset)}
                        title="Edit asset"
                        className="p-1.5 rounded-md bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(asset.id)}
                        disabled={deletingId === asset.id}
                        title="Delete asset"
                        className="p-1.5 rounded-md bg-muted text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                      >
                        {deletingId === asset.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={showDialog} onOpenChange={open => { if (!open) closeDialog(); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingAsset ? 'Edit Asset' : 'Add Asset'}</DialogTitle>
            <DialogDescription>
              {editingAsset ? 'Update this asset link.' : 'Add a link to any external tool, doc, or resource.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="asset-name">Name</Label>
              <Input
                id="asset-name"
                placeholder="e.g. Main GitHub Repo"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="asset-url">URL</Label>
              <Input
                id="asset-url"
                placeholder="https://..."
                value={form.url}
                onChange={e => setForm(f => ({ ...f, url: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select value={form.asset_type} onValueChange={v => setForm(f => ({ ...f, asset_type: v as AssetType }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ASSET_TYPES.map(t => {
                    const Icon = t.icon;
                    return (
                      <SelectItem key={t.value} value={t.value}>
                        <div className="flex items-center gap-2">
                          <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                          {t.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="asset-note">Note <span className="text-muted-foreground font-normal">(optional)</span></Label>
              <Textarea
                id="asset-note"
                placeholder="e.g. Q2 ad spend tracking — shared with contractor"
                value={form.note}
                onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                rows={2}
                className="resize-none"
              />
            </div>
            <div className="flex items-center gap-3 pt-1">
              <input
                type="checkbox"
                id="asset-pin"
                checked={form.is_pinned}
                onChange={e => setForm(f => ({ ...f, is_pinned: e.target.checked }))}
                className="h-4 w-4 rounded border-border accent-primary"
              />
              <Label htmlFor="asset-pin" className="cursor-pointer font-normal">
                Pin to dashboard for quick access
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog} disabled={saving}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving} className="gap-2">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingAsset ? 'Save changes' : 'Add asset'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
