import { publicPlanColumns } from "./data/adapters";
import { supabase } from "./supabase";
import type { LocalProfile } from "./database";
import { clearPlanReminders } from "./notifications";

export type CloudGroup = {
  id: string;
  host_id: string;
  title: string;
  category: string;
  city: string;
  area: string;
  language: string;
  description: string;
  women_only: boolean;
  trusted_only: boolean;
  created_at: string;
};
export type CloudRequest = {
  group_id: string;
  user_id: string;
  status: string;
  created_at: string;
  display_name: string;
};
export type CloudPlan = {
  id: string; creator_id: string; title: string; category: string; city: string;
  area: string; starts_at: string; language: string; spots: number;
  trusted_only: boolean; venue_name?: string; budget_per_person: number | null;
  plan_note: string; created_at: string;
};
export type CloudPlanRequest = { plan_id: string; status: string; created_at: string; plan: CloudPlan };
export type CloudNotification = {
  id: string;
  kind: "plan_request" | "plan_approved" | "plan_rejected";
  title: string;
  body: string;
  plan_id: string | null;
  read_at: string | null;
  created_at: string;
};
export type ModerationCase = {
  id: string; target_type: "user" | "plan" | "group"; reason: string; details: string;
  status: "open" | "under_review" | "resolved" | "dismissed"; created_at: string;
};

export async function listCloudPlans(city: string, limit = 50) {
  const { data, error } = await supabase.from("plans").select(publicPlanColumns)
    .eq("city", city).gt("starts_at", new Date().toISOString()).order("created_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return (data ?? []) as CloudPlan[];
}

export async function createCloudPlan(plan: Omit<CloudPlan, "id" | "creator_id" | "created_at">) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in required");
  const { data, error } = await supabase.from("plans")
    .insert({ ...plan, creator_id: user.id }).select(publicPlanColumns).single();
  if (error) throw error;
  return data as CloudPlan;
}

export async function requestCloudPlan(planId: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in required");
  const { error } = await supabase.from("plan_requests").insert({ plan_id: planId, user_id: user.id });
  if (error) throw error;
}

export async function listMyCloudPlanRequests() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in required");
  const { data, error } = await supabase.from("plan_requests")
    .select(`plan_id,status,created_at,plan:plans(${publicPlanColumns})`)
    .eq("user_id", user.id).order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as CloudPlanRequest[];
}

export async function listMyHostedPlanRequests() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in required");
  const { data: plans, error: planError } = await supabase.from("plans").select("id,title,starts_at,area").eq("creator_id", user.id);
  if (planError) throw planError;
  const ids = (plans ?? []).map((p) => p.id);
  if (!ids.length) return [];
  const { data: requests, error } = await supabase.from("plan_requests").select("plan_id,user_id,status,created_at").in("plan_id", ids).order("created_at", {ascending:false});
  if (error) throw error;
  const userIds = [...new Set((requests ?? []).map((r) => r.user_id))];
  const { data: profiles, error: profileError } = userIds.length ? await supabase.from("profiles").select("id,display_name").in("id", userIds) : {data:[],error:null};
  if (profileError) throw profileError;
  return (requests ?? []).map((r) => ({...r, plan:plans?.find((p) => p.id===r.plan_id), displayName:profiles?.find((p) => p.id===r.user_id)?.display_name ?? "Nook member"}));
}

export async function decideCloudPlanRequest(planId:string,userId:string,status:"approved"|"rejected") {
  const { error } = await supabase.from("plan_requests").update({status,updated_at:new Date().toISOString()}).eq("plan_id",planId).eq("user_id",userId).select("plan_id").single();
  if (error) throw error;
}

export async function listMyNotifications(limit = 20) {
  const { data, error } = await supabase.from("notifications")
    .select("id,kind,title,body,plan_id,read_at,created_at")
    .order("created_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return (data ?? []) as CloudNotification[];
}

export async function markNotificationsRead(ids: string[]) {
  if (!ids.length) return;
  const { error } = await supabase.from("notifications")
    .update({ read_at: new Date().toISOString() }).in("id", ids).is("read_at", null);
  if (error) throw error;
}

export function watchMyNotifications(onChange: () => void) {
  const channel = supabase.channel("my-notifications")
    .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, onChange)
    .subscribe();
  return () => { supabase.removeChannel(channel); };
}

