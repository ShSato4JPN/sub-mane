-- ============================================================================
-- RLS ポリシーと auth.users との連携
-- ============================================================================
-- このファイルは Prisma migrate 後に Supabase SQL Editor または
-- `psql $DIRECT_URL -f prisma/rls.sql` で適用する。
-- Prisma は auth スキーマを扱えないため、FK 制約・RLS・トリガーを分離している。
-- ============================================================================

-- profiles.id を auth.users(id) への FK にする
alter table public.profiles
  add constraint profiles_id_fkey
  foreign key (id) references auth.users(id) on delete cascade;

-- ============================================================================
-- 新規ユーザー登録時に profiles 行を自動作成
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- RLS 有効化
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.monthly_snapshots enable row level security;

-- ============================================================================
-- profiles: 自分の行のみ参照可
-- ============================================================================
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

-- ============================================================================
-- subscriptions: 自分のサブスクのみ CRUD 可
-- ============================================================================
drop policy if exists "subscriptions_own" on public.subscriptions;
create policy "subscriptions_own" on public.subscriptions
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================================
-- monthly_snapshots: 自分のスナップショットのみ参照可
-- 書き込みは service_role（バッチ）のみ想定のため、insert/update ポリシーは設けない
-- service_role は RLS をバイパスする
-- ============================================================================
drop policy if exists "monthly_snapshots_select_own" on public.monthly_snapshots;
create policy "monthly_snapshots_select_own" on public.monthly_snapshots
  for select using (auth.uid() = user_id);
