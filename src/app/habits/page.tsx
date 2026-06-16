'use client'
import { useAppStore } from '@/store/useAppStore'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { today, getTodayScore } from '@/lib/utils'

const HABITS = [
  { key: 'work',    label: 'Deep Work',  emoji: '💼', desc: 'Focused work session completed' },
  { key: 'gym',     label: 'Gym',        emoji: '🏋️', desc: '7–8 PM workout done' },
  { key: 'prayer',  label: 'Prayer',     emoji: '🕌', desc: '6–7 PM prayer block completed' },
  { key: 'reading', label: 'Reading',    emoji: '📚', desc: 'Read from a book today' },
  { key: 'noWeed',  label: 'No Weed',   emoji: '🚭', desc: 'Stayed clean today' },
] as const

export default function HabitsPage() {
  const { setHabit, getTodayHabits, habitEntries } = useAppStore()
  const todayStr = today()
  const habits = getTodayHabits()
  const score = getTodayScore(habits)

  // Last 7 days
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i))
    const dateStr = d.toISOString().split('T')[0]
    const entry = habitEntries.find(e => e.date === dateStr)
    return { dateStr, label: d.toLocaleDateString('en-KE', { weekday: 'short' }), entry }
  })

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Habit Tracker</h1>
        <p className="text-white/40 text-sm mt-1">5 core habits — check them off as you complete them</p>
      </div>

      {/* Today's checklist */}
      <Card gold>
        <CardHeader>
          <CardTitle>Today's Habits</CardTitle>
          <span className="text-gold font-bold text-lg">{score}%</span>
        </CardHeader>
        <div className="space-y-3">
          {HABITS.map(h => {
            const checked = habits[h.key]
            return (
              <button
                key={h.key}
                onClick={() => setHabit(todayStr, h.key, !checked)}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all text-left ${
                  checked
                    ? 'bg-gold/10 border-gold/30'
                    : 'bg-dark-muted border-dark-border hover:border-gold/20'
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl shrink-0 transition-all ${
                  checked ? 'bg-gold/20' : 'bg-dark-border'
                }`}>
                  {h.emoji}
                </div>
                <div className="flex-1">
                  <div className={`font-semibold text-sm ${checked ? 'text-gold' : 'text-white/80'}`}>{h.label}</div>
                  <div className="text-xs text-white/30 mt-0.5">{h.desc}</div>
                </div>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                  checked ? 'bg-gold border-gold' : 'border-dark-border'
                }`}>
                  {checked && <span className="text-black text-xs font-bold">✓</span>}
                </div>
              </button>
            )
          })}
        </div>
      </Card>

      {/* 7-day streak grid */}
      <Card>
        <CardHeader>
          <CardTitle>Last 7 Days</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr>
                <td className="pb-3 text-white/30 pr-4">Habit</td>
                {last7.map(d => (
                  <td key={d.dateStr} className="pb-3 text-center text-white/30 px-2 min-w-[40px]">
                    {d.label}
                  </td>
                ))}
              </tr>
            </thead>
            <tbody className="space-y-1">
              {HABITS.map(h => (
                <tr key={h.key}>
                  <td className="py-1.5 text-white/60 pr-4 flex items-center gap-2">
                    <span>{h.emoji}</span>{h.label}
                  </td>
                  {last7.map(d => {
                    const done = d.entry?.[h.key]
                    return (
                      <td key={d.dateStr} className="py-1.5 text-center px-2">
                        <div className={`w-6 h-6 rounded-md mx-auto flex items-center justify-center text-[10px] ${
                          done ? 'bg-gold/20 text-gold' : d.dateStr === todayStr ? 'bg-dark-border text-white/20' : 'bg-dark-border/50 text-white/10'
                        }`}>
                          {done ? '✓' : '·'}
                        </div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