export async function getCloudPlanHost(creatorId: string) {
  const { data, error } = await supabase.from("profiles")
    .select("display_name,city,area").eq("id", creatorId).maybeSingle();
  if (error) throw error;
  return data as {display_name:string;city:string;area:string}|null;
}

export async function createConnectionQrToken() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in required");
  const { data, error } = await supabase.rpc("rotate_connection_qr");
  if (error) throw error;
  const token = data?.[0];
  if (!token) throw new Error("Could not generate a QR token. Please retry.");
  return { token: token.token as string, ownerId: token.owner_id as string, expiresAt: token.expires_at as string };
}

export async function requestCloudConnection(tokenId: string, addresseeId: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in required");
  const { error } = await supabase.rpc("request_connection", { qr_token:tokenId, expected_owner:addresseeId });
  if (error) throw error;
}

export async function hasCloudConnection(otherUserId: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in required");
  const { data, error } = await supabase.from("connections").select("requester_id")
    .or(`and(requester_id.eq.${user.id},addressee_id.eq.${otherUserId}),and(requester_id.eq.${otherUserId},addressee_id.eq.${user.id})`)
    .limit(1);
  if (error) throw error;
  return !!data?.length;
}

export async function initializeCloudIdentity(profile: {
  name: string;
  city: string;
  zone: string;
  languages: string;
  interests: string;
  bio?: string;
}) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in required");
  const profileRow = {
    id: user.id,
    display_name: profile.name,
    city: profile.city,
    area: profile.zone,
    languages: profile.languages
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
    interests: profile.interests
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
  };
  const profileResult = await supabase.from("profiles").update({ display_name:profileRow.display_name, city:profileRow.city, area:profileRow.area, languages:profileRow.languages, interests:profileRow.interests, ...(profile.bio !== undefined ? {bio:profile.bio.trim().slice(0,160)} : {}) }).eq("id", user.id).select("id").single();
  if (profileResult.error) throw profileResult.error;
  const trustResult = await supabase.from("trust_assertions").insert({
    user_id: user.id,
    adult_verified: false,
    woman_verified: false,
    face_verified: false,
    attended_plans: 0,
  });
  if (trustResult.error && trustResult.error.code !== "23505")
    throw trustResult.error;
  const roleResult = await supabase
    .from("user_roles")
    .insert({ user_id: user.id, role: "member" });
  if (roleResult.error && roleResult.error.code !== "23505")
    throw roleResult.error;
}

