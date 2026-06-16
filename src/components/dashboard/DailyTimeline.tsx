'use client'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Clock } from 'lucide-react'

const SCHEDULE = [
  { time: '06:00', end: '09:00', label: 'Morning Deep Work', emoji: '💼', color: '#3B82F6' },
  { time: '09:00', end: '12:00', label: 'Client Work + Leads', emoji: '👥', color: '#8B5CF6' },
  { time: '12:00', end: '13:00', label: 'Lunch Break', emoji: '🍽️', color: '#374151' },
  { time: '13:00', end: '17:00', label: 'Afternoon Focus', emoji: '⚡', color: '#3B82F6' },
  { time: '17:00', end: '18:00', label: 'Wind Down + Review', emoji: '📋', color: '#374151' },
  { time: '18:00', end: '19:00', label: 'Prayer Block 🕌', emoji: '🕌', color: '#D4AF37' },
  { time: '19:00', end: '20:00', label: 'Gym Session', emoji: '🏋️', color: '#10B981' },
  { time: '20:00', end: '22:00', label: 'Reading + Reflection', emoji: '📚', color: '#8B5CF6' },
  { time: '22:00', end: '23:00', label: 'Night Journal', emoji: '✍️', color: '#374151' },
]

function toMinutes(t: string) {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

export function DailyTimeline() {
  const now = new Date()
  const currentMinutes = now.getHours() * 60 + now.getMinutes()

  const activeIndex = SCHEDULE.findIndex(s =>
    currentMinutes >= toMinutes(s.time) && currentMinutes < toMinutes(s.end)
  )

  return (
    <Card className="col-span-2">
      <CardHeader>
        <CardTitle>Daily Schedule</CardTitle>
        <div className="flex items-center gap-1.5 text-xs text-white/40">
          <Clock size={12} />
          {now.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}
        </div>
      </CardHeader>

      <div className="space-y-2">
        {SCHEDULE.map((block, i) => {
          const isActive = i === activeIndex
          const isPast = currentMinutes > toMinutes(block.end)

          return (
            <div
              key={i}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                isActive ? 'bg-dark-muted border border-gold/20' : 'opacity-50 hover:opacity-70'
              }`}
            >
              <div className="text-[10px] text-white/30 w-10 shrink-0 font-mono">{block.time}</div>
              <div
                className="w-1 h-6 rounded-full shrink-0"
                style={{ background: isPast ? '#374151' : block.color }}
              />
              <div className="text-xs font-medium text-white/80 flex-1">{block.label}</div>
              {isActive && (
                <span className="text-[10px] font-semibold text-gold px-2 py-0.5 bg-gold/10 rounded-full animate-pulse">
                  NOW
                </span>
              )}
              {isPast && <span className="text-[10px] text-green-500">✓</span>}
            </div>
          )
        })}
      </div>
    </Card>
  )
}
