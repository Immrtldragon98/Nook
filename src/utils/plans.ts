import type { NewPlan, Plan, PlanStatus } from '../types/plans';
export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0])
    .join('')
    .toUpperCase() || 'N';
export const availableSeats = (p: Pick<Plan, 'capacity' | 'occupied'>) => Math.max(0, p.capacity - p.occupied);
export function planAction(p: Plan) {
  if (p.status === 'rejected') return 'Declined';
  if (p.status === 'hosting') return 'Hosting';
  if (p.status === 'accepted') return 'Joined';
  if (p.status === 'requested') return 'Requested';
  return availableSeats(p) === 0 ? 'Full' : 'Request';
}
export function formatPlanTime(value: string, now = new Date()) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return 'Time to be confirmed';
  const today = date.toDateString() === now.toDateString();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const label = today
    ? 'Today'
    : date.toDateString() === tomorrow.toDateString()
      ? 'Tomorrow'
      : date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  return `${label}, ${date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`;
}
export function filterPlans(
  plans: Plan[],
  f: { search?: string; category?: string; neighbourhood?: string; womenOnly?: boolean; openOnly?: boolean; dine?: string },
) {
  return plans.filter((p) => {
    const search = (f.search || '').trim().toLowerCase();
    return (
      (!search || `${p.title} ${p.description} ${p.neighbourhood} ${p.languages.join(' ')}`.toLowerCase().includes(search)) &&
      (!f.category || f.category === 'All' || p.category === f.category) &&
      (!f.neighbourhood || f.neighbourhood.startsWith('All ') || p.neighbourhood === f.neighbourhood) &&
      (!f.womenOnly || p.womenOnly) &&
      (!f.openOnly || availableSeats(p) > 0) &&
      (!f.dine ||
        f.dine === 'All' ||
        (f.dine === 'Veg-friendly' ? p.vegFriendly : f.dine === 'Dinner' ? p.dineType === 'dinner' : p.dineType === 'coffee'))
    );
  });
}
export const revealVenue = (status: PlanStatus, venue: string | null) => (status === 'accepted' && venue ? venue : null);
export function validatePlan(p: NewPlan, now = Date.now()) {
  if (p.title.trim().length < 3 || p.title.trim().length > 80) return 'Use a title of 3–80 characters.';
  if (!p.neighbourhood.trim() || p.neighbourhood.startsWith('All ')) return 'Choose a neighbourhood.';
  if (!Number.isFinite(Date.parse(p.startsAt)) || Date.parse(p.startsAt) <= now) return 'Choose a future date and time.';
  if (!Number.isInteger(p.capacity) || p.capacity < 3 || p.capacity > 6) return 'Choose a group size from 3 to 6.';
  if (!p.languages.length) return 'Add at least one spoken language.';
  if (p.split.trim().length > 80) return 'Keep the estimated split under 80 characters.';
  return null;
}

export function validLocalDateTime(day: string, time: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return false;
  const d = new Date(`${day}T${time}:00`);
  const [year, month, date] = day.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  return (
    d.getFullYear() === year && d.getMonth() + 1 === month && d.getDate() === date && d.getHours() === hour && d.getMinutes() === minute
  );
}