export async function listCloudGroups(city: string) {
  const { data, error } = await supabase
    .from("groups")
    .select("*")
    .eq("city", city)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as CloudGroup[];
}
export async function createCloudGroup(
  group: Omit<CloudGroup, "id" | "host_id" | "created_at">,
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in required");
  const { data, error } = await supabase
    .from("groups")
    .insert({ ...group, host_id: user.id })
    .select()
    .single();
  if (error) throw error;
  return data as CloudGroup;
}
export async function requestCloudMembership(groupId: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in required");
  const { error } = await supabase
    .from("memberships")
    .insert({ group_id: groupId, user_id: user.id, status: "pending" });
  if (error) throw error;
}
export async function listCloudHostRequests(groupId: string) {
  const { data, error } = await supabase
    .from("memberships")
    .select("group_id,user_id,status,created_at")
    .eq("group_id", groupId);
  if (error) throw error;
  const rows = data ?? [];
  const ids = rows.map((x) => x.user_id);
  if (!ids.length) return [] as CloudRequest[];
  const { data: profiles, error: profileError } = await supabase
    .from("profiles")
    .select("id,display_name")
    .in("id", ids);
  if (profileError) throw profileError;
  return rows.map((row) => ({
    ...row,
    display_name:
      profiles?.find((p) => p.id === row.user_id)?.display_name ??
      "Nook member",
  })) as CloudRequest[];
}
export async function decideCloudMembership(
  groupId: string,
  userId: string,
  status: "approved" | "rejected" | "removed" | "blocked",
) {
  const { error } = await supabase
    .from("memberships")
    .update({ status })
    .eq("group_id", groupId)
    .eq("user_id", userId).select("group_id").single();
  if (error) throw error;
}
export async function submitCloudSafetyRating(groupId: string, rating: number) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in required");
  const { error } = await supabase
    .from("safety_ratings")
    .insert({ group_id: groupId, user_id: user.id, rating });
  if (error) throw error;
}
export async function submitCloudReport(groupId: string, reason: string) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in required");
  const { error } = await supabase
    .from("reports")
    .insert({ group_id: groupId, reporter_id: user.id, reason });
  if (error) throw error;
}
export async function currentCloudUserId() {
  return (await supabase.auth.getUser()).data.user?.id ?? null;
}
export async function getCloudAccountSummary(signOut = false) {
  if (signOut) {
    await clearPlanReminders();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return null as never;
  }
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!user) throw new Error("Sign in required");
  const [profileResult, trustResult] = await Promise.all([
    supabase.from("profiles").select("username,bio,avatar_url").eq("id", user.id).maybeSingle(),
    supabase.from("trust_assertions").select("adult_verified,face_verified,attended_plans,restricted_until").eq("user_id", user.id).maybeSingle(),
  ]);
  if (profileResult.error) throw profileResult.error;
  if (trustResult.error) throw trustResult.error;
  return {
    username: profileResult.data?.username ?? user.user_metadata?.username ?? "",
    email: user.email ?? "",
    emailVerified: !!user.email_confirmed_at,
    gender: user.user_metadata?.gender ?? "prefer_not_to_say",
    age: Number(user.user_metadata?.declared_age) || null,
    faceVerified: !!trustResult.data?.face_verified,
    tripEligible: !!trustResult.data?.adult_verified && !!trustResult.data?.face_verified && (trustResult.data?.attended_plans ?? 0) >= 3 && (!trustResult.data?.restricted_until || new Date(trustResult.data.restricted_until).getTime() < Date.now()),
    attendedPlans: trustResult.data?.attended_plans ?? 0,
    bio: profileResult.data?.bio ?? "",
    avatarPath: profileResult.data?.avatar_url ?? "",
  };
}

export async function updateCloudProfileDetails(bio: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in required");
  const cleanBio = bio.trim().slice(0, 160);
  const { error } = await supabase.from("profiles").update({ bio: cleanBio }).eq("id", user.id);
  if (error) throw error;
  return cleanBio;
}

export async function uploadCloudAvatar(uri: string, mimeType = "image/jpeg") {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in required");
  const ext = mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "jpg";
  const path = `${user.id}/profile.${ext}`;
  const bytes = await (await fetch(uri)).arrayBuffer();
  const { error: uploadError } = await supabase.storage.from("avatars").upload(path, bytes, {
    contentType: mimeType,
    upsert: true,
  });
  if (uploadError) throw uploadError;
  const { error: profileError } = await supabase.from("profiles").update({ avatar_url: path }).eq("id", user.id);
  if (profileError) throw profileError;
  return path;
}

export async function getPrivateAvatarUrl(path: string) {
  if (!path) return "";
  const { data, error } = await supabase.storage.from("avatars").createSignedUrl(path, 3600);
  if (error) throw error;
  return data.signedUrl;
}

export async function deleteMyCloudAccount(clearLocalData:()=>Promise<void>) {
  const { data, error } = await supabase.functions.invoke("delete-account", { method: "POST" });
  if (error) throw error;
  if (!data?.ok) throw new Error("Account deletion was not confirmed");
  try { await clearLocalData(); }
  finally {
    await clearPlanReminders().catch(() => {});
    const { error: signOutError } = await supabase.auth.signOut({ scope:"local" });
    if (signOutError) throw signOutError;
  }
}

export async function blockCloudUser(blockedId: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in required");
  if (user.id === blockedId) throw new Error("You cannot block yourself");
  const { error } = await supabase.from("user_blocks").insert({ blocker_id: user.id, blocked_id: blockedId });
  if (error && error.code !== "23505") throw error;
}

