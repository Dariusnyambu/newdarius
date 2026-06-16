'use client'
import { useState, useRef, useEffect } from 'react'
import { Brain, Send, RefreshCw, Sparkles, BookOpen } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useHabits } from '@/hooks/useHabits'
import { useBooks } from '@/hooks/useBooks'
import { useQuit } from '@/hooks/useQuit'
import { useFinance } from '@/hooks/useFinance'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

interface Message { role: 'user' | 'assistant'; content: string }

const QUICK_PROMPTS = [
  '📊 Analyse my week — give me a full reality check',
  '📚 What reading insights should I apply to my life?',
  '🚭 I\'m craving right now — talk me through it',
  '💰 Review my finances and give me honest feedback',
  '🎯 What is my single most important focus today?',
  '💣 Give me the hard truth I need to hear',
  '📅 Help me plan tomorrow perfectly',
  '🏋️ I skipped gym — what do I do now?',
]

function today() { return new Date().toISOString().split('T')[0] }

export default function CoachPage() {
  const { user } = useAuth()
  const { getTodayEntry, getScore, entries: habitEntries } = useHabits(user?.id || null)
  const { books, weeklyReading, getReadingStreak, getWeeklyPagesTotal } = useBooks(user?.id || null)
  const { getCleanStreak, relapseLogs, entries: quitEntries } = useQuit(user?.id || null)
  const { totalIncome, totalExpense, balance } = useFinance(user?.id || null)

  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const todayHabits = getTodayEntry(today())
  const habitScore = getScore(today())
  const cleanDays = getCleanStreak()
  const readingStreak = getReadingStreak()
  const weeklyPages = getWeeklyPagesTotal()

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  function buildSystemPrompt() {
    // Recent habits (last 7 days)
    const last7Habits = habitEntries.slice(0, 7).map(e => ({
      date: e.date, work: e.work, gym: e.gym, prayer: e.prayer, reading: e.reading, noWeed: e.no_weed
    }))

    // Books progress
    const booksContext = books.map(b => ({
      title: b.title,
      pagesRead: b.pages_read,
      totalPages: b.total_pages,
      pct: b.pct_complete,
      sessions: b.total_sessions,
      lastRead: b.last_read_date,
    }))

    // Recent reading sessions with reflections
    const recentReading = weeklyReading.slice(0, 10).map(r => ({
      date: r.date,
      book: r.book_title,
      pagesRead: r.pages_read_today,
      summary: r.summary,
      reflection: r.reflection,
    }))

    // Quit data
    const recentQuit = quitEntries.slice(0, 14).map(e => ({
      date: e.date, clean: e.clean, craving: e.craving_intensity, triggers: e.triggers
    }))

    return `You are Darius's personal AI Life Coach inside "NEW DARIUS OS".

ABOUT DARIUS:
- CEO of Royal Graphix — web design & development agency, Nairobi Kenya
- Personal transformation journey: quitting weed, building discipline, reading 4 books, growing business
- Fixed daily schedule: Deep work → Client work → Prayer 6-7PM → Gym 7-8PM → Reading → Reflection

TODAY'S DATA (${today()}):
- Habit score: ${habitScore}/100
- Work done: ${todayHabits.work} | Gym: ${todayHabits.gym} | Prayer: ${todayHabits.prayer} | Reading: ${todayHabits.reading} | No weed: ${todayHabits.no_weed}

LAST 7 DAYS HABITS:
${JSON.stringify(last7Habits, null, 2)}

READING PROGRESS:
${booksContext.map(b => `- "${b.title}": page ${b.pagesRead}/${b.totalPages} (${b.pct}%) — ${b.sessions} sessions, last read: ${b.lastRead || 'never'}`).join('\n')}

Reading streak: ${readingStreak} days | Pages this week: ${weeklyPages}

RECENT READING SESSIONS & REFLECTIONS:
${recentReading.length > 0 
  ? recentReading.map(r => `[${r.date}] ${r.book} (+${r.pagesRead} pages)${r.summary ? ` | Covered: ${r.summary}` : ''}${r.reflection ? ` | Learned: ${r.reflection}` : ''}`).join('\n')
  : 'No reading sessions logged yet.'}

QUIT JOURNEY:
- Clean streak: ${cleanDays} days
- Relapses logged: ${relapseLogs.length}
- Recent entries: ${JSON.stringify(recentQuit.slice(0, 7))}

FINANCES:
- Total income logged: KES ${totalIncome.toLocaleString()}
- Total expenses: KES ${totalExpense.toLocaleString()}
- Balance: KES ${balance.toLocaleString()}

COACHING RULES:
1. Be BRUTALLY HONEST. No sugarcoating. No toxic positivity.
2. Reference his ACTUAL DATA — specific pages, specific habits, specific dates.
3. Connect reading insights to real life: if he read about habits, apply that.
4. Short, punchy sentences. High signal. Zero fluff.
5. Always end with ONE clear, immediate action step.
6. Tone: strict but caring coach who genuinely wants him to win.
7. Never be robotic — speak like a real mentor who knows him well.`
  }

  async function sendMessage(text?: string) {
    const userText = text || input.trim()
    if (!userText || loading) return
    setInput('')

    const newMessages: Message[] = [...messages, { role: 'user', content: userText }]
    setMessages(newMessages)
    setLoading(true)

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-6',
          max_tokens: 1000,
          system: buildSystemPrompt(),
          messages: newMessages.map(m => ({ role: m.role, content: m.content }))
        })
      })
      const data = await res.json()
      const reply = data.content?.map((b: { type: string; text?: string }) => b.text || '').join('') || 'Something went wrong.'
      setMessages(prev => [...prev, { role: 'assistant', content: reply }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Connection error. Try again.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">AI Coach 🧠</h1>
        <p className="text-white/40 text-sm mt-1">Knows your habits, reading, finances, and quit journey. No filter.</p>
      </div>

      {/* Live context cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Today Score', value: `${habitScore}%`, color: habitScore >= 60 ? '#10B981' : '#EF4444', emoji: '🎯' },
          { label: 'Clean Streak', value: `${cleanDays}d`, color: '#D4AF37', emoji: '🚭' },
          { label: 'Reading Streak', value: `${readingStreak}d`, color: '#3B82F6', emoji: '📚' },
          { label: 'Balance', value: `KES ${(balance/1000).toFixed(0)}k`, color: balance >= 0 ? '#10B981' : '#EF4444', emoji: '💰' },
        ].map(s => (
          <Card key={s.label} className="text-center py-3">
            <div className="text-lg mb-1">{s.emoji}</div>
            <div className="text-xl font-bold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[10px] text-white/30 mt-0.5">{s.label}</div>
          </Card>
        ))}
      </div>

      {/* Reading context preview */}
      {weeklyReading.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <BookOpen size={14} className="text-gold" />
              <CardTitle>Recent Reading (Coach Knows This)</CardTitle>
            </div>
          </CardHeader>
          <div className="space-y-2">
            {weeklyReading.slice(0, 3).map((r, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-dark-muted rounded-xl">
                <div className="text-[10px] text-gold shrink-0 mt-0.5">{r.date}</div>
                <div>
                  <div className="text-xs font-medium text-white">{r.book_title} <span className="text-green-400">+{r.pages_read_today}p</span></div>
                  {r.reflection && <p className="text-[10px] text-white/40 mt-0.5">💡 {r.reflection}</p>}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Quick prompts */}
      {messages.length === 0 && (
        <Card>
          <CardHeader><CardTitle>Ask Your Coach</CardTitle></CardHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {QUICK_PROMPTS.map(p => (
              <button key={p} onClick={() => sendMessage(p)}
                className="text-left p-3 rounded-xl bg-dark-muted border border-dark-border hover:border-gold/30 hover:bg-gold/5 transition-all text-xs text-white/60 hover:text-white">
                {p}
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Chat window */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Brain size={16} className="text-gold" />
            <CardTitle>Coach Chat</CardTitle>
          </div>
          {messages.length > 0 && (
            <button onClick={() => setMessages([])} className="text-xs text-white/30 hover:text-white/60">Clear</button>
          )}
        </CardHeader>

        <div className="min-h-[300px] max-h-[500px] overflow-y-auto space-y-4 mb-4 pr-1">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-white/20 text-sm">
              <Brain size={32} className="mb-3 text-gold/30" />
              <p>Your coach has your full data loaded.</p>
              <p className="text-xs mt-1 text-white/10">Books, habits, quit streak, finances — all live.</p>
            </div>
          ) : messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-full bg-gold/20 flex items-center justify-center text-gold mr-2 mt-1 shrink-0">
                  <Brain size={13} />
                </div>
              )}
              <div className={`max-w-[82%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-gold text-black font-medium rounded-br-sm'
                  : 'bg-dark-muted border border-dark-border text-white/80 rounded-bl-sm'
              }`}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="w-7 h-7 rounded-full bg-gold/20 flex items-center justify-center text-gold mr-2 shrink-0">
                <Brain size={13} />
              </div>
              <div className="bg-dark-muted border border-dark-border px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-2">
                <RefreshCw size={13} className="text-gold animate-spin" />
                <span className="text-xs text-white/40">Thinking...</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="flex gap-2 pt-4 border-t border-dark-border">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
            className="flex-1 bg-dark-muted border border-dark-border rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-gold/40 placeholder-white/20"
            placeholder="Ask anything — coach knows your full data..."
            disabled={loading}
          />
          <Button onClick={() => sendMessage()} disabled={loading || !input.trim()}>
            <Send size={15} />
          </Button>
        </div>
      </Card>
    </div>
  )
}
