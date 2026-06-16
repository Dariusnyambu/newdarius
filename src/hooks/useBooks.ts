'use client'
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { DbReadingLog, DbBookNote } from '@/lib/db.types'

// Unified book shape (works from direct table, not view)
export interface BookWithProgress {
  book_id: string
  user_id: string
  title: string
  author: string
  total_pages: number
  pages_read: number
  color: string
  cover_emoji: string
  pct_complete: number
  total_sessions: number
  last_read_date: string | null
}

const DEFAULT_BOOKS = [
  { title: 'Atomic Habits', author: 'James Clear', total_pages: 320, color: '#3B82F6', cover_emoji: '⚛️' },
  { title: 'The Diary of a CEO', author: 'Steven Bartlett', total_pages: 400, color: '#8B5CF6', cover_emoji: '📓' },
  { title: 'Finish What You Started', author: 'Peter Hollins', total_pages: 196, color: '#10B981', cover_emoji: '🏁' },
  { title: 'The Richest Man in Babylon', author: 'George S. Clason', total_pages: 160, color: '#D4AF37', cover_emoji: '🏛️' },
]

export function useBooks(userId: string | null) {
  const [books, setBooks] = useState<BookWithProgress[]>([])
  const [readingLogs, setReadingLogs] = useState<DbReadingLog[]>([])
  const [weeklyReading, setWeeklyReading] = useState<DbReadingLog[]>([])
  const [bookNotes, setBookNotes] = useState<DbBookNote[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAll = useCallback(async () => {
    if (!userId) {
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      // 1. Fetch books directly from books table (not the view)
      const { data: booksData, error: bErr } = await supabase
        .from('books')
        .select('*')
        .eq('user_id', userId)
        .order('title')

      if (bErr) throw new Error(`Books: ${bErr.message}`)

      // If no books yet, seed them
      let rawBooks = booksData || []
      if (rawBooks.length === 0) {
        const inserts = DEFAULT_BOOKS.map(b => ({ ...b, user_id: userId }))
        const { data: seeded, error: sErr } = await supabase
          .from('books')
          .insert(inserts)
          .select()
        if (!sErr && seeded) rawBooks = seeded
      }

      // 2. Fetch all reading logs
      const { data: logsData, error: lErr } = await supabase
        .from('reading_logs')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false })

      if (lErr) throw new Error(`Logs: ${lErr.message}`)
      const logs = logsData || []
      setReadingLogs(logs)

      // 3. Weekly reading (last 7 days)
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
      const weeklyLogs = logs.filter(l => l.date >= sevenDaysAgo.toISOString().split('T')[0])
      setWeeklyReading(weeklyLogs)

      // 4. Build enriched books with progress from logs
      const enriched: BookWithProgress[] = rawBooks.map(b => {
        const bookLogs = logs.filter(l => l.book_id === b.id)
        const maxPage = bookLogs.length > 0
          ? Math.max(...bookLogs.map(l => l.pages_reached))
          : (b.pages_read || 0)
        const lastLog = bookLogs[0] // already sorted desc
        return {
          book_id: b.id,
          user_id: b.user_id,
          title: b.title,
          author: b.author,
          total_pages: b.total_pages,
          pages_read: maxPage,
          color: b.color,
          cover_emoji: b.cover_emoji,
          pct_complete: Math.round((maxPage / b.total_pages) * 100 * 10) / 10,
          total_sessions: bookLogs.length,
          last_read_date: lastLog?.date || null,
        }
      })
      setBooks(enriched)

      // 5. Fetch book notes
      const { data: notesData, error: nErr } = await supabase
        .from('book_notes')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (nErr) throw new Error(`Notes: ${nErr.message}`)
      setBookNotes(notesData || [])

    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => { fetchAll() }, [fetchAll])

  // ── Log a reading session ──────────────────────────────────
  async function logReadingSession(params: {
    bookId: string
    date: string
    pagesReached: number
    summary?: string
    reflection?: string
  }) {
    if (!userId) return { error: 'Not authenticated' }

    const logsForBook = readingLogs.filter(l => l.book_id === params.bookId)
    const previousMax = logsForBook.length > 0
      ? Math.max(...logsForBook.map(l => l.pages_reached))
      : 0
    const pagesReadToday = Math.max(0, params.pagesReached - previousMax)

    const { error: uErr } = await supabase
      .from('reading_logs')
      .upsert({
        user_id: userId,
        book_id: params.bookId,
        date: params.date,
        pages_reached: params.pagesReached,
        pages_read_today: pagesReadToday,
        summary: params.summary || null,
        reflection: params.reflection || null,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,book_id,date' })

    if (uErr) return { error: uErr.message }

    // Update book's pages_read
    await supabase
      .from('books')
      .update({ pages_read: params.pagesReached, updated_at: new Date().toISOString() })
      .eq('id', params.bookId)
      .eq('user_id', userId)

    // Auto-mark reading habit done
    await supabase
      .from('habit_entries')
      .upsert({
        user_id: userId,
        date: params.date,
        reading: true,
        work: false,
        gym: false,
        prayer: false,
        no_weed: false,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,date' })

    await fetchAll()
    return { error: null }
  }

  // ── Add note ────────────────────────────────────────────────
  async function addNote(params: {
    bookId: string
    noteText: string
    pageNumber?: number
    noteType: DbBookNote['note_type']
  }) {
    if (!userId) return { error: 'Not authenticated' }
    const { error } = await supabase.from('book_notes').insert({
      user_id: userId,
      book_id: params.bookId,
      note_text: params.noteText,
      page_number: params.pageNumber || null,
      note_type: params.noteType,
    })
    if (!error) await fetchAll()
    return { error: error?.message || null }
  }

  async function deleteNote(noteId: string) {
    await supabase.from('book_notes').delete().eq('id', noteId)
    await fetchAll()
  }

  function getBookLogs(bookId: string) {
    return readingLogs.filter(l => l.book_id === bookId).sort((a, b) => b.date.localeCompare(a.date))
  }

  function getTodayLog(bookId: string, date: string) {
    return readingLogs.find(l => l.book_id === bookId && l.date === date) || null
  }

  function getWeeklyPagesTotal() {
    return weeklyReading.reduce((s, r) => s + (r.pages_read_today || 0), 0)
  }

  function getReadingStreak() {
    const dates = new Set(readingLogs.filter(l => (l.pages_read_today || 0) > 0).map(l => l.date))
    let streak = 0
    const cursor = new Date()
    for (let i = 0; i < 365; i++) {
      const ds = cursor.toISOString().split('T')[0]
      if (dates.has(ds)) { streak++; cursor.setDate(cursor.getDate() - 1) }
      else if (i === 0) { cursor.setDate(cursor.getDate() - 1) }
      else break
    }
    return streak
  }

  // Weekly reading enriched with book title
  function getWeeklyWithTitles() {
    return weeklyReading.map(log => {
      const book = books.find(b => b.book_id === log.book_id)
      return { ...log, book_title: book?.title || 'Unknown' }
    })
  }

  return {
    books,
    readingLogs,
    weeklyReading: getWeeklyWithTitles(),
    bookNotes,
    loading,
    error,
    refetch: fetchAll,
    logReadingSession,
    addNote,
    deleteNote,
    getBookLogs,
    getTodayLog,
    getWeeklyPagesTotal,
    getReadingStreak,
  }
}
