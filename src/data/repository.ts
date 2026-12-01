import type { HostRequest, MemberProfile, NewPlan, Plan, QrToken } from '../types/plans';
export type Snapshot = { profile: MemberProfile; plans: Plan[]; requests: HostRequest[] };
export type Connection = { requesterId: string; name: string; status: string; incoming: boolean };
export interface NookRepository {
  load(): Promise<Snapshot>;
  request(plan: Plan): Promise<void>;
  withdraw(plan: Plan): Promise<void>;
  create(plan: NewPlan): Promise<void>;
  setVenue(plan: Plan, venue: string): Promise<void>;
  venue(plan: Plan): Promise<string | null>;
  generateQr(): Promise<QrToken>;
  saveProfile(profile: MemberProfile): Promise<void>;
  decide(request: HostRequest, status: 'approved' | 'rejected'): Promise<void>;
  report(target: { type: 'plan' | 'user'; id: string }, reason: string): Promise<void>;
  block(userId: string): Promise<void>;
  blocked(): Promise<{ id: string; name: string }[]>;
  unblock(userId: string): Promise<void>;
  connections(): Promise<Connection[]>;
  reply(requesterId: string, status: 'accepted' | 'blocked'): Promise<void>;
  scan(payload: string): Promise<void>;
  password(value: string): Promise<void>;
  signOut(): Promise<void>;
  deleteAccount(): Promise<void>;
  subscribe(onChange: () => void): () => void;
}
