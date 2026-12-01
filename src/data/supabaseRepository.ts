import { Platform } from 'react-native';
import { syncApprovedPlanReminders } from '../notifications';
import { supabase } from '../supabase';
import {
  createConnectionQrToken,
  blockCloudUser,
  currentCloudUserId,
  deleteMyCloudAccount,
  getCloudAccountSummary,
  getCloudAccountSummary as account,
  listCloudConnections,
  listMyHostedPlanRequests,
  replyCloudConnection,
  requestCloudConnection,
  submitModerationCase,
  decideCloudPlanRequest,
} from '../cloud';
import { clearAccountCache } from './clearAccountCache';
import { adaptPlan, fromRequest, publicPlanColumns, type PlanRow } from './adapters';
import type { NookRepository } from './repository';
import type { MemberProfile } from '../types/plans';
async function userId() {
  const id = await currentCloudUserId();
  if (!id) throw new Error('Sign in required');
  return id;
}
function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}
export const supabaseRepository: NookRepository = {
  async load() {
    const id = await userId();
    const profileResult = await supabase.from('profiles').select('display_name,city,area,bio,interests').eq('id', id).single();
    fail(profileResult.error);
    const p = profileResult.data!;
    const summary = await getCloudAccountSummary();
    const profile: MemberProfile = {
      id,
      name: p.display_name,
      city: p.city,
      neighbourhood: p.area,
      bio: p.bio,
      interests: p.interests,
      verified: summary.faceVerified,
      safetyScore: null,
    };
    const [publicRows, hosted, mine, hostRequests] = await Promise.all([
      supabase
        .from('plans')
        .select(publicPlanColumns)
        .eq('city', p.city)
        .gt('starts_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(100),
      supabase.from('plans').select(publicPlanColumns).eq('creator_id', id).order('created_at', { ascending: false }).limit(100),
      supabase.from('plan_requests').select(`status,plan:plans(${publicPlanColumns})`).eq('user_id', id).limit(100),
      listMyHostedPlanRequests(),
    ]);
    fail(publicRows.error);
    fail(hosted.error);
    fail(mine.error);
    const rows = new Map<string, PlanRow>(),
      statuses = new Map<string, ReturnType<typeof fromRequest>>();
    [...(publicRows.data || []), ...(hosted.data || [])].forEach((row) => {
      rows.set(row.id, row as unknown as PlanRow);
    });
    (mine.data || []).forEach((item) => {
      const row = item.plan as unknown as PlanRow | null;
      if (row) {
        rows.set(row.id, row);
        statuses.set(row.id, fromRequest(item.status));
      }
    });
    const ids = [...rows.keys()];
    if (!ids.length) return { profile, plans: [], requests: [] };
    const hosts = [...new Set([...rows.values()].map((r) => r.creator_id))];
    const [availability, people, trust] = await Promise.all([
      supabase.rpc('plan_availability', { plan_ids: ids }),
      supabase.from('profiles').select('id,display_name').in('id', hosts),
      supabase.rpc('plan_host_badges', { host_ids: hosts }),
    ]);
    fail(availability.error);
    fail(people.error);
    fail(trust.error);
    const remaining = new Map<string, number>(
      (availability.data || []).map((r: { plan_id: string; remaining: number }) => [r.plan_id, r.remaining]),
    );
    const plans = [...rows.values()].map((row) =>
      adaptPlan(row, row.creator_id === id ? 'hosting' : statuses.get(row.id) || 'available', remaining.get(row.id) ?? 0, {
        display_name: people.data?.find((h) => h.id === row.creator_id)?.display_name || 'Nook member',
        face_verified: !!trust.data?.find((t: { user_id: string; face_verified: boolean }) => t.user_id === row.creator_id)?.face_verified,
      }),
    );
    if (Platform.OS !== 'web')
      await syncApprovedPlanReminders(
        plans.map((p) => ({
          id: p.id,
          title: p.title,
          area: p.neighbourhood,
          starts_at: p.startsAt,
          requestStatus: p.status === 'accepted' ? 'approved' : p.status,
        })),
      ).catch(() => {});
    return {
      profile,
      plans,
      requests: hostRequests.map((r) => ({
        planId: r.plan_id,
        userId: r.user_id,
        title: r.plan?.title || 'Activity',
        name: r.displayName,
        status: r.status,
      })),
    };
  },
  async request(plan) {
    const { error } = await supabase.rpc('request_plan', { activity_id: plan.id });
    fail(error);
  },
  async withdraw(plan) {
    const { error } = await supabase.rpc('withdraw_plan', { activity_id: plan.id });
    fail(error);
  },
  async create(plan) {
    const id = await userId();
    const { data: p, error: pe } = await supabase.from('profiles').select('city').eq('id', id).single();
    fail(pe);
    const { error } = await supabase.from('plans').insert({
      creator_id: id,
      title: plan.title,
      category: plan.category,
      city: p!.city,
      area: plan.neighbourhood,
      starts_at: plan.startsAt,
      language: plan.languages.join(' / '),
      spots: plan.capacity,
      host_included: true,
      expected_split: plan.split,
      women_only: plan.womenOnly,
      plan_note: plan.description,
      dine_kind: plan.dineType,
      veg_friendly: plan.vegFriendly,
    });
    fail(error);
  },
  async setVenue(plan, venue) {
    const { error } = await supabase
      .from('plans')
      .update({ venue_name: venue })
      .eq('id', plan.id)
      .eq('creator_id', await userId())
      .select('id')
      .single();
    fail(error);
  },
  async venue(plan) {
    const { data, error } = await supabase.rpc('accepted_plan_venue', { activity_id: plan.id });
    fail(error);
    return typeof data === 'string' && data ? data : null;
  },
  generateQr: createConnectionQrToken,
  async saveProfile(p) {
    const { error } = await supabase
      .from('profiles')
      .update({ display_name: p.name, city: p.city, area: p.neighbourhood, interests: p.interests, bio: p.bio })
      .eq('id', await userId())
      .select('id')
      .single();
    fail(error);
  },
  async decide(r, status) {
    await decideCloudPlanRequest(r.planId, r.userId, status);
  },
  async report(target, reason) {
    await submitModerationCase(target, reason);
  },
  block: blockCloudUser,
  async blocked() {
    const id = await userId();
    const { data, error } = await supabase.from('user_blocks').select('blocked_id').eq('blocker_id', id);
    fail(error);
    if (!data?.length) return [];
    const people = await supabase
      .from('profiles')
      .select('id,display_name')
      .in(
        'id',
        data.map((b) => b.blocked_id),
      );
    fail(people.error);
    return data.map((b) => ({ id: b.blocked_id, name: people.data?.find((p) => p.id === b.blocked_id)?.display_name || 'Nook member' }));
  },
  async unblock(id) {
    const { error } = await supabase
      .from('user_blocks')
      .delete()
      .eq('blocker_id', await userId())
      .eq('blocked_id', id);
    fail(error);
  },
  async connections() {
    return (await listCloudConnections()).map((r) => ({
      requesterId: r.requester_id,
      name: r.displayName,
      incoming: r.incoming,
      status: r.status,
    }));
  },
  reply: replyCloudConnection,
  async scan(payload) {
    let value;
    try {
      value = JSON.parse(payload);
    } catch {
      throw new Error('This is not a Nook pass.');
    }
    if (
      value.v !== 2 ||
      value.type !== 'nook-connect' ||
      typeof value.token !== 'string' ||
      typeof value.userId !== 'string' ||
      !Number.isFinite(value.exp)
    )
      throw new Error('This is not a valid Nook pass.');
    if (value.exp <= Date.now()) throw new Error('This pass has expired. Ask for a fresh one.');
    if (value.userId === (await userId())) throw new Error('Ask the other person to show their pass.');
    await requestCloudConnection(value.token, value.userId);
  },
  async password(password) {
    const { error } = await supabase.auth.updateUser({ password });
    fail(error);
  },
  async signOut() {
    await account(true);
  },
  async deleteAccount() {
    const id = await userId();
    await deleteMyCloudAccount(() => clearAccountCache(id));
  },
  subscribe(onChange) {
    const channel = supabase
      .channel('cozy-dusk')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'plans' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'plan_requests' }, onChange)
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  },
};
