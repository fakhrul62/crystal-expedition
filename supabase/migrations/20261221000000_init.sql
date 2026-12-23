-- Crystal Expedition: cloud saves and per-stage leaderboards.

create table if not exists public.saves (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  name       text not null default 'Explorer',
  data       jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.saves enable row level security;
create policy "players manage their own save" on public.saves
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create table if not exists public.scores (
  user_id    uuid not null references auth.users (id) on delete cascade,
  stage      text not null check (char_length(stage) <= 8),
  name       text not null default 'Explorer',
  ticks      integer not null check (ticks > 0),
  gems       integer not null default 0,
  perfect    boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, stage)
);
create index if not exists scores_stage_ticks on public.scores (stage, ticks);
alter table public.scores enable row level security;
create policy "leaderboards are public" on public.scores for select using (true);
-- no insert/update policy: scores are written only through submit_score()

create or replace function public.submit_score(p_stage text, p_ticks integer, p_gems integer, p_perfect boolean, p_name text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_ticks < 40 or p_ticks > 2000000 or p_gems < 0 or p_gems > 500 or char_length(p_stage) > 8 then
    raise exception 'invalid score';
  end if;
  insert into public.scores (user_id, stage, name, ticks, gems, perfect)
  values (auth.uid(), p_stage, left(coalesce(nullif(trim(p_name), ''), 'Explorer'), 16), p_ticks, p_gems, p_perfect)
  on conflict (user_id, stage) do update
    set ticks = least(public.scores.ticks, excluded.ticks),
        gems = greatest(public.scores.gems, excluded.gems),
        perfect = public.scores.perfect or excluded.perfect,
        name = excluded.name,
        updated_at = now();
end;
$$;
revoke all on function public.submit_score(text, integer, integer, boolean, text) from public, anon;
grant execute on function public.submit_score(text, integer, integer, boolean, text) to authenticated;
