'use client'
import { useState } from 'react'
import { BookOpen, Trash2, ChevronDown, ChevronUp, Calendar, Target, Flame, PenLine, AlertCircle, RefreshCw } from 'lucide-react'
import { useBooks } from '@/hooks/useBooks'
import { useAuth } from '@/components/AuthProvider'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Progress } from '@/components/ui/Progress'

const NOTE_TYPES = [
  { key: 'highlight', label: '✏️ Highlight', desc: 'Key quote or passage' },
  { key: 'note',      label: '💡 Note',      desc: 'Your own thought' },
  { key: 'question',  label: '❓ Question',  desc: 'Something to explore' },
  { key: 'action',    label: '⚡ Action',    desc: 'Something to do' },
] as const

function today() { return new Date().toISOString().split('T')[0] }
function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-KE', { weekday: 'short', month: 'short', day: 'numeric' })
}

export default function BooksPage() {
  const { user } = useAuth()
  const {
    books, bookNotes, loading, error, refetch,
    logReadingSession, addNote, deleteNote,
    getBookLogs, getTodayLog, getReadingStreak, getWeeklyPagesTotal,
  } = useBooks(user?.id || null)

  const [selectedId, setSelectedId]     = useState<string | null>(null)
  const [logModal, setLogModal]         = useState(false)
  const [noteModal, setNoteModal]       = useState(false)
  const [saving, setSaving]             = useState(false)
  const [showHistory, setShowHistory]   = useState(true)

  const [logForm, setLogForm] = useState({
    date: today(),
    pagesReached: '',
    summary: '',
    reflection: '',
  })
  const [noteForm, setNoteForm] = useState({
    noteText: '',
    pageNumber: '',
    noteType: 'highlight' as typeof NOTE_TYPES[number]['key'],
  })

  const activeBook  = books.find(b => b.book_id === selectedId)
  const activeNotes = bookNotes.filter(n => n.book_id === selectedId)
  const activeLogs  = selectedId ? getBookLogs(selectedId) : []
  const todayLog    = selectedId ? getTodayLog(selectedId, today()) : null

  async function submitLog() {
    if (!selectedId || !logForm.pagesReached) return
    setSaving(true)
    const { error: err } = await logReadingSession({
      bookId: selectedId,
      date: logForm.date,
      pagesReached: parseInt(logForm.pagesReached),
      summary: logForm.summary,
      reflection: logForm.reflection,
    })
    setSaving(false)
    if (!err) {
      setLogModal(false)
      setLogForm({ date: today(), pagesReached: '', summary: '', reflection: '' })
    }
  }

  async function submitNote() {
    if (!selectedId || !noteForm.noteText.trim()) return
    setSaving(true)
    await addNote({
      bookId: selectedId,
      noteText: noteForm.noteText,
      pageNumber: noteForm.pageNumber ? parseInt(noteForm.pageNumber) : undefined,
      noteType: noteForm.noteType,
    })
    setSaving(false)
    setNoteModal(false)
    setNoteForm({ noteText: '', pageNumber: '', noteType: 'highlight' })
  }

  // ── Loading state ──────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-white/30">
        <BookOpen size={32} className="text-gold/40 animate-pulse" />
        <p className="text-sm">Loading your books from Supabase...</p>
      </div>
    )
  }

  // ── Error state ────────────────────────────────────────────
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4 text-white/50">
        <AlertCircle size={32} className="text-red-400" />
        <div className="text-center">
          <p className="text-sm font-medium text-red-400 mb-1">Failed to load books</p>
          <p className="text-xs text-white/30 max-w-xs">{error}</p>
        </div>
        <Button variant="outline" size="sm" onClick={refetch}>
          <RefreshCw size={13} /> Try Again
        </Button>
        <p className="text-[10px] text-white/20 text-center max-w-xs">
          Make sure your Supabase URL and anon key are set in <code>.env.local</code>
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Books 📚</h1>
        <p className="text-white/40 text-sm mt-1">Track every page · build the reading habit</p>
      </div>

      {/* Global stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Reading Streak',  value: `${getReadingStreak()} days`, color: '#D4AF37', emoji: '🔥' },
          { label: 'Pages This Week', value: `${getWeeklyPagesTotal()}`,    color: '#10B981', emoji: '📖' },
          { label: 'Books Started',   value: `${books.filter(b => b.pages_read > 0).length}/4`, color: '#3B82F6', emoji: '✅' },
          { label: 'Books Finished',  value: `${books.filter(b => b.pct_complete >= 100).length}/4`, color: '#8B5CF6', emoji: '🏆' },
        ].map(s => (
          <Card key={s.label}>
            <div className="text-xl mb-1">{s.emoji}</div>
            <div className="text-xl font-bold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[10px] text-white/30 mt-0.5">{s.label}</div>
          </Card>
        ))}
      </div>

      {/* Book cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {books.map(book => {
          const pct = Number(book.pct_complete) || 0
          const isSelected = selectedId === book.book_id
          const bookTodayLog = getTodayLog(book.book_id, today())

          return (
            <button
              key={book.book_id}
              onClick={() => setSelectedId(isSelected ? null : book.book_id)}
              className={`text-left rounded-2xl border p-5 transition-all w-full ${
                isSelected ? 'border-gold/40 bg-gold/5 shadow-gold' : 'border-dark-border bg-dark-card hover:border-white/10'
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Cover */}
                <div
                  className="w-14 h-[72px] rounded-xl flex items-center justify-center text-3xl shrink-0"
                  style={{ background: `${book.color}18`, border: `1px solid ${book.color}30` }}
                >
                  {book.cover_emoji}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-white text-sm leading-tight">{book.title}</div>
                  <div className="text-xs text-white/40 mt-0.5">{book.author}</div>

                  <div className="flex items-center justify-between mt-3 mb-1.5">
                    <span className="text-[10px] text-white/30">
                      Page <strong className="text-white/60">{book.pages_read}</strong> of {book.total_pages}
                    </span>
                    <span className="text-[10px] font-bold" style={{ color: book.color }}>{pct}%</span>
                  </div>
                  <Progress value={pct} color={book.color} height="5px" />

                  <div className="flex gap-3 mt-2 flex-wrap">
                    <span className="text-[10px] text-white/25">{book.total_sessions} sessions</span>
                    {book.last_read_date && (
                      <span className="text-[10px] text-white/25">Last: {formatDate(book.last_read_date)}</span>
                    )}
                    {pct >= 100 && <span className="text-[10px] text-green-400 font-semibold">✓ Finished!</span>}
                    {bookTodayLog && (
                      <span className="text-[10px] text-gold font-semibold flex items-center gap-0.5">
                        <Flame size={9} /> Read today
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-white/20 shrink-0 mt-1">
                  {isSelected ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Book detail panel */}
      {activeBook && (
        <Card className="animate-slide-up">
          <CardHeader>
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-lg shrink-0">{activeBook.cover_emoji}</span>
              <CardTitle className="truncate">{activeBook.title}</CardTitle>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button size="sm" variant="outline" onClick={() => setNoteModal(true)}>
                <PenLine size={13} /> Note
              </Button>
              <Button size="sm" onClick={() => {
                setLogForm(f => ({
                  ...f,
                  date: today(),
                  pagesReached: activeBook.pages_read > 0 ? activeBook.pages_read.toString() : '',
                }))
                setLogModal(true)
              }}>
                <Target size={13} /> Log Session
              </Button>
            </div>
          </CardHeader>

          {/* Today's session banner */}
          {todayLog && (
            <div className="mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center gap-2 text-xs text-green-400">
              <Flame size={13} />
              Today: reached page <strong>{todayLog.pages_reached}</strong>
              {(todayLog.pages_read_today || 0) > 0 && ` (+${todayLog.pages_read_today} pages read)`}
              {todayLog.summary && <span className="text-green-400/60 ml-1">· {todayLog.summary}</span>}
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-dark-muted border border-dark-border rounded-xl w-fit mb-4">
            <button onClick={() => setShowHistory(true)}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${showHistory ? 'bg-gold text-black' : 'text-white/40 hover:text-white'}`}>
              History ({activeLogs.length})
            </button>
            <button onClick={() => setShowHistory(false)}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${!showHistory ? 'bg-gold text-black' : 'text-white/40 hover:text-white'}`}>
              Notes ({activeNotes.length})
            </button>
          </div>

          {/* Reading history */}
          {showHistory && (
            <div className="space-y-2">
              {activeLogs.length === 0 ? (
                <div className="text-white/20 text-sm text-center py-10 flex flex-col items-center gap-2">
                  <BookOpen size={28} className="text-gold/20" />
                  No sessions yet. Hit <strong className="text-gold">Log Session</strong> to start tracking.
                </div>
              ) : activeLogs.map(log => (
                <div key={log.id} className="p-4 bg-dark-muted border border-dark-border rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Calendar size={12} className="text-gold" />
                      <span className="text-xs font-semibold text-white">{formatDate(log.date)}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {(log.pages_read_today || 0) > 0 && (
                        <span className="text-[10px] font-bold text-green-400">+{log.pages_read_today} pages</span>
                      )}
                      <span className="text-[10px] text-white/30">reached p.{log.pages_reached}</span>
                    </div>
                  </div>
                  {log.summary && (
                    <p className="text-xs text-white/50 mb-1 leading-relaxed">
                      <span className="text-white/20">📖 </span>{log.summary}
                    </p>
                  )}
                  {log.reflection && (
                    <p className="text-xs text-white/50 leading-relaxed">
                      <span className="text-white/20">💡 </span>{log.reflection}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Notes */}
          {!showHistory && (
            <div className="space-y-2">
              {activeNotes.length === 0 ? (
                <div className="text-white/20 text-sm text-center py-10 flex flex-col items-center gap-2">
                  <PenLine size={28} className="text-gold/20" />
                  No notes yet. Add highlights, thoughts, or action items.
                </div>
              ) : activeNotes.map(note => {
                const typeInfo = NOTE_TYPES.find(t => t.key === note.note_type)
                return (
                  <div key={note.id} className="flex items-start gap-3 p-3 bg-dark-muted rounded-xl group">
                    <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5">
                      <span className="text-sm">{typeInfo?.label.split(' ')[0]}</span>
                      {note.page_number && (
                        <span className="text-[9px] text-gold bg-gold/10 px-1.5 py-0.5 rounded font-mono">
                          p.{note.page_number}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-white/70 flex-1 leading-relaxed">{note.note_text}</p>
                    <button onClick={() => deleteNote(note.id)}
                      className="opacity-0 group-hover:opacity-100 text-red-400/60 hover:text-red-400 transition-all">
                      <Trash2 size={13} />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      )}

      {/* LOG SESSION MODAL */}
      <Modal open={logModal} onClose={() => setLogModal(false)} title={`📖 Log Reading — ${activeBook?.title}`}>
        <div className="space-y-5">
          {activeBook && (
            <div className="flex items-center justify-between p-3 bg-dark-muted rounded-xl">
              <span className="text-xs text-white/40">Currently at page</span>
              <span className="text-gold font-bold text-2xl">{activeBook.pages_read}</span>
              <span className="text-xs text-white/40">of {activeBook.total_pages}</span>
            </div>
          )}

          <div>
            <label className="text-xs text-white/40 mb-1.5 block">Session Date</label>
            <input type="date" value={logForm.date}
              onChange={e => setLogForm(f => ({ ...f, date: e.target.value }))}
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40" />
          </div>

          <div>
            <label className="text-xs text-white/40 mb-1.5 block">
              Page I reached <span className="text-gold">*</span>
            </label>
            <input
              type="number"
              value={logForm.pagesReached}
              onChange={e => setLogForm(f => ({ ...f, pagesReached: e.target.value }))}
              min={1}
              max={activeBook?.total_pages}
              placeholder={`e.g. ${(activeBook?.pages_read || 0) + 15}`}
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-3 text-white outline-none focus:border-gold/40 text-xl font-bold"
              autoFocus
            />
            {logForm.pagesReached && activeBook && parseInt(logForm.pagesReached) > activeBook.pages_read && (
              <p className="text-[11px] text-green-400 mt-1.5 ml-1">
                ✅ +{parseInt(logForm.pagesReached) - activeBook.pages_read} pages today ·{' '}
                {Math.round((parseInt(logForm.pagesReached) / activeBook.total_pages) * 100)}% complete
              </p>
            )}
          </div>

          <div>
            <label className="text-xs text-white/40 mb-1.5 block">What did I read about? <span className="text-white/20">(optional)</span></label>
            <textarea
              value={logForm.summary}
              onChange={e => setLogForm(f => ({ ...f, summary: e.target.value }))}
              rows={2}
              placeholder="e.g. Chapter 3 — the 2-minute rule and habit stacking..."
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40 resize-none"
            />
          </div>

          <div>
            <label className="text-xs text-white/40 mb-1.5 block">What did I learn today? <span className="text-white/20">(optional)</span></label>
            <textarea
              value={logForm.reflection}
              onChange={e => setLogForm(f => ({ ...f, reflection: e.target.value }))}
              rows={3}
              placeholder="e.g. Small habits compound over time — identity shapes behaviour..."
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40 resize-none"
            />
          </div>

          <Button className="w-full" onClick={submitLog} disabled={saving || !logForm.pagesReached}>
            {saving ? 'Saving...' : '✅ Save Reading Session'}
          </Button>
        </div>
      </Modal>

      {/* ADD NOTE MODAL */}
      <Modal open={noteModal} onClose={() => setNoteModal(false)} title={`🖊️ Add Note — ${activeBook?.title}`}>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-white/40 mb-2 block">Type</label>
            <div className="grid grid-cols-2 gap-2">
              {NOTE_TYPES.map(t => (
                <button key={t.key} onClick={() => setNoteForm(f => ({ ...f, noteType: t.key }))}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    noteForm.noteType === t.key ? 'border-gold/40 bg-gold/10' : 'border-dark-border hover:border-white/10'
                  }`}>
                  <div className="text-sm">{t.label}</div>
                  <div className="text-[10px] text-white/30 mt-0.5">{t.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-white/40 mb-1.5 block">Page <span className="text-white/20">(optional)</span></label>
            <input type="number" value={noteForm.pageNumber}
              onChange={e => setNoteForm(f => ({ ...f, pageNumber: e.target.value }))}
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40"
              placeholder="e.g. 47" />
          </div>

          <div>
            <label className="text-xs text-white/40 mb-1.5 block">Note <span className="text-gold">*</span></label>
            <textarea value={noteForm.noteText}
              onChange={e => setNoteForm(f => ({ ...f, noteText: e.target.value }))}
              rows={4}
              placeholder="Write your insight, quote, or action item..."
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40 resize-none"
              autoFocus
            />
          </div>

          <Button className="w-full" onClick={submitNote} disabled={saving || !noteForm.noteText.trim()}>
            {saving ? 'Saving...' : 'Save Note'}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
