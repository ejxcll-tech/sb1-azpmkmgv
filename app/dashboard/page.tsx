import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { StatsCard } from '@/components/dashboard/stats-card';
import { RevenueChart } from '@/components/dashboard/revenue-chart';
import { Users, Eye, TrendingUp, DollarSign, Zap, ArrowRight, Pin, GitBranch, Sheet, FileText, Megaphone, Palette, ChartBar as BarChart2, Calendar, Package, BookOpen } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { AssetType, WorkspacePhase, JournalTag } from '@/lib/types';
import { cn } from '@/lib/utils';

const PHASE_STYLES: Record<WorkspacePhase, string> = {
  ideation: 'bg-gray-100 text-gray-700',
  building: 'bg-blue-100 text-blue-700',
  pre_launch: 'bg-amber-100 text-amber-700',
  live: 'bg-emerald-100 text-emerald-700',
  scaling: 'bg-sky-100 text-sky-700',
  archived: 'bg-red-100 text-red-600',
};

const PHASE_LABELS: Record<WorkspacePhase, string> = {
  ideation: 'Ideation',
  building: 'Building',
  pre_launch: 'Pre-launch',
  live: 'Live',
  scaling: 'Scaling',
  archived: 'Archived',
};

const ASSET_ICONS: Record<AssetType, React.ElementType> = {
  repository: GitBranch,
  spreadsheet: Sheet,
  document: FileText,
  marketing: Megaphone,
  design: Palette,
  analytics: BarChart2,
  scheduling: Calendar,
  other: Package,
};

const JOURNAL_TAG_STYLES: Record<JournalTag, string> = {
  idea:          'bg-amber-100 text-amber-700 border-amber-200',
  bug:           'bg-red-100 text-red-700 border-red-200',
  todo:          'bg-blue-100 text-blue-700 border-blue-200',
  decision:      'bg-emerald-100 text-emerald-700 border-emerald-200',
  customer_intel:'bg-violet-100 text-violet-700 border-violet-200',
  general:       'bg-gray-100 text-gray-700 border-gray-200',
};

const JOURNAL_TAG_LABELS: Record<JournalTag, string> = {
  idea: 'Idea', bug: 'Bug', todo: 'To-do', decision: 'Decision', customer_intel: 'Customer Intel', general: 'General',
};

const ASSET_COLORS: Record<AssetType, string> = {
  repository: 'text-slate-600 bg-slate-100',
  spreadsheet: 'text-emerald-600 bg-emerald-100',
  document: 'text-blue-600 bg-blue-100',
  marketing: 'text-orange-600 bg-orange-100',
  design: 'text-pink-600 bg-pink-100',
  analytics: 'text-violet-600 bg-violet-100',
  scheduling: 'text-cyan-600 bg-cyan-100',
  other: 'text-gray-600 bg-gray-100',
};

