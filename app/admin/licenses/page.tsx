import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { LicenseManager } from '@/components/admin/license-manager';

export const dynamic = 'force-dynamic';

export default async function LicensesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const adminSupabase = createAdminClient();
  const { data: keys } = await adminSupabase
    .from('license_keys')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <LicenseManager initialKeys={keys ?? []} adminUserId={user.id} />
    </div>
  );
}
