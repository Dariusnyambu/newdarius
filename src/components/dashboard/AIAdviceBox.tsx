'use client'
import { useState } from 'react'
import { Brain, RefreshCw, Sparkles } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { useAppStore } from '@/store/useAppStore'

export function AIAdviceBox() {
  const { latestInsight, setAIInsight, habitEntries, quitEntries, tasks } = useAppStore()
  const [loading, setLoading] = useState(false)

  async function generateInsight() {
    setLoading(true)
    try {
      const recentHabits = habitEntries.slice(0, 7)
      const pendingTasks = tasks.filter(t => t.status !== 'done').length
      const cleanDays = quitEntries.filter(e => e.clean).length

      const prompt = `You are the AI coach inside "New Darius OS" — a personal transformation system.
Analyze this user data and give sharp, honest, no-fluff advice:

Recent habit data (last ${recentHabits.length} days): ${JSON.stringify(recentHabits)}
Pending tasks: ${pendingTasks}
Clean days (no weed): ${cleanDays}

Respond ONLY with valid JSON (no markdown, no backticks):
{
  "wentWell": "one sentence max",
  "wentWrong": "one sentence max",
  "fixTomorrow": "one actionable sentence",
  "hardTruth": "one brutally honest sentence",
  "focusPriority": "one clear priority for today"
}`

      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-6',
          max_tokens: 1000,
          messages: [{ role: 'user', content: prompt }],
        }),
      })
      const data = await res.json()
      const text = data.content?.map((b: { type: string; text?: string }) => b.text || '').join('')
      const clean = text.replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(clean)
      setAIInsight({ ...parsed, generatedAt: new Date().toISOString() })
    } catch {
      setAIInsight({
        wentWell: 'You showed up today — that counts.',
        wentWrong: 'Consistency is still a work in progress.',
        fixTomorrow: 'Complete your full habit checklist before 9 PM.',
        hardTruth: 'Discipline is the only thing standing between you and your goals.',
        focusPriority: 'Deep work block first, everything else second.',
        generatedAt: new Date().toISOString(),
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card gold className="col-span-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Brain size={16} className="text-gold" />
          <span className="text-sm font-semibold text-white/80 uppercase tracking-wider">AI Coach</span>
        </div>
        <Button size="sm" variant="outline" onClick={generateInsight} disabled={loading}>
          {loading ? <RefreshCw size={13} className="animate-spin" /> : <Sparkles size={13} />}
          {loading ? 'Analyzing...' : 'Get Insight'}
        </Button>
      </div>

      {latestInsight ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { label: 'Went Well', value: latestInsight.wentWell, color: '#10B981', emoji: '✅' },
            { label: 'Went Wrong', value: latestInsight.wentWrong, color: '#EF4444', emoji: '⚠️' },
            { label: 'Fix Tomorrow', value: latestInsight.fixTomorrow, color: '#3B82F6', emoji: '🔧' },
            { label: 'Hard Truth', value: latestInsight.hardTruth, color: '#F59E0B', emoji: '💣' },
            { label: 'Focus Priority', value: latestInsight.focusPriority, color: '#D4AF37', emoji: '🎯' },
          ].map(item => (
            <div key={item.label} className="bg-dark-muted border border-dark-border rounded-xl p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: item.color }}>
                {item.emoji} {item.label}
              </div>
              <p className="text-xs text-white/70 leading-relaxed">{item.value}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 text-white/30 text-sm">
          <Sparkles size={24} className="mx-auto mb-2 text-gold/40" />
          Hit "Get Insight" — your AI coach is ready to analyse your day.
        </div>
      )}
    </Card>
  )
}
