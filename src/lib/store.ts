import fs from "fs";
import path from "path";
import crypto from "crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface CreatorRecord {
  id: string;
  email: string;
  name: string;
  password_hash: string | null;
  gemini_api_key_enc: string | null;
  instagram_token_enc: string | null;
  instagram_user_id: string | null;
  created_at: string;
}

export interface ChannelRecord {
  id: string;
  creator_id: string;
  preset_id: string;
  display_name: string;
  youtube_channel_id: string | null;
  youtube_channel_title: string | null;
  youtube_token_enc: string | null;
  tts_voice: string;
  visual_mode: string;
  visual_style: string;
  caption_style: string;
  enable_stickman: boolean;
  stickman_style: string;
  crossfade_seconds: number;
  episodes_per_story: number;
  youtube_category_id: string;
  youtube_made_for_kids: boolean;
  script_role: string;
  script_guidelines: string;
  topic_gen_guidelines: string;
  image_style_suffix: string;
  default_hashtags: string;
  topic_queue: string[];
  schedule_enabled: boolean;
  schedule_times_utc: string[];
  last_run_at: string | null;
  created_at: string;
}

export interface JobRecord {
  id: string;
  channel_id: string;
  creator_id: string;
  status: "queued" | "running" | "completed" | "failed";
  topic: string | null;
  youtube_video_id: string | null;
  youtube_url: string | null;
  instagram_url: string | null;
  error_message: string | null;
  created_at: string;
  completed_at: string | null;
}

interface LocalDb {
  creators: CreatorRecord[];
  channels: ChannelRecord[];
  jobs: JobRecord[];
}

const LOCAL_DB_PATH = process.env.VERCEL
  ? path.join("/tmp", "autoshorts-store.json")
  : path.join(process.cwd(), ".local-data", "store.json");

export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function getSupabase(): SupabaseClient {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function readLocalDb(): LocalDb {
  try {
    if (!fs.existsSync(LOCAL_DB_PATH)) {
      return { creators: [], channels: [], jobs: [] };
    }
    return JSON.parse(fs.readFileSync(LOCAL_DB_PATH, "utf8")) as LocalDb;
  } catch {
    return { creators: [], channels: [], jobs: [] };
  }
}

function writeLocalDb(db: LocalDb): void {
  const dir = path.dirname(LOCAL_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(db, null, 2), "utf8");
}

export async function upsertCreator(input: {
  email: string;
  name?: string;
}): Promise<CreatorRecord> {
  const email = input.email.trim().toLowerCase();
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from("creators")
      .upsert({ email, name: input.name || email.split("@")[0] }, { onConflict: "email" })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as CreatorRecord;
  }

  const db = readLocalDb();
  let existing = db.creators.find((c) => c.email === email);
  if (existing) {
    if (input.name) existing.name = input.name;
    writeLocalDb(db);
    return existing;
  }
  existing = {
    id: crypto.randomUUID(),
    email,
    name: input.name || email.split("@")[0],
    password_hash: null,
    gemini_api_key_enc: null,
    instagram_token_enc: null,
    instagram_user_id: null,
    created_at: new Date().toISOString(),
  };
  db.creators.push(existing);
  writeLocalDb(db);
  return existing;
}

export async function getCreatorByEmail(emailInput: string): Promise<CreatorRecord | null> {
  const email = emailInput.trim().toLowerCase();
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data, error } = await sb.from("creators").select("*").eq("email", email).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as CreatorRecord) || null;
  }
  const db = readLocalDb();
  return db.creators.find((c) => c.email === email) || null;
}

export async function createCreatorWithPassword(input: {
  email: string;
  name: string;
  password_hash: string;
}): Promise<CreatorRecord> {
  const email = input.email.trim().toLowerCase();
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from("creators")
      .insert({
        email,
        name: input.name || email.split("@")[0],
        password_hash: input.password_hash,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as CreatorRecord;
  }
  const db = readLocalDb();
  const existing = db.creators.find((c) => c.email === email);
  if (existing) {
    throw new Error("An account with this email already exists.");
  }
  const created: CreatorRecord = {
    id: crypto.randomUUID(),
    email,
    name: input.name || email.split("@")[0],
    password_hash: input.password_hash,
    gemini_api_key_enc: null,
    instagram_token_enc: null,
    instagram_user_id: null,
    created_at: new Date().toISOString(),
  };
  db.creators.push(created);
  writeLocalDb(db);
  return created;
}

export async function getCreatorById(id: string): Promise<CreatorRecord | null> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data, error } = await sb.from("creators").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as CreatorRecord) || null;
  }
  const db = readLocalDb();
  return db.creators.find((c) => c.id === id) || null;
}

export async function updateCreatorKeys(
  creatorId: string,
  patch: Partial<
    Pick<CreatorRecord, "gemini_api_key_enc" | "instagram_token_enc" | "instagram_user_id" | "name">
  >
): Promise<CreatorRecord> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from("creators")
      .update(patch)
      .eq("id", creatorId)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as CreatorRecord;
  }
  const db = readLocalDb();
  const idx = db.creators.findIndex((c) => c.id === creatorId);
  if (idx === -1) throw new Error("Creator not found");
  db.creators[idx] = { ...db.creators[idx], ...patch };
  writeLocalDb(db);
  return db.creators[idx];
}

export async function listChannelsByCreator(creatorId: string): Promise<ChannelRecord[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from("channels")
      .select("*")
      .eq("creator_id", creatorId)
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return (data as ChannelRecord[]) || [];
  }
  const db = readLocalDb();
  return db.channels.filter((c) => c.creator_id === creatorId);
}