export async function submitModerationCase(target: { type: "user" | "plan" | "group"; id: string }, reason: string, details = "") {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in required");
  const body: Record<string, string> = { reporter_id: user.id, target_type: target.type, reason, details };
  if (target.type === "user") body.target_user_id = target.id;
  if (target.type === "plan") body.target_plan_id = target.id;
  if (target.type === "group") body.target_group_id = target.id;
  const { error } = await supabase.from("moderation_cases").insert(body);
  if (error) throw error;
}

export async function isCloudModerator() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", user.id).maybeSingle();
  if (error) throw error;
  return data?.role === "moderator";
}

export async function listModerationCases() {
  const { data, error } = await supabase.from("moderation_cases")
    .select("id,target_type,reason,details,status,created_at").order("created_at", { ascending: false }).limit(100);
  if (error) throw error;
  return (data ?? []) as ModerationCase[];
}

export async function updateModerationCase(id: string, status: "under_review" | "resolved" | "dismissed", note = "") {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in required");
  const updates = status === "resolved" || status === "dismissed"
    ? { status, updated_at: new Date().toISOString(), resolved_at: new Date().toISOString(), resolved_by: user.id }
    : { status, updated_at: new Date().toISOString() };
  const { error } = await supabase.from("moderation_cases").update(updates).eq("id", id);
  if (error) throw error;
  const { error: actionError } = await supabase.from("moderation_actions").insert({ case_id: id, actor_id: user.id, action: status, note });
  if (actionError) throw actionError;
}
export function watchCloudGroups(onChange: () => void) {
  const channel = supabase
    .channel("nook-groups")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "groups" },
      onChange,
    )
    .subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}
export function watchCloudPlans(onChange: () => void) {
  const channel = supabase.channel("nook-plans").on(
    "postgres_changes", { event: "*", schema: "public", table: "plans" }, onChange,
  ).subscribe();
  return () => { supabase.removeChannel(channel); };
}


export async function getCloudLocalProfile(userId:string): Promise<Omit<LocalProfile,"id"|"account_code">|null> {
  const { data,error } = await supabase.from("profiles").select("display_name,city,area,languages,interests,bio").eq("id",userId).single();
  if (error) throw error;
  if (!data || data.city === "Not set" || data.area === "Not set") return null;
  return { name:data.display_name,city:data.city,zone:data.area,languages:data.languages.join(", "),interests:data.interests.join(", "),bio:data.bio || "" };
}

export async function listPlanAvailability(ids:string[]) {
  if (!ids.length) return new Map<string,number>();
  const { data,error } = await supabase.rpc("plan_availability", { plan_ids:ids });
  if (error) throw error;
  return new Map<string,number>((data ?? []).map((r:{plan_id:string;remaining:number}) => [r.plan_id,r.remaining]));
}

export async function listCloudConnections() {
  const userId = await currentCloudUserId();
  if (!userId) throw new Error("Sign in required");
  const {data,error} = await supabase.from("connections").select("requester_id,addressee_id,status,created_at").order("created_at",{ascending:false});
  if (error) throw error;
  const ids = [...new Set((data ?? []).map((r) => r.requester_id === userId ? r.addressee_id : r.requester_id))];
  const profiles = ids.length ? await supabase.from("profiles").select("id,display_name").in("id",ids) : {data:[],error:null};
  if (profiles.error) throw profiles.error;
  return (data ?? []).map((r) => ({...r,incoming:r.addressee_id === userId,displayName:profiles.data?.find((p)=>p.id === (r.requester_id === userId ? r.addressee_id : r.requester_id))?.display_name ?? "Nook member"}));
}

export async function replyCloudConnection(requesterId:string,status:"accepted"|"blocked") {
  const userId = await currentCloudUserId();
  if (!userId) throw new Error("Sign in required");
  const {data,error} = await supabase.from("connections").update({status}).eq("requester_id",requesterId).eq("addressee_id",userId).eq("status","pending").select("requester_id");
  if (error) throw error;
  if (!data?.length) throw new Error("This request has already changed. Refresh connections.");
}
