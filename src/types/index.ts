// ─── HABITS ────────────────────────────────────────────────────────────────
export type HabitKey = 'work' | 'gym' | 'prayer' | 'reading' | 'noWeed'

export interface HabitEntry {
  date: string // YYYY-MM-DD
  work: boolean
  gym: boolean
  prayer: boolean
  reading: boolean
  noWeed: boolean
}

// ─── TASKS ─────────────────────────────────────────────────────────────────
export type TaskStatus = 'todo' | 'doing' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'

export interface Task {
  id: string
  title: string
  description?: string
  status: TaskStatus
  priority: TaskPriority
  clientId?: string
  dueDate?: string
  createdAt: string
}

// ─── CLIENTS ───────────────────────────────────────────────────────────────
export type LeadStatus = 'cold' | 'warm' | 'hot' | 'closed'
export type ProjectStatus = 'active' | 'completed' | 'paused'

export interface Client {
  id: string
  name: string
  email?: string
  phone?: string
  business?: string
  revenue: number
  projectStatus: ProjectStatus
  createdAt: string
}

export interface Lead {
  id: string
  name: string
  contact?: string
  service?: string
  status: LeadStatus
  notes?: string
  createdAt: string
}

// ─── BOOKS ─────────────────────────────────────────────────────────────────
export interface Book {
  id: string
  title: string
  author: string
  totalPages: number
  pagesRead: number
  color: string
  coverEmoji: string
}

export interface BookNote {
  id: string
  bookId: string
  page?: number
  text: string
  createdAt: string
}

// ─── FINANCE ───────────────────────────────────────────────────────────────
export type FinanceCategory =
  | 'income'
  | 'food'
  | 'transport'
  | 'business'
  | 'personal'
  | 'savings'

export interface FinanceEntry {
  id: string
  type: 'income' | 'expense'
  amount: number
  category: FinanceCategory
  description: string
  date: string
  createdAt: string
}

// ─── WEED QUIT ─────────────────────────────────────────────────────────────
export interface QuitEntry {
  date: string // YYYY-MM-DD
  clean: boolean
  cravingIntensity: number // 1-10
  triggers: string[]
  notes?: string
}

export interface RelapseLog {
  id: string
  date: string
  trigger: string
  notes?: string
  createdAt: string
}

// ─── CONTENT ───────────────────────────────────────────────────────────────
export type ContentPlatform = 'instagram' | 'tiktok' | 'x' | 'all'
export type ContentStatus = 'idea' | 'draft' | 'scheduled' | 'posted'

export interface ContentPost {
  id: string
  title: string
  body?: string
  platform: ContentPlatform
  status: ContentStatus
  scheduledDate?: string
  engagement?: number
  createdAt: string
}

// ─── JOURNAL / AI ──────────────────────────────────────────────────────────
export interface JournalEntry {
  id: string
  date: string
  reflection: string
  mood: number // 1-10
  createdAt: string
}

export interface AIInsight {
  wentWell: string
  wentWrong: string
  fixTomorrow: string
  hardTruth: string
  focusPriority: string
  generatedAt: string
}