export async function getChannelById(channelId: string): Promise<ChannelRecord | null> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data, error } = await sb.from("channels").select("*").eq("id", channelId).maybeSingle();
    if (error) throw new Error(error.message);
    return (data as ChannelRecord) || null;
  }
  const db = readLocalDb();
  return db.channels.find((c) => c.id === channelId) || null;
}

export async function createChannel(
  input: Omit<ChannelRecord, "id" | "created_at" | "last_run_at">
): Promise<ChannelRecord> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data, error } = await sb.from("channels").insert(input).select().single();
    if (error) throw new Error(error.message);
    return data as ChannelRecord;
  }
  const db = readLocalDb();
  const record: ChannelRecord = {
    ...input,
    id: crypto.randomUUID(),
    last_run_at: null,
    created_at: new Date().toISOString(),
  };
  db.channels.push(record);
  writeLocalDb(db);
  return record;
}

export async function updateChannel(
  channelId: string,
  creatorId: string,
  patch: Partial<ChannelRecord>
): Promise<ChannelRecord> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from("channels")
      .update(patch)
      .eq("id", channelId)
      .eq("creator_id", creatorId)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ChannelRecord;
  }
  const db = readLocalDb();
  const idx = db.channels.findIndex((c) => c.id === channelId && c.creator_id === creatorId);
  if (idx === -1) throw new Error("Channel not found");
  db.channels[idx] = { ...db.channels[idx], ...patch };
  writeLocalDb(db);
  return db.channels[idx];
}

export async function deleteChannel(channelId: string, creatorId: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { error } = await sb
      .from("channels")
      .delete()
      .eq("id", channelId)
      .eq("creator_id", creatorId);
    if (error) throw new Error(error.message);
    return;
  }
  const db = readLocalDb();
  db.channels = db.channels.filter((c) => !(c.id === channelId && c.creator_id === creatorId));
  writeLocalDb(db);
}

export async function listScheduledChannels(): Promise<ChannelRecord[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from("channels")
      .select("*")
      .eq("schedule_enabled", true);
    if (error) throw new Error(error.message);
    return (data as ChannelRecord[]) || [];
  }
  const db = readLocalDb();
  return db.channels.filter((c) => c.schedule_enabled);
}

export async function createJob(input: {
  channel_id: string;
  creator_id: string;
  topic?: string | null;
}): Promise<JobRecord> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from("jobs")
      .insert({
        channel_id: input.channel_id,
        creator_id: input.creator_id,
        status: "queued",
        topic: input.topic || null,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as JobRecord;
  }
  const db = readLocalDb();
  const job: JobRecord = {
    id: crypto.randomUUID(),
    channel_id: input.channel_id,
    creator_id: input.creator_id,
    status: "queued",
    topic: input.topic || null,
    youtube_video_id: null,
    youtube_url: null,
    instagram_url: null,
    error_message: null,
    created_at: new Date().toISOString(),
    completed_at: null,
  };
  db.jobs.unshift(job);
  writeLocalDb(db);
  return job;
}

export async function claimJob(jobId: string): Promise<JobRecord | null> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from("jobs")
      .update({ status: "running" })
      .eq("id", jobId)
      .eq("status", "queued")
      .select()
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as JobRecord) || null;
  }
  const db = readLocalDb();
  const idx = db.jobs.findIndex((j) => j.id === jobId && j.status === "queued");
  if (idx === -1) return null;
  db.jobs[idx].status = "running";
  writeLocalDb(db);
  return db.jobs[idx];
}

export async function completeJob(
  jobId: string,
  patch: {
    status: "completed" | "failed";
    topic?: string | null;
    youtube_video_id?: string | null;
    youtube_url?: string | null;
    instagram_url?: string | null;
    error_message?: string | null;
  }
): Promise<JobRecord> {
  const completedAt = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from("jobs")
      .update({ ...patch, completed_at: completedAt })
      .eq("id", jobId)
      .select()
      .single();
    if (error) throw new Error(error.message);
    const job = data as JobRecord;
    if (patch.status === "completed") {
      await sb.from("channels").update({ last_run_at: completedAt }).eq("id", job.channel_id);
    }
    return job;
  }
  const db = readLocalDb();
  const idx = db.jobs.findIndex((j) => j.id === jobId);
  if (idx === -1) throw new Error("Job not found");
  db.jobs[idx] = { ...db.jobs[idx], ...patch, completed_at: completedAt };
  if (patch.status === "completed") {
    const chIdx = db.channels.findIndex((c) => c.id === db.jobs[idx].channel_id);
    if (chIdx !== -1) db.channels[chIdx].last_run_at = completedAt;
  }
  writeLocalDb(db);
  return db.jobs[idx];
}

export async function listJobsByCreator(creatorId: string, limit = 25): Promise<JobRecord[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data, error } = await sb
      .from("jobs")
      .select("*")
      .eq("creator_id", creatorId)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw new Error(error.message);
    return (data as JobRecord[]) || [];
  }
  const db = readLocalDb();
  return db.jobs.filter((j) => j.creator_id === creatorId).slice(0, limit);
}

export async function listRecentTopicsForChannel(channelId: string, limit = 20): Promise<string[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const { data } = await sb
      .from("jobs")
      .select("topic")
      .eq("channel_id", channelId)
      .eq("status", "completed")
      .not("topic", "is", null)
      .order("created_at", { ascending: false })
      .limit(limit);
    return (data || []).map((r: { topic: string }) => r.topic).filter(Boolean);
  }
  const db = readLocalDb();
  return db.jobs
    .filter((j) => j.channel_id === channelId && j.status === "completed" && j.topic)
    .slice(0, limit)
    .map((j) => j.topic as string);
}
