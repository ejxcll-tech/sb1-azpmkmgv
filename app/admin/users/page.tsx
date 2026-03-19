import { createAdminClient } from '@/lib/supabase/admin';
import { UsersManager } from '@/components/admin/users-manager';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const supabase = createAdminClient();

  const [
    { data: workspaces },
    { data: subscriptions },
    { data: adminUsers },
    { data: { users: authUsers } },
  ] = await Promise.all([
    supabase.from('workspaces').select('id, name, slug, phase, is_launched, created_at, user_id').order('created_at', { ascending: false }),
    supabase.from('workspace_subscriptions').select('workspace_id, status, plan:plans(name)'),
    supabase.from('admin_users').select('user_id'),
    supabase.auth.admin.listUsers({ perPage: 1000 }),
  ]);

  const subMap = new Map((subscriptions ?? []).map(s => [s.workspace_id, s]));
  const adminSet = new Set((adminUsers ?? []).map(a => a.user_id));
  const authMap = new Map((authUsers ?? []).map(u => [u.id, u]));

  const rows = (workspaces ?? []).map(w => {
    const sub = subMap.get(w.id);
    const auth = authMap.get(w.user_id);
    return {
      user_id: w.user_id,
      email: auth?.email ?? '',
      workspace_name: w.name,
      workspace_slug: w.slug,
      phase: w.phase,
      is_launched: w.is_launched,
      plan_name: (sub?.plan as { name?: string })?.name ?? 'Free',
      created_at: w.created_at,
      is_admin: adminSet.has(w.user_id),
      is_banned: !!(auth as { banned_until?: string } | undefined)?.banned_until && (auth as { banned_until?: string })?.banned_until !== 'none',
    };
  });

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <UsersManager users={rows} />
    </div>
  );
}
