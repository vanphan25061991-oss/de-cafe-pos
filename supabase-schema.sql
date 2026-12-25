-- =====================================================================
-- SỔ LY POS — Supabase Cloud Sync Schema
-- Dán toàn bộ đoạn SQL này vào Supabase -> SQL Editor -> bấm Run (1 lần)
-- =====================================================================

create table if not exists public.soly_records (
  shop_id text not null,
  collection text not null,
  record_id text not null,
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  primary key (shop_id, collection, record_id)
);

create index if not exists idx_soly_shop_updated
  on public.soly_records (shop_id, updated_at desc);

alter table public.soly_records enable row level security;

drop policy if exists "soly_public_rw" on public.soly_records;
create policy "soly_public_rw"
  on public.soly_records
  for all
  to anon, authenticated
  using (true)
  with check (true);
