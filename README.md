# 🧠 NEW DARIUS — AI Life Operating System

> Personal transformation + productivity + financial intelligence system

Built with **Next.js 14 App Router**, **TypeScript**, **Tailwind CSS**, **Zustand**, and **Claude AI**.

---

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 📦 Stack

| Layer       | Tech                              |
|-------------|-----------------------------------|
| Framework   | Next.js 14 (App Router)           |
| Language    | TypeScript                        |
| Styling     | Tailwind CSS v3                   |
| State       | Zustand (persisted to localStorage)|
| Icons       | Lucide React                      |
| AI          | Claude claude-sonnet-4-6 via Anthropic API |
| Fonts       | Inter + Playfair Display          |

---

## 🧩 Modules

| Route        | Module              | Description                                     |
|--------------|---------------------|-------------------------------------------------|
| `/dashboard` | Dashboard           | Today Score, schedule timeline, AI advice, stats|
| `/habits`    | Habit Tracker       | Work / Gym / Prayer / Reading / No Weed         |
| `/tasks`     | Task Manager        | Kanban board — Todo / Doing / Done              |
| `/books`     | Book Tracker        | 4 books, progress, notes & highlights           |
| `/finance`   | Finance Tracker     | Income & expenses, M-Pesa style                 |
| `/quit`      | Quit System         | Clean streak, craving logger, emergency mode    |
| `/clients`   | Client Manager      | Clients + leads pipeline for Royal Graphix      |
| `/content`   | Content Scheduler   | Post ideas, scheduling, AI content generator    |
| `/coach`     | AI Coach            | Conversational coach powered by Claude AI       |

---

## 🤖 AI Features

- **Dashboard Insight** — AI analyses your habit data and generates daily insights
- **AI Coach Chat** — Full conversational coaching with awareness of your live data
- **Content Generator** — AI writes platform-specific social media content

> AI calls require the Anthropic API. The app uses the Claude claude-sonnet-4-6 model.
> API calls are made client-side via `/v1/messages`.

---

## 💾 Data Persistence

All data is stored in **localStorage** via Zustand persist middleware.
No backend required for the MVP. Supabase integration is the recommended next step.

---

## 🎨 Design

- Dark mode default (`#0A0A0F` background)
- Gold accent (`#D4AF37`) throughout
- Apple-level minimal aesthetic
- Mobile-first responsive layout
- Sidebar collapses to drawer on mobile

---

## 📋 MVP Roadmap (Next Steps)

- [ ] Supabase backend integration
- [ ] M-Pesa SMS parsing
- [ ] Push notifications (prayer 6PM, gym 6:50PM)
- [ ] Weekly AI report email
- [ ] Journal entry module
- [ ] Book AI chapter summaries

---

*Built by Royal Graphix · Nairobi, Kenya*
