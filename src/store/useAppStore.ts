import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  HabitEntry, Task, Client, Lead, Book, BookNote,
  FinanceEntry, QuitEntry, RelapseLog, ContentPost, JournalEntry, AIInsight
} from '@/types'

interface AppState {
  // ── Habits ──
  habitEntries: HabitEntry[]
  setHabit: (date: string, key: keyof Omit<HabitEntry, 'date'>, value: boolean) => void
  getTodayHabits: () => HabitEntry

  // ── Tasks ──
  tasks: Task[]
  addTask: (task: Task) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void

  // ── Clients ──
  clients: Client[]
  addClient: (client: Client) => void
  updateClient: (id: string, updates: Partial<Client>) => void
  deleteClient: (id: string) => void

  // ── Leads ──
  leads: Lead[]
  addLead: (lead: Lead) => void
  updateLead: (id: string, updates: Partial<Lead>) => void
  deleteLead: (id: string) => void

  // ── Books ──
  books: Book[]
  bookNotes: BookNote[]
  updateBook: (id: string, updates: Partial<Book>) => void
  addBookNote: (note: BookNote) => void
  deleteBookNote: (id: string) => void

  // ── Finance ──
  financeEntries: FinanceEntry[]
  addFinanceEntry: (entry: FinanceEntry) => void
  deleteFinanceEntry: (id: string) => void

  // ── Quit System ──
  quitEntries: QuitEntry[]
  relapseLogs: RelapseLog[]
  quitStartDate: string
  setQuitEntry: (entry: QuitEntry) => void
  addRelapseLog: (log: RelapseLog) => void

  // ── Content ──
  contentPosts: ContentPost[]
  addContentPost: (post: ContentPost) => void
  updateContentPost: (id: string, updates: Partial<ContentPost>) => void
  deleteContentPost: (id: string) => void

  // ── Journal / AI ──
  journalEntries: JournalEntry[]
  aiInsights: AIInsight[]
  addJournalEntry: (entry: JournalEntry) => void
  setAIInsight: (insight: AIInsight) => void
  latestInsight: AIInsight | null
}

const DEFAULT_BOOKS: Book[] = [
  { id: 'b1', title: 'Atomic Habits', author: 'James Clear', totalPages: 320, pagesRead: 0, color: '#3B82F6', coverEmoji: '⚛️' },
  { id: 'b2', title: 'The Diary of a CEO', author: 'Steven Bartlett', totalPages: 400, pagesRead: 0, color: '#8B5CF6', coverEmoji: '📓' },
  { id: 'b3', title: 'Finish What You Started', author: 'Peter Hollins', totalPages: 196, pagesRead: 0, color: '#10B981', coverEmoji: '🏁' },
  { id: 'b4', title: 'The Richest Man in Babylon', author: 'George S. Clason', totalPages: 160, pagesRead: 0, color: '#D4AF37', coverEmoji: '🏛️' },
]

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // ── Habits ──
      habitEntries: [],
      setHabit: (date, key, value) => {
        const entries = get().habitEntries
        const existing = entries.find(e => e.date === date)
        if (existing) {
          set({ habitEntries: entries.map(e => e.date === date ? { ...e, [key]: value } : e) })
        } else {
          const blank: HabitEntry = { date, work: false, gym: false, prayer: false, reading: false, noWeed: false }
          set({ habitEntries: [...entries, { ...blank, [key]: value }] })
        }
      },
      getTodayHabits: () => {
        const today = new Date().toISOString().split('T')[0]
        return get().habitEntries.find(e => e.date === today) || {
          date: today, work: false, gym: false, prayer: false, reading: false, noWeed: false
        }
      },

      // ── Tasks ──
      tasks: [],
      addTask: (task) => set(s => ({ tasks: [task, ...s.tasks] })),
      updateTask: (id, updates) => set(s => ({ tasks: s.tasks.map(t => t.id === id ? { ...t, ...updates } : t) })),
      deleteTask: (id) => set(s => ({ tasks: s.tasks.filter(t => t.id !== id) })),

      // ── Clients ──
      clients: [],
      addClient: (client) => set(s => ({ clients: [client, ...s.clients] })),
      updateClient: (id, updates) => set(s => ({ clients: s.clients.map(c => c.id === id ? { ...c, ...updates } : c) })),
      deleteClient: (id) => set(s => ({ clients: s.clients.filter(c => c.id !== id) })),

      // ── Leads ──
      leads: [],
      addLead: (lead) => set(s => ({ leads: [lead, ...s.leads] })),
      updateLead: (id, updates) => set(s => ({ leads: s.leads.map(l => l.id === id ? { ...l, ...updates } : l) })),
      deleteLead: (id) => set(s => ({ leads: s.leads.filter(l => l.id !== id) })),

      // ── Books ──
      books: DEFAULT_BOOKS,
      bookNotes: [],
      updateBook: (id, updates) => set(s => ({ books: s.books.map(b => b.id === id ? { ...b, ...updates } : b) })),
      addBookNote: (note) => set(s => ({ bookNotes: [note, ...s.bookNotes] })),
      deleteBookNote: (id) => set(s => ({ bookNotes: s.bookNotes.filter(n => n.id !== id) })),

      // ── Finance ──
      financeEntries: [],
      addFinanceEntry: (entry) => set(s => ({ financeEntries: [entry, ...s.financeEntries] })),
      deleteFinanceEntry: (id) => set(s => ({ financeEntries: s.financeEntries.filter(e => e.id !== id) })),

      // ── Quit ──
      quitEntries: [],
      relapseLogs: [],
      quitStartDate: new Date().toISOString().split('T')[0],
      setQuitEntry: (entry) => {
        const entries = get().quitEntries
        const existing = entries.find(e => e.date === entry.date)
        if (existing) {
          set({ quitEntries: entries.map(e => e.date === entry.date ? entry : e) })
        } else {
          set({ quitEntries: [entry, ...entries] })
        }
      },
      addRelapseLog: (log) => set(s => ({ relapseLogs: [log, ...s.relapseLogs] })),

      // ── Content ──
      contentPosts: [],
      addContentPost: (post) => set(s => ({ contentPosts: [post, ...s.contentPosts] })),
      updateContentPost: (id, updates) => set(s => ({ contentPosts: s.contentPosts.map(p => p.id === id ? { ...p, ...updates } : p) })),
      deleteContentPost: (id) => set(s => ({ contentPosts: s.contentPosts.filter(p => p.id !== id) })),

      // ── Journal / AI ──
      journalEntries: [],
      aiInsights: [],
      latestInsight: null,
      addJournalEntry: (entry) => set(s => ({ journalEntries: [entry, ...s.journalEntries] })),
      setAIInsight: (insight) => set(s => ({ latestInsight: insight, aiInsights: [insight, ...s.aiInsights] })),
    }),
    { name: 'darius-os-store' }
  )
)
