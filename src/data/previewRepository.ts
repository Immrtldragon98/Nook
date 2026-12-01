import type { Plan, MemberProfile } from '../types/plans';
import type { NookRepository } from './repository';
const profile: MemberProfile = {
  id: 'preview-me',
  name: 'Logan',
  neighbourhood: 'Indiranagar',
  city: 'Bengaluru',
  bio: 'Good games, small tables and real conversations.',
  verified: true,
  safetyScore: 4.9,
  interests: ['Sports', 'Chai', 'Exploring'],
};
const future = (days: number, hour: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 30, 0, 0);
  return date.toISOString();
};
let plans: Plan[] = [
  {
    id: 'preview-badminton',
    creatorId: 'preview-a',
    category: 'Sports',
    title: 'Badminton, then a little chai?',
    neighbourhood: 'Indiranagar',
    startsAt: future(1, 18),
    capacity: 4,
    occupied: 3,
    languages: ['English', 'Hindi'],
    split: '₹150 court split',
    description: 'A friendly doubles game. All skill levels welcome. Bring your racket and we’ll grab chai after.',
    host: { name: 'Ananya', verified: true, safetyScore: 4.9 },
    status: 'available',
    womenOnly: false,
    vegFriendly: false,
    dineType: 'coffee',
  },
  {
    id: 'preview-coffee',
    creatorId: 'preview-b',
    category: 'Dine',
    title: 'Coffee, books & unhurried conversation',
    neighbourhood: 'Koramangala',
    startsAt: future(2, 17),
    capacity: 4,
    occupied: 2,
    languages: ['English', 'Kannada'],
    split: '₹250 · pay your own',
    description: 'Bring the book you’re reading. Come for a coffee, stay for a conversation.',
    host: { name: 'Meera', verified: true, safetyScore: 4.8 },
    status: 'available',
    womenOnly: true,
    vegFriendly: true,
    dineType: 'coffee',
  },
  {
    id: 'preview-walk',
    creatorId: 'preview-c',
    category: 'Explore',
    title: 'A slow Sunday around Cubbon Park',
    neighbourhood: 'Cubbon Park',
    startsAt: future(3, 8),
    capacity: 6,
    occupied: 4,
    languages: ['English', 'Hindi'],
    split: 'Free · bring water',
    description: 'An easy walk under the trees, with time to stop and talk.',
    host: { name: 'Arjun', verified: false, safetyScore: null },
    status: 'accepted',
    womenOnly: false,
    vegFriendly: false,
    dineType: 'coffee',
  },
  {
    id: 'preview-dinner',
    creatorId: 'preview-me',
    category: 'Dine',
    title: 'Four seats, one good dinner',
    neighbourhood: 'HSR Layout',
    startsAt: future(2, 19),
    capacity: 4,
    occupied: 2,
    languages: ['English', 'Hindi'],
    split: '₹400 expected split',
    description: 'A casual vegetarian dinner to meet people who live nearby.',
    host: { name: 'Logan', verified: true, safetyScore: 4.9 },
    status: 'hosting',
    womenOnly: false,
    vegFriendly: true,
    dineType: 'dinner',
  },
  {
    id: 'preview-games',
    creatorId: 'preview-d',
    category: 'Games',
    title: 'Board games, not small talk',
    neighbourhood: 'Indiranagar',
    startsAt: future(4, 18),
    capacity: 4,
    occupied: 4,
    languages: ['English'],
    split: '₹100 table split',
    description: 'A few rounds of approachable board games in a public café.',
    host: { name: 'Sai', verified: false, safetyScore: null },
    status: 'requested',
    womenOnly: false,
    vegFriendly: true,
    dineType: 'coffee',
  },
];
let requests = [
  { planId: 'preview-dinner', userId: 'preview-guest', name: 'Yash', title: 'Four seats, one good dinner', status: 'pending' },
];
let blocks: { id: string; name: string }[] = [];
const listeners = new Set<() => void>();
function changed() {
  listeners.forEach((fn) => fn());
}
export const previewRepository: NookRepository = {
  async load() {
    return { profile: { ...profile }, plans: plans.map((p) => ({ ...p })), requests: requests.map((r) => ({ ...r })) };
  },
  async request(plan) {
    plans = plans.map((p) => (p.id === plan.id ? { ...p, status: 'requested' } : p));
    changed();
  },
  async withdraw(plan) {
    plans = plans.map((p) =>
      p.id === plan.id ? { ...p, status: 'cancelled', occupied: Math.max(1, p.occupied - (p.status === 'accepted' ? 1 : 0)) } : p,
    );
    changed();
  },
  async create(p) {
    plans = [
      {
        ...p,
        id: `preview-${Date.now()}`,
        creatorId: profile.id,
        occupied: 1,
        status: 'hosting',
        host: { name: profile.name, verified: profile.verified, safetyScore: profile.safetyScore },
      },
      ...plans,
    ];
    changed();
  },
  async setVenue() {},
  async venue(p) {
    return p.status === 'accepted' ? 'Preview meeting point · Cubbon Park public entrance' : null;
  },
  async generateQr() {
    return { token: `preview-only-${Date.now()}`, ownerId: profile.id, expiresAt: new Date(Date.now() + 15 * 60000).toISOString() };
  },
  async saveProfile(p) {
    Object.assign(profile, p);
    changed();
  },
  async decide(r, status) {
    requests = requests.map((x) => (x.userId === r.userId && x.planId === r.planId ? { ...x, status } : x));
    if (status === 'approved') plans = plans.map((p) => (p.id === r.planId ? { ...p, occupied: p.occupied + 1 } : p));
    changed();
  },
  async report() {},
  async block(id) {
    blocks.push({ id, name: plans.find((p) => p.creatorId === id)?.host.name || 'Preview member' });
    plans = plans.filter((p) => p.creatorId !== id);
    changed();
  },
  async blocked() {
    return blocks;
  },
  async unblock(id) {
    blocks = blocks.filter((p) => p.id !== id);
    changed();
  },
  async connections() {
    return [];
  },
  async reply() {},
  async scan() {
    throw new Error('QR connections require a signed-in account. Preview passes are not valid.');
  },
  async password() {
    throw new Error('Account changes are disabled in preview.');
  },
  async signOut() {
    throw new Error('This is a preview, not a signed-in session.');
  },
  async deleteAccount() {
    throw new Error('No account exists in preview.');
  },
  subscribe(fn) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};
