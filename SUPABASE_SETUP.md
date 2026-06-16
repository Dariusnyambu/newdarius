# 🔧 Supabase Setup Guide — NEW DARIUS OS

## Step 1 — Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Click **New Project**
3. Name it: `new-darius-os`
4. Choose region: **Africa (South Africa)** — closest to Nairobi
5. Set a strong database password and save it

---

## Step 2 — Run the Schema

1. In your Supabase dashboard → **SQL Editor** → **New Query**
2. Copy the entire contents of `supabase/schema.sql`
3. Paste and click **Run**

This creates all 14 tables, RLS policies, the auto-seed trigger (books added on signup), and the 2 views (`book_progress`, `weekly_reading`).

---

## Step 3 — Get Your API Keys

1. In Supabase dashboard → **Settings** → **API**
2. Copy:
   - **Project URL** → `https://xxxxx.supabase.co`
   - **anon/public key** → long JWT string

---

## Step 4 — Set Environment Variables

Create a file called `.env.local` in your project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

> ⚠️ Never commit `.env.local` to git. It's already in `.gitignore`.

---

## Step 5 — Run the App

```bash
npm install
npm run dev
```

Open `http://localhost:3000` → you'll see the login page → **Create Account** → app starts with your 4 books pre-loaded.

---

## Database Tables Created

| Table | Purpose |
|-------|---------|
| `profiles` | User profile + quit start date |
| `habit_entries` | Daily habit checklist (work/gym/prayer/reading/no_weed) |
| `tasks` | Kanban task board |
| `clients` | Royal Graphix clients |
| `leads` | Business leads pipeline |
| `books` | 4 books (auto-seeded on signup) |
| `reading_logs` | **Daily reading sessions** — page reached, summary, reflection |
| `book_notes` | Highlights, notes, questions, action items |
| `finance_entries` | Income & expenses |
| `quit_entries` | Daily clean/relapse check-in |
| `relapse_logs` | Relapse journal (non-judgmental) |
| `content_posts` | Social media post scheduler |
| `journal_entries` | Daily reflection journal |
| `ai_insights` | Stored AI coach insights |

## Views

| View | Purpose |
|------|---------|
| `book_progress` | Latest page per book + % complete + session count |
| `weekly_reading` | Last 7 days reading sessions with reflections |

---

## Reading Log Flow

When you log a session:
1. You enter the **page number you reached** (e.g. 47)
2. App auto-calculates pages read today (47 - previous max)
3. `reading_logs` table stores the session with date, reflection, summary
4. `books.pages_read` updates for fast display
5. `habit_entries.reading` is automatically marked ✅ for that date
6. **AI Coach** reads your reflections and uses them in coaching

---

## Security

All tables use **Row Level Security (RLS)** — users can only read/write their own data. The anon key is safe to use client-side.
