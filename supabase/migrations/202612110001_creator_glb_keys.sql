-- Manual monthly GLB access. Only administrators issue keys; browser clients
-- cannot read, mint, extend or revoke a key. The service role reads hashes
-- through the Edge function. Never store or publish plaintext keys here.
create table if not exists public.webar_creator_glb_keys (
  key_hash text primary key check (key_hash ~ '^[0-9a-f]{64}$'),
  label text not null check (char_length(label) between 1 and 120),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.webar_creator_glb_keys enable row level security;
revoke all on public.webar_creator_glb_keys from public, anon, authenticated;
grant select on public.webar_creator_glb_keys to service_role;
-- No anon/authenticated policies; only service_role (server) can query.
create index if not exists webar_creator_glb_keys_expires_at_idx
  on public.webar_creator_glb_keys (expires_at);
