-- AutoShorts Studio (Multi-Creator YouTube Shorts Automation)
-- Paste and run this inside Supabase SQL Editor (https://supabase.com/dashboard)

create extension if not exists pgcrypto;

create table if not exists public.creators (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  name text not null default '',
  password_hash text,
  gemini_api_key_enc text,
  instagram_token_enc text,
  instagram_user_id text,
  created_at timestamptz not null default now()
);

alter table public.creators add column if not exists password_hash text;

create table if not exists public.channels (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.creators(id) on delete cascade,
  preset_id text not null default 'tech_hindi',
  display_name text not null,
  youtube_channel_id text,
  youtube_channel_title text,
  youtube_token_enc text,
  tts_voice text not null default 'Charon',
  visual_mode text not null default 'standard',
  visual_style text not null default 'tech_noir',
  caption_style text not null default 'pop_bottom',
  enable_stickman boolean not null default true,
  stickman_style text not null default 'tech',
  crossfade_seconds real not null default 0.35,
  episodes_per_story integer not null default 1,
  youtube_category_id text not null default '28',
  youtube_made_for_kids boolean not null default false,
  script_role text not null,
  script_guidelines text not null,
  topic_gen_guidelines text not null,
  image_style_suffix text not null,
  default_hashtags text not null default '#Shorts',
  topic_queue text[] not null default '{}',
  schedule_enabled boolean not null default true,
  schedule_times_utc text[] not null default '{"06:00","18:00"}',
  last_run_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references public.channels(id) on delete cascade,
  creator_id uuid not null references public.creators(id) on delete cascade,
  status text not null default 'queued',
  topic text,
  youtube_video_id text,
  youtube_url text,
  instagram_url text,
  error_message text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists idx_channels_creator on public.channels(creator_id);
create index if not exists idx_jobs_creator_created on public.jobs(creator_id, created_at desc);
create index if not exists idx_jobs_channel_created on public.jobs(channel_id, created_at desc);

-- Lock down all tables from public/anon browser access (only server-side service_role can access)
alter table public.creators enable row level security;
alter table public.channels enable row level security;
alter table public.jobs enable row level security;

revoke all on public.creators from anon, authenticated;
revoke all on public.channels from anon, authenticated;
revoke all on public.jobs from anon, authenticated;
