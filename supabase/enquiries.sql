-- MPB College — enquiries table
-- Run this once in the Supabase SQL Editor (Dashboard → SQL Editor → New query).

create table if not exists public.enquiries (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null,
  phone       text not null,
  email       text,
  course      text,
  message     text,
  source      text
);

-- Enable Row Level Security with NO public policies.
-- The Edge Function uses the service-role key, which bypasses RLS, so it can
-- still insert. Anonymous visitors cannot read or write the table directly.
alter table public.enquiries enable row level security;

-- Helpful index for browsing recent enquiries first.
create index if not exists enquiries_created_at_idx
  on public.enquiries (created_at desc);
