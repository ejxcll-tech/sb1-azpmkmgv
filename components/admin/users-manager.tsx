'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MoveHorizontal as MoreHorizontal, ShieldCheck, ShieldOff, KeyRound, Ban, CircleCheck as CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface UserRow {
  user_id: string;
  email: string;
  workspace_name: string;
  workspace_slug: string;
  phase: string;
  is_launched: boolean;
  plan_name: string;
  created_at: string;
  is_admin: boolean;
  is_banned: boolean;
}

interface Props {
  users: UserRow[];
}

export function UsersManager({ users: initialUsers }: Props) {
  const router = useRouter();
  const [users, setUsers] = useState<UserRow[]>(initialUsers);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  async function callAction(action: string, user: UserRow) {
    setLoading(`${action}-${user.user_id}`);
    setOpenMenu(null);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, userId: user.user_id, email: user.email }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error ?? 'Something went wrong'); return; }

      if (action === 'reset_password') {
        toast.success(`Password reset email sent to ${user.email}`);
      } else if (action === 'ban') {
        toast.success('User banned');
        setUsers(prev => prev.map(u => u.user_id === user.user_id ? { ...u, is_banned: true } : u));
      } else if (action === 'unban') {
        toast.success('User unbanned');
        setUsers(prev => prev.map(u => u.user_id === user.user_id ? { ...u, is_banned: false } : u));
      } else if (action === 'make_admin') {
        toast.success(`${user.email} promoted to admin`);
        setUsers(prev => prev.map(u => u.user_id === user.user_id ? { ...u, is_admin: true } : u));
      } else if (action === 'remove_admin') {
        toast.success('Admin access removed');
        setUsers(prev => prev.map(u => u.user_id === user.user_id ? { ...u, is_admin: false } : u));
      }
      router.refresh();
    } finally {
      setLoading(null);
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Users & Workspaces</h1>
        <p className="text-gray-400 text-sm mt-0.5">{users.length} total workspaces</p>
      </div>

      <div className="rounded-xl bg-gray-900 border border-gray-800 overflow-hidden">
        {users.length === 0 ? (
          <div className="py-16 text-center text-gray-500 text-sm">No workspaces yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User / Workspace</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Public URL</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phase</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Plan</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <tr key={u.user_id} className={i !== users.length - 1 ? 'border-b border-gray-800/50' : ''}>
                    <td className="px-5 py-3">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-white font-medium">{u.workspace_name}</span>
                          {u.is_admin && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-red-500/10 text-red-400">Admin</span>
                          )}
                          {u.is_banned && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-gray-700 text-gray-400">Banned</span>
                          )}
                        </div>
                        <span className="text-gray-500 text-xs">{u.email}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-gray-400 font-mono text-xs">/p/{u.workspace_slug}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-800 text-gray-300 capitalize">
                        {u.phase?.replace('_', ' ') ?? 'ideation'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-500/10 text-blue-400">{u.plan_name}</span>
                    </td>
                    <td className="px-5 py-3">
                      {u.is_launched ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-500/10 text-emerald-400">Live</span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-500/10 text-amber-400">Waitlist</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-gray-500 text-xs">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3 relative">
                      <button
                        onClick={() => setOpenMenu(openMenu === u.user_id ? null : u.user_id)}
                        className="p-1.5 rounded hover:bg-gray-800 text-gray-500 hover:text-white transition-colors"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                      {openMenu === u.user_id && (
                        <div className="absolute right-5 top-8 z-50 bg-gray-800 border border-gray-700 rounded-lg shadow-xl py-1 min-w-[200px]">
                          <button
                            onClick={() => callAction('reset_password', u)}
                            disabled={!!loading}
                            className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                            Send Password Reset
                          </button>
                          {u.is_admin ? (
                            <button
                              onClick={() => callAction('remove_admin', u)}
                              disabled={!!loading}
                              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                            >
                              <ShieldOff className="h-3.5 w-3.5" />
                              Remove Admin Access
                            </button>
                          ) : (
                            <button
                              onClick={() => callAction('make_admin', u)}
                              disabled={!!loading}
                              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                            >
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Promote to Admin
                            </button>
                          )}
                          <div className="border-t border-gray-700 my-1" />
                          {u.is_banned ? (
                            <button
                              onClick={() => callAction('unban', u)}
                              disabled={!!loading}
                              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-emerald-400 hover:bg-gray-700 transition-colors"
                            >
                              <CheckCircle className="h-3.5 w-3.5" />
                              Unban User
                            </button>
                          ) : (
                            <button
                              onClick={() => callAction('ban', u)}
                              disabled={!!loading}
                              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-400 hover:bg-gray-700 transition-colors"
                            >
                              <Ban className="h-3.5 w-3.5" />
                              Ban User
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {openMenu && (
        <div className="fixed inset-0 z-40" onClick={() => setOpenMenu(null)} />
      )}
    </div>
  );
}
