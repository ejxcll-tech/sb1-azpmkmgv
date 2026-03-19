import { createAdminClient } from '@/lib/supabase/admin';
import type { UsageEventType } from '@/lib/types';

export async function getWorkspacePlan(workspaceId: string) {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from('workspace_subscriptions')
    .select('*, plan:plans(*)')
    .eq('workspace_id', workspaceId)
    .maybeSingle();
  return data;
}

export async function ensureWorkspaceSubscription(workspaceId: string) {
  const supabase = createAdminClient();
  const existing = await getWorkspacePlan(workspaceId);
  if (!existing) {
    await supabase.from('workspace_subscriptions').insert({
      workspace_id: workspaceId,
      plan_id: 'free',
      status: 'active',
    });
  }
}

export async function checkContactLimit(workspaceId: string): Promise<{ allowed: boolean; current: number; max: number }> {
  const supabase = createAdminClient();
  const sub = await getWorkspacePlan(workspaceId);
  const max = (sub?.plan as any)?.max_contacts ?? 250;

  const { count } = await supabase
    .from('contacts')
    .select('id', { count: 'exact', head: true })
    .eq('workspace_id', workspaceId);

  const current = count ?? 0;
  return { allowed: max === -1 || current < max, current, max };
}

export async function trackUsageEvent(workspaceId: string, eventType: UsageEventType) {
  const supabase = createAdminClient();
  await supabase.from('usage_events').insert({ workspace_id: workspaceId, event_type: eventType });
}
