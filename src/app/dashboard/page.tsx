'use client'
import { useAppStore } from '@/store/useAppStore'
import { getGreeting, getTodayScore } from '@/lib/utils'
import { TodayScore } from '@/components/dashboard/TodayScore'
import { DailyTimeline } from '@/components/dashboard/DailyTimeline'
import { AIAdviceBox } from '@/components/dashboard/AIAdviceBox'
import { StatsRow } from '@/components/dashboard/StatsRow'

export default function DashboardPage() {
  const { getTodayHabits } = useAppStore()
  const habits = getTodayHabits()
  const score = getTodayScore(habits)
  const today = new Date().toLocaleDateString('en-KE', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <div className="text-white/40 text-sm">{today}</div>
        <h1 className="text-2xl font-bold text-white mt-1">
          {getGreeting()}, <span className="text-gold font-playfair">Darius</span> 👑
        </h1>
        <p className="text-white/30 text-sm mt-1">Your AI Life OS is tracking everything. Stay disciplined.</p>
      </div>

      {/* Stats */}
      <StatsRow />

      {/* Score + Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <TodayScore score={score} habits={habits} />
        <DailyTimeline />
      </div>

      {/* AI Advice */}
      <AIAdviceBox />
    </div>
  )
}
