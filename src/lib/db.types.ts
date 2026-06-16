// Auto-typed Supabase row shapes — keep in sync with schema.sql

export interface DbBook {
  id: string
  user_id: string
  title: string
  author: string
  total_pages: number
  pages_read: number
  color: string
  cover_emoji: string
  created_at: string
  updated_at: string
}

export interface DbReadingLog {
  id: string
  user_id: string
  book_id: string
  date: string             // YYYY-MM-DD
  pages_reached: number    // absolute page reached
  pages_read_today: number // pages read in this session
  summary: string | null   // what did the section cover?
  reflection: string | null // what did I learn?
  created_at: string
  updated_at: string
}

export interface DbBookNote {
  id: string
  user_id: string
  book_id: string
  page_number: number | null
  note_text: string
  note_type: 'highlight' | 'note' | 'question' | 'action'
  created_at: string
}

export interface DbHabitEntry {
  id: string
  user_id: string
  date: string
  work: boolean
  gym: boolean
  prayer: boolean
  reading: boolean
  no_weed: boolean
  created_at: string
  updated_at: string
}

export interface DbFinanceEntry {
  id: string
  user_id: string
  type: 'income' | 'expense'
  amount: number
  category: string
  description: string
  date: string
  created_at: string
}

export interface DbQuitEntry {
  id: string
  user_id: string
  date: string
  clean: boolean
  craving_intensity: number
  triggers: string[]
  notes: string | null
  created_at: string
  updated_at: string
}

export interface DbTask {
  id: string
  user_id: string
  title: string
  description: string | null
  status: 'todo' | 'doing' | 'done'
  priority: 'low' | 'medium' | 'high'
  client_id: string | null
  due_date: string | null
  created_at: string
  updated_at: string
}

export interface DbClient {
  id: string
  user_id: string
  name: string
  email: string | null
  phone: string | null
  business: string | null
  revenue: number
  project_status: 'active' | 'completed' | 'paused'
  created_at: string
}

// BookProgress view shape
export interface DbBookProgress {
  book_id: string
  user_id: string
  title: string
  author: string
  total_pages: number
  color: string
  cover_emoji: string
  pages_read: number
  pct_complete: number
  total_sessions: number
  total_pages_logged: number
  last_read_date: string | null
}

// WeeklyReading view shape
export interface DbWeeklyReading {
  user_id: string
  book_title: string
  date: string
  pages_read_today: number
  pages_reached: number
  summary: string | null
  reflection: string | null
}