function generateRevenueData(payments: { created_at: string; amount: number }[]) {
  const now = new Date();
  const days: { date: string; revenue: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const label = i % 5 === 0 || i === 0 ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
    const dateStr = d.toISOString().split('T')[0];
    const revenue = payments.filter(p => p.created_at.startsWith(dateStr)).reduce((s, p) => s + p.amount / 100, 0);
    days.push({ date: label, revenue });
  }
  return days;
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: workspace } = await supabase.from('workspaces').select('*').eq('user_id', user.id).maybeSingle();
  if (!workspace) redirect('/onboarding');

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [
    { count: totalContacts },
    { count: waitlistCount },
    { count: customerCount },
    { count: pageViewsTotal },
    { data: payments },
    { data: recentContacts },
    { data: pinnedAssets },
    { data: recentJournal },
    { count: journalCount },
  ] = await Promise.all([
    supabase.from('contacts').select('*', { count: 'exact', head: true }).eq('workspace_id', workspace.id),
    supabase.from('contacts').select('*', { count: 'exact', head: true }).eq('workspace_id', workspace.id).eq('status', 'waitlist'),
    supabase.from('contacts').select('*', { count: 'exact', head: true }).eq('workspace_id', workspace.id).eq('status', 'customer'),
    supabase.from('page_views').select('*', { count: 'exact', head: true }).eq('workspace_id', workspace.id),
    supabase.from('payments').select('amount, created_at').eq('workspace_id', workspace.id).eq('status', 'completed').gte('created_at', thirtyDaysAgo.toISOString()),
    supabase.from('contacts').select('email, name, status, created_at').eq('workspace_id', workspace.id).order('created_at', { ascending: false }).limit(5),
    supabase.from('workspace_assets').select('id, name, url, asset_type, note').eq('workspace_id', workspace.id).eq('is_pinned', true).order('created_at', { ascending: false }).limit(8),
    supabase.from('journal_entries').select('id, text, tag, created_at').eq('workspace_id', workspace.id).order('created_at', { ascending: false }).limit(3),
    supabase.from('journal_entries').select('*', { count: 'exact', head: true }).eq('workspace_id', workspace.id),
  ]);

  const totalRevenue = (payments ?? []).reduce((s, p) => s + p.amount / 100, 0);
  const revenueData = generateRevenueData(payments ?? []);
  const phase = (workspace.phase as WorkspacePhase) ?? 'ideation';

  return (
    <div className="h-full overflow-y-auto"><div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold text-foreground">{workspace.name}</h1>
            <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full', PHASE_STYLES[phase])}>
              {PHASE_LABELS[phase]}
            </span>
          </div>
          <p className="text-muted-foreground text-sm">
            {workspace.is_launched
              ? <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />Live — accepting customers</span>
              : <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-400" />Collecting waitlist signups</span>}
          </p>
        </div>
        <Link href="/dashboard/landing-page">
          <Button variant="outline" size="sm" className="gap-2">Edit landing page <ArrowRight className="h-3.5 w-3.5" /></Button>
        </Link>
      </div>

      {pinnedAssets && pinnedAssets.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Pin className="h-3.5 w-3.5 text-muted-foreground fill-muted-foreground" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pinned Assets</span>
            <Link href="/dashboard/assets" className="ml-auto text-xs text-muted-foreground hover:text-foreground transition-colors">
              Manage all
            </Link>
          </div>
          <div className="flex gap-2 flex-wrap">
            {pinnedAssets.map(asset => {
              const Icon = ASSET_ICONS[asset.asset_type as AssetType] ?? Package;
              const colorClass = ASSET_COLORS[asset.asset_type as AssetType] ?? ASSET_COLORS.other;
              return (
                <a
                  key={asset.id}
                  href={asset.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={asset.note || asset.name}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-white hover:bg-muted/50 hover:border-primary/30 transition-all text-sm font-medium text-foreground shadow-sm group"
                >
                  <span className={cn('h-5 w-5 rounded-md flex items-center justify-center flex-shrink-0', colorClass)}>
                    <Icon className="h-3 w-3" />
                  </span>
                  {asset.name}
                  <ArrowRight className="h-3 w-3 text-muted-foreground group-hover:text-primary transition-colors ml-0.5" />
                </a>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4 mb-8">
        <StatsCard title="Page Views" value={(pageViewsTotal ?? 0).toLocaleString()} subtitle="All time" icon={Eye} color="blue" />
        <StatsCard title="Total Contacts" value={(totalContacts ?? 0).toLocaleString()} subtitle={`${waitlistCount ?? 0} on waitlist`} icon={Users} color="green" />
        <StatsCard title="Customers" value={(customerCount ?? 0).toLocaleString()} subtitle="Paid users" icon={TrendingUp} color="orange" />
        <StatsCard title="Revenue (30d)" value={`$${totalRevenue.toFixed(2)}`} subtitle="Completed payments" icon={DollarSign} color="green" />
        <StatsCard title="Journal" value={(journalCount ?? 0).toLocaleString()} subtitle="Entries total" icon={BookOpen} color="blue" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2"><RevenueChart data={revenueData} /></div>
        <Card className="border border-border shadow-sm">
          <CardHeader className="pb-3"><CardTitle className="text-base font-semibold">Recent signups</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4">
            {!recentContacts || recentContacts.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No contacts yet</p>
                <Link href="/dashboard/landing-page"><Button variant="link" size="sm" className="text-primary mt-1 gap-1">Launch your page <Zap className="h-3 w-3" /></Button></Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentContacts.map(contact => (
                  <div key={contact.email} className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-semibold text-primary">{(contact.name || contact.email).charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{contact.name || contact.email}</p>
                      {contact.name && <p className="text-xs text-muted-foreground truncate">{contact.email}</p>}
                    </div>
                    <Badge variant={contact.status === 'customer' ? 'default' : 'secondary'} className="text-xs flex-shrink-0">{contact.status}</Badge>
                  </div>
                ))}
                <Link href="/dashboard/contacts"><Button variant="ghost" size="sm" className="w-full mt-2 text-muted-foreground gap-1 text-xs">View all contacts <ArrowRight className="h-3 w-3" /></Button></Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {recentJournal && recentJournal.length > 0 && (
        <div className="mt-6">
          <Card className="border border-border shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Recent Journal</CardTitle>
                <Link href="/dashboard/journal">
                  <Button variant="ghost" size="sm" className="text-muted-foreground gap-1 text-xs h-7">View all <ArrowRight className="h-3 w-3" /></Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-3">
              {recentJournal.map(entry => (
                <div key={entry.id} className="flex items-start gap-3">
                  <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium border flex-shrink-0 mt-0.5', JOURNAL_TAG_STYLES[entry.tag as JournalTag])}>
                    {JOURNAL_TAG_LABELS[entry.tag as JournalTag]}
                  </span>
                  <p className="text-sm text-foreground line-clamp-2 flex-1">{entry.text}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {!workspace.is_launched && (
        <Card className="mt-6 border border-amber-200 bg-amber-50/50 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start gap-4">
              <div className="h-9 w-9 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                <Zap className="h-5 w-5 text-amber-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-amber-900">Ready to go live?</h3>
                <p className="text-sm text-amber-700 mt-0.5">Set up your offer and flip the launch switch when ready to accept payments.</p>
              </div>
              <Link href="/dashboard/offers"><Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white gap-2 flex-shrink-0">Set up offer <ArrowRight className="h-3.5 w-3.5" /></Button></Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div></div>
  );
}
