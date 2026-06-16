'use client'
import { TrendingUp, CheckSquare, DollarSign, Cigarette } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { useAppStore } from '@/store/useAppStore'
import { formatCurrency } from '@/lib/utils'

export function StatsRow() {
  const { tasks, financeEntries, quitEntries, quitStartDate } = useAppStore()

  const today = new Date().toISOString().split('T')[0]
  const doneTasks = tasks.filter(t => t.status === 'done').length
  const pendingTasks = tasks.filter(t => t.status !== 'done').length

  const todayIncome = financeEntries
    .filter(e => e.date === today && e.type === 'income')
    .reduce((s, e) => s + e.amount, 0)

  const cleanDays = (() => {
    const start = new Date(quitStartDate)
    const now = new Date()
    let days = Math.floor((now.getTime() - start.getTime()) / 86400000)
    // Check for any relapses
    const relapseAfterStart = quitEntries.some(e => !e.clean && e.date >= quitStartDate)
    if (relapseAfterStart) {
      // Find last clean streak
      const sorted = [...quitEntries].sort((a, b) => b.date.localeCompare(a.date))
      days = 0
      for (const e of sorted) { if (e.clean) days++; else break }
    }
    return days
  })()

  const moneySaved = cleanDays * 150 // KES 150/day assumed

  const stats = [
    {
      label: 'Tasks Done', value: doneTasks.toString(), sub: `${pendingTasks} pending`,
      icon: CheckSquare, color: '#3B82F6'
    },
    {
      label: 'Income Today', value: formatCurrency(todayIncome), sub: 'logged today',
      icon: DollarSign, color: '#10B981'
    },
    {
      label: 'Days Clean', value: cleanDays.toString(), sub: `KES ${moneySaved.toLocaleString()} saved`,
      icon: Cigarette, color: '#D4AF37'
    },
    {
      label: 'Productivity', value: `${Math.round((doneTasks / Math.max(doneTasks + pendingTasks, 1)) * 100)}%`,
      sub: 'task completion',
      icon: TrendingUp, color: '#8B5CF6'
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map(s => (
        <Card key={s.label}>
          <div className="flex items-start justify-between mb-3">
            <div className="p-2 rounded-xl" style={{ background: `${s.color}18` }}>
              <s.icon size={16} style={{ color: s.color }} />
            </div>
          </div>
          <div className="text-2xl font-bold text-white mb-0.5">{s.value}</div>
          <div className="text-xs text-white/40">{s.label}</div>
          <div className="text-[10px] text-white/25 mt-0.5">{s.sub}</div>
        </Card>
      ))}
    </div>
  )
}
