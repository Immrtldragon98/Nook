import type { Category, Plan, PlanStatus } from '../types/plans';
export const publicPlanColumns =
  'id,creator_id,title,category,city,area,starts_at,language,spots,trusted_only,budget_per_person,plan_note,created_at,women_only,expected_split,dine_kind,veg_friendly,host_included';
export type PlanRow = {
  id: string;
  creator_id: string;
  title: string;
  category: string;
  city: string;
  area: string;
  starts_at: string;
  language: string;
  spots: number;
  budget_per_person: number | null;
  plan_note: string;
  women_only: boolean;
  expected_split: string;
  dine_kind: 'coffee' | 'dinner';
  veg_friendly: boolean;
};
export type UiPlan = Plan & { vegFriendly?: boolean; dineType?: 'coffee' | 'dinner' };
export function normalizeCategory(value: string): Category {
  if (['Food', 'Dine out', 'Dine'].includes(value)) return 'Dine';
  if (['Sports', 'Games', 'Language'].includes(value)) return value as Category;
  return 'Explore';
}
export function adaptPlan(
  row: PlanRow,
  status: PlanStatus,
  remaining: number,
  host?: { display_name: string; face_verified?: boolean },
): Plan {
  return {
    id: row.id,
    creatorId: row.creator_id,
    title: row.title,
    category: normalizeCategory(row.category),
    neighbourhood: row.area,
    startsAt: row.starts_at,
    capacity: row.spots,
    occupied: Math.max(0, row.spots - remaining),
    languages: row.language
      .split(/[,/·]/)
      .map((v) => v.trim())
      .filter(Boolean),
    split: row.expected_split || (row.budget_per_person == null ? '' : `₹${row.budget_per_person} expected split`),
    description: row.plan_note,
    womenOnly: row.women_only || row.category === 'Women only',
    status,
    vegFriendly: !!row.veg_friendly,
    dineType: row.dine_kind || 'coffee',
    host: { name: host?.display_name || 'Nook member', verified: !!host?.face_verified, safetyScore: null },
  };
}
export function fromRequest(status: string): PlanStatus {
  return status === 'approved' ? 'accepted' : status === 'pending' ? 'requested' : status === 'rejected' ? 'rejected' : 'cancelled';
}
