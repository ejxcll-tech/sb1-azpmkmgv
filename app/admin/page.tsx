import { createAdminClient } from '@/lib/supabase/admin';
import { Users, Key, ShieldCheck, Activity } from 'lucide-react';

export const dynamic = 'force-dynamic';

async function getAdminStats() {
  const supabase = createAdminClient();
  const [
    { count: totalUsers },
    { count: totalWorkspaces },
    { count: totalLicenses },
    { count: redeemedLicenses },
    { count: activeKeys },
  ] = await Promise.all([
    supabase.from('admin_users').select('id', { count: 'exact', head: true }),
    supabase.from('workspaces').select('id', { count: 'exact', head: true }),
    supabase.from('license_keys').select('id', { count: 'exact', head: true }),
    supabase.from('license_keys').select('id', { count: 'exact', head: true }).not('redeemed_at', 'is', null),
    supabase.from('license_keys').select('id', { count: 'exact', head: true }).eq('is_active', true).is('redeemed_at', null),
  ]);

  const { data: recentKeys } = await supabase
    .from('license_keys')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(5);

  return {
    totalUsers: totalUsers ?? 0,
    totalWorkspaces: totalWorkspaces ?? 0,
    totalLicenses: totalLicenses ?? 0,
    redeemedLicenses: redeemedLicenses ?? 0,
    activeKeys: activeKeys ?? 0,
    recentKeys: recentKeys ?? [],
  };
}

export default async function AdminPage() {
  const stats = await getAdminStats();

  const statCards = [
    { label: 'Total Workspaces', value: stats.totalWorkspaces, icon: Activity, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'License Keys Issued', value: stats.totalLicenses, icon: Key, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Keys Redeemed', value: stats.redeemedLicenses, icon: ShieldCheck, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { label: 'Keys Available', value: stats.activeKeys, icon: Users, color: 'text-sky-400', bg: 'bg-sky-500/10' },
  ];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Admin Overview</h1>
        <p className="text-gray-400 mt-1 text-sm">Solo Founder Launchpad — Platform Control</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="rounded-xl bg-gray-900 border border-gray-800 p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
              <div className={`h-8 w-8 rounded-lg ${bg} flex items-center justify-center`}>
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-gray-900 border border-gray-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-800">
          <h2 className="text-sm font-semibold text-white">Recent License Keys</h2>
        </div>
        {stats.recentKeys.length === 0 ? (
          <div className="px-6 py-10 text-center text-gray-500 text-sm">No license keys issued yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Key</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Issued To</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plan</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentKeys.map((k: Record<string, unknown>, i: number) => (
                <tr key={String(k.id)} className={i !== stats.recentKeys.length - 1 ? 'border-b border-gray-800/50' : ''}>
                  <td className="px-6 py-3 font-mono text-xs text-emerald-400">{String(k.key)}</td>
                  <td className="px-6 py-3 text-gray-300">{String(k.issued_to_email) || <span className="text-gray-600">—</span>}</td>
                  <td className="px-6 py-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-500/10 text-blue-400 capitalize">{String(k.plan_id)}</span>
                  </td>
                  <td className="px-6 py-3">
                    {k.redeemed_at ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-700 text-gray-400">Redeemed</span>
                    ) : k.is_active ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-500/10 text-emerald-400">Active</span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-500/10 text-red-400">Disabled</span>
                    )}
                  </td>
                  <td className="px-6 py-3 text-gray-500 text-xs">
                    {new Date(String(k.created_at)).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
