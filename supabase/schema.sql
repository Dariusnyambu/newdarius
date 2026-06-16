-- ============================================================
-- NEW DARIUS OS — Supabase Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── USERS (extends Supabase auth.users) ──────────────────────
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  name text default 'Darius',
  quit_start_date date default current_date,
  created_at timestamptz default now()
);

-- ── HABIT ENTRIES ─────────────────────────────────────────────
create table if not exists public.habit_entries (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  date date not null,
  work boolean default false,
  gym boolean default false,
  prayer boolean default false,
  reading boolean default false,
  no_weed boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, date)
);

-- ── TASKS ─────────────────────────────────────────────────────
create table if not exists public.tasks (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  status text default 'todo' check (status in ('todo','doing','done')),
  priority text default 'medium' check (priority in ('low','medium','high')),
  client_id uuid,
  due_date date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ── CLIENTS ───────────────────────────────────────────────────
create table if not exists public.clients (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  business text,
  revenue numeric default 0,
  project_status text default 'active' check (project_status in ('active','completed','paused')),
  created_at timestamptz default now()
);

-- ── LEADS ─────────────────────────────────────────────────────
create table if not exists public.leads (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  name text not null,
  contact text,
  service text,
  status text default 'warm' check (status in ('cold','warm','hot','closed')),
  notes text,
  created_at timestamptz default now()
);

-- ── BOOKS ─────────────────────────────────────────────────────
create table if not exists public.books (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  author text not null,
  total_pages integer not null,
  pages_read integer default 0,
  color text default '#D4AF37',
  cover_emoji text default '📖',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ── DAILY READING LOG ─────────────────────────────────────────
-- Tracks what page user reached each day per book
create table if not exists public.reading_logs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  book_id uuid references public.books(id) on delete cascade,
  date date not null,
  pages_reached integer not null,       -- absolute page number reached
  pages_read_today integer default 0,   -- how many pages read this session
  summary text,                         -- optional: what did I read about?
  reflection text,                      -- what did I learn today?
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, book_id, date)
);

-- ── BOOK NOTES ────────────────────────────────────────────────
create table if not exists public.book_notes (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  book_id uuid references public.books(id) on delete cascade,
  page_number integer,
  note_text text not null,
  note_type text default 'highlight' check (note_type in ('highlight','note','question','action')),
  created_at timestamptz default now()
);

-- ── FINANCE ENTRIES ───────────────────────────────────────────
create table if not exists public.finance_entries (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  type text not null check (type in ('income','expense')),
  amount numeric not null,
  category text not null,
  description text not null,
  date date not null,
  created_at timestamptz default now()
);

-- ── QUIT / WEED TRACKER ───────────────────────────────────────
create table if not exists public.quit_entries (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  date date not null,
  clean boolean default true,
  craving_intensity integer default 0 check (craving_intensity between 0 and 10),
  triggers text[] default '{}',
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, date)
);

-- ── RELAPSE LOGS ──────────────────────────────────────────────
create table if not exists public.relapse_logs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  trigger_reason text not null,
  notes text,
  created_at timestamptz default now()
);

-- ── CONTENT POSTS ─────────────────────────────────────────────
create table if not exists public.content_posts (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  body text,
  platform text default 'instagram' check (platform in ('instagram','tiktok','x','all')),
  status text default 'idea' check (status in ('idea','draft','scheduled','posted')),
  scheduled_date date,
  engagement integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ── JOURNAL ENTRIES ───────────────────────────────────────────
create table if not exists public.journal_entries (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  date date not null,
  reflection text not null,
  mood integer default 5 check (mood between 1 and 10),
  created_at timestamptz default now(),
  unique(user_id, date)
);

-- ── AI INSIGHTS ───────────────────────────────────────────────
create table if not exists public.ai_insights (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  went_well text,
  went_wrong text,
  fix_tomorrow text,
  hard_truth text,
  focus_priority text,
  reading_insight text,
  created_at timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY — users only see their own data
-- ============================================================
alter table public.profiles enable row level security;
alter table public.habit_entries enable row level security;
alter table public.tasks enable row level security;
alter table public.clients enable row level security;
alter table public.leads enable row level security;
alter table public.books enable row level security;
alter table public.reading_logs enable row level security;
alter table public.book_notes enable row level security;
alter table public.finance_entries enable row level security;
alter table public.quit_entries enable row level security;
alter table public.relapse_logs enable row level security;
alter table public.content_posts enable row level security;
alter table public.journal_entries enable row level security;
alter table public.ai_insights enable row level security;

-- RLS policies (each table: user can only CRUD their own rows)
do $$
declare
  tbl text;
  tables text[] := array[
    'profiles','habit_entries','tasks','clients','leads',
    'books','reading_logs','book_notes','finance_entries',
    'quit_entries','relapse_logs','content_posts','journal_entries','ai_insights'
  ];
begin
  foreach tbl in array tables loop
    execute format('
      create policy "Users manage own %1$s"
      on public.%1$s for all
      using (
        %2$s = auth.uid()
      )
      with check (
        %2$s = auth.uid()
      );
    ', tbl, case when tbl = 'profiles' then 'id' else 'user_id' end);
  end loop;
end $$;

-- ============================================================
-- SEED DEFAULT BOOKS (called after user signs up via trigger)
-- ============================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  -- Create profile
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', 'Darius'));

  -- Seed 4 default books
  insert into public.books (user_id, title, author, total_pages, color, cover_emoji) values
    (new.id, 'Atomic Habits', 'James Clear', 320, '#3B82F6', '⚛️'),
    (new.id, 'The Diary of a CEO', 'Steven Bartlett', 400, '#8B5CF6', '📓'),
    (new.id, 'Finish What You Started', 'Peter Hollins', 196, '#10B981', '🏁'),
    (new.id, 'The Richest Man in Babylon', 'George S. Clason', 160, '#D4AF37', '🏛️');

  return new;
end;
$$;

-- Trigger on new auth user
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- HELPFUL VIEWS
-- ============================================================

-- Reading progress view: latest page per book
create or replace view public.book_progress as
select
  b.id as book_id,
  b.user_id,
  b.title,
  b.author,
  b.total_pages,
  b.color,
  b.cover_emoji,
  coalesce(max(rl.pages_reached), b.pages_read) as pages_read,
  round((coalesce(max(rl.pages_reached), b.pages_read)::numeric / b.total_pages) * 100, 1) as pct_complete,
  count(rl.id) as total_sessions,
  sum(rl.pages_read_today) as total_pages_logged,
  max(rl.date) as last_read_date
from public.books b
left join public.reading_logs rl on rl.book_id = b.id
group by b.id, b.user_id, b.title, b.author, b.total_pages, b.color, b.cover_emoji, b.pages_read;

-- Weekly reading summary
create or replace view public.weekly_reading as
select
  rl.user_id,
  b.title as book_title,
  rl.date,
  rl.pages_read_today,
  rl.pages_reached,
  rl.summary,
  rl.reflection
from public.reading_logs rl
join public.books b on b.id = rl.book_id
where rl.date >= current_date - interval '7 days'
order by rl.date desc;
