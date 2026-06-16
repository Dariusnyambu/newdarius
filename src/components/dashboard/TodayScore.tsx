'use client'
import { Card } from '@/components/ui/Card'

interface TodayScoreProps {
  score: number
  habits: { work: boolean; gym: boolean; prayer: boolean; reading: boolean; noWeed: boolean }
}

export function TodayScore({ score, habits }: TodayScoreProps) {
  const radius = 54
  const circ = 2 * Math.PI * radius
  const offset = circ - (score / 100) * circ

  const color = score >= 80 ? '#10B981' : score >= 60 ? '#D4AF37' : score >= 40 ? '#F59E0B' : '#EF4444'
  const label = score >= 80 ? 'Crushing it 🔥' : score >= 60 ? 'Good progress 💪' : score >= 40 ? 'Keep going ⚡' : 'Start now 🚀'

  const habitList = [
    { key: 'work', label: 'Deep Work', emoji: '💼' },
    { key: 'gym', label: 'Gym', emoji: '🏋️' },
    { key: 'prayer', label: 'Prayer', emoji: '🕌' },
    { key: 'reading', label: 'Reading', emoji: '📚' },
    { key: 'noWeed', label: 'No Weed', emoji: '🚭' },
  ]

  return (
    <Card gold className="flex flex-col items-center text-center gap-4">
      {/* Ring */}
      <svg width={140} height={140} viewBox="0 0 140 140">
        <circle cx={70} cy={70} r={radius} fill="none" stroke="#1E1E2E" strokeWidth={10} />
        <circle
          cx={70} cy={70} r={radius} fill="none"
          stroke={color} strokeWidth={10}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 70 70)"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
        <text x={70} y={65} textAnchor="middle" fill="white" fontSize={28} fontWeight={700} fontFamily="Inter">{score}</text>
        <text x={70} y={82} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize={11} fontFamily="Inter">/ 100</text>
      </svg>

      <div>
        <div className="text-lg font-bold text-white">Today Score</div>
        <div className="text-xs text-white/40 mt-1">{label}</div>
      </div>

      {/* Mini habit dots */}
      <div className="flex gap-3 flex-wrap justify-center">
        {habitList.map(h => (
          <div key={h.key} className="flex flex-col items-center gap-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all ${
              habits[h.key as keyof typeof habits]
                ? 'bg-gold/20 border border-gold/40'
                : 'bg-dark-border border border-dark-border opacity-40'
            }`}>
              {h.emoji}
            </div>
            <span className="text-[9px] text-white/30">{h.label}</span>
          </div>
        ))}
      </div>
    </Card>
  )
}
