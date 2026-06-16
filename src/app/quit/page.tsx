'use client'
import { useState } from 'react'
import { Cigarette, Zap, Plus, AlertTriangle } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { uid, today, formatDate, TRIGGERS } from '@/lib/utils'

const DISTRACTIONS = [
  { emoji: '💪', label: '20 Pushups', desc: 'Drop and do them NOW' },
  { emoji: '🚶', label: 'Go for a Walk', desc: '10 minutes outside, no phone' },
  { emoji: '🚿', label: 'Cold Shower', desc: 'Resets your entire nervous system' },
  { emoji: '⚡', label: 'Work Sprint', desc: '25-minute focused Pomodoro' },
  { emoji: '🕌', label: 'Pray', desc: 'Spiritual reset — go now' },
  { emoji: '📚', label: 'Read 5 Pages', desc: 'Pick up your book immediately' },
]

export default function QuitPage() {
  const { quitEntries, relapseLogs, quitStartDate, setQuitEntry, addRelapseLog } = useAppStore()
  const [cravingModal, setCravingModal] = useState(false)
  const [relapseModal, setRelapseModal] = useState(false)
  const [cravingLevel, setCravingLevel] = useState(5)
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>([])
  const [relapseTrigger, setRelapseTrigger] = useState('')
  const [relapseNotes, setRelapseNotes] = useState('')
  const [emergencyMode, setEmergencyMode] = useState(false)

  const todayStr = today()
  const todayEntry = quitEntries.find(e => e.date === todayStr)

  // Calculate clean days from start date
  const startDate = new Date(quitStartDate)
  const now = new Date()
  const totalDays = Math.floor((now.getTime() - startDate.getTime()) / 86400000)
  const relapseDates = new Set(relapseLogs.map(r => r.date.split('T')[0]))

  let cleanStreak = 0
  for (let i = 0; i <= totalDays; i++) {
    const d = new Date(now); d.setDate(d.getDate() - i)
    const ds = d.toISOString().split('T')[0]
    if (relapseDates.has(ds)) break
    cleanStreak++
  }

  const moneySaved = cleanStreak * 150
  const totalRelapsed = relapseLogs.length

  function markClean() {
    setQuitEntry({ date: todayStr, clean: true, cravingIntensity: 0, triggers: [] })
  }

  function saveCraving() {
    setQuitEntry({
      date: todayStr, clean: todayEntry?.clean ?? true,
      cravingIntensity: cravingLevel, triggers: selectedTriggers
    })
    setCravingModal(false)
    setSelectedTriggers([])
    setCravingLevel(5)
  }

  function saveRelapse() {
    addRelapseLog({ id: uid(), date: new Date().toISOString(), trigger: relapseTrigger, notes: relapseNotes, createdAt: new Date().toISOString() })
    setQuitEntry({ date: todayStr, clean: false, cravingIntensity: 10, triggers: [relapseTrigger] })
    setRelapseModal(false)
    setRelapseTrigger(''); setRelapseNotes('')
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Quit System 🚭</h1>
        <p className="text-white/40 text-sm mt-1">Non-judgmental. One day at a time.</p>
      </div>

      {/* Emergency button */}
      <button
        onClick={() => setEmergencyMode(true)}
        className="w-full py-5 rounded-2xl border-2 border-red-500/30 bg-red-500/5 text-red-400 font-bold text-lg hover:bg-red-500/10 hover:border-red-500/50 transition-all flex items-center justify-center gap-3"
      >
        <Zap size={24} className="animate-pulse" />
        🆘 CRAVING RIGHT NOW — HELP ME
      </button>

      {/* Emergency mode */}
      {emergencyMode && (
        <Card className="border-red-500/20 bg-red-500/5 animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <div className="text-red-400 font-bold flex items-center gap-2">
              <AlertTriangle size={16} /> Emergency Mode — Pick ONE action NOW
            </div>
            <button onClick={() => setEmergencyMode(false)} className="text-white/40 hover:text-white text-xs">✕ close</button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {DISTRACTIONS.map(d => (
              <button key={d.label} onClick={() => setEmergencyMode(false)}
                className="p-4 rounded-xl bg-dark-muted border border-dark-border hover:border-gold/30 hover:bg-gold/5 transition-all text-left group">
                <div className="text-2xl mb-2">{d.emoji}</div>
                <div className="text-sm font-semibold text-white group-hover:text-gold transition-colors">{d.label}</div>
                <div className="text-[10px] text-white/30 mt-1">{d.desc}</div>
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Clean Streak', value: `${cleanStreak}`, sub: 'days', color: '#10B981', emoji: '🔥' },
          { label: 'Money Saved', value: `KES ${moneySaved.toLocaleString()}`, sub: 'estimated', color: '#D4AF37', emoji: '💰' },
          { label: 'Total Days', value: `${totalDays}`, sub: 'on journey', color: '#3B82F6', emoji: '📅' },
          { label: 'Relapses', value: `${totalRelapsed}`, sub: 'logged', color: totalRelapsed === 0 ? '#10B981' : '#EF4444', emoji: totalRelapsed === 0 ? '✅' : '⚠️' },
        ].map(s => (
          <Card key={s.label}>
            <div className="text-2xl mb-2">{s.emoji}</div>
            <div className="text-xl font-bold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs text-white/40 mt-0.5">{s.label}</div>
            <div className="text-[10px] text-white/25">{s.sub}</div>
          </Card>
        ))}
      </div>

      {/* Today check-in */}
      <Card gold>
        <CardHeader><CardTitle>Today's Check-in</CardTitle></CardHeader>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button className="flex-1" onClick={markClean}>
            ✅ I'm Clean Today
          </Button>
          <Button variant="outline" className="flex-1" onClick={() => setCravingModal(true)}>
            😤 Log a Craving
          </Button>
          <Button variant="danger" className="flex-1" onClick={() => setRelapseModal(true)}>
            ⚠️ Log Relapse
          </Button>
        </div>
        {todayEntry && (
          <div className="mt-4 p-3 bg-dark-muted rounded-xl text-xs text-white/50">
            Today: {todayEntry.clean ? '✅ Clean' : '⚠️ Relapsed'} · Craving level: {todayEntry.cravingIntensity}/10
            {todayEntry.triggers.length > 0 && ` · Triggers: ${todayEntry.triggers.join(', ')}`}
          </div>
        )}
      </Card>

      {/* Relapse log */}
      {relapseLogs.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Relapse Log</CardTitle></CardHeader>
          <div className="space-y-2">
            {relapseLogs.slice(0, 10).map(log => (
              <div key={log.id} className="flex items-start gap-3 p-3 bg-dark-muted rounded-xl">
                <span className="text-orange-400 text-lg">⚠️</span>
                <div>
                  <div className="text-xs text-white/60 font-medium">{formatDate(log.date)}</div>
                  <div className="text-xs text-white/40 mt-0.5">Trigger: {log.trigger}</div>
                  {log.notes && <div className="text-xs text-white/30 mt-0.5">{log.notes}</div>}
                </div>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-white/20 mt-3 text-center">Every relapse is data, not failure. Learn from it.</p>
        </Card>
      )}

      {/* Craving modal */}
      <Modal open={cravingModal} onClose={() => setCravingModal(false)} title="Log a Craving">
        <div className="space-y-5">
          <div>
            <label className="text-xs text-white/40 mb-3 block">Craving Intensity: <span className="text-gold font-bold text-base">{cravingLevel}/10</span></label>
            <input type="range" min={1} max={10} value={cravingLevel} onChange={e => setCravingLevel(parseInt(e.target.value))}
              className="w-full accent-yellow-400" />
            <div className="flex justify-between text-[10px] text-white/20 mt-1"><span>Mild</span><span>Intense</span></div>
          </div>
          <div>
            <label className="text-xs text-white/40 mb-2 block">What triggered it?</label>
            <div className="flex flex-wrap gap-2">
              {TRIGGERS.map(t => (
                <button key={t} onClick={() => setSelectedTriggers(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all ${selectedTriggers.includes(t) ? 'bg-gold/20 border-gold/40 text-gold' : 'border-dark-border text-white/40 hover:text-white/60'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <Button className="w-full" onClick={saveCraving}>Save Craving Log</Button>
        </div>
      </Modal>

      {/* Relapse modal */}
      <Modal open={relapseModal} onClose={() => setRelapseModal(false)} title="Log Relapse — No Judgment">
        <p className="text-xs text-white/40 mb-4 leading-relaxed">This is a safe space. Logging relapses helps identify patterns. You're not a failure — you're learning.</p>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-white/40 mb-1.5 block">What triggered it?</label>
            <input value={relapseTrigger} onChange={e => setRelapseTrigger(e.target.value)}
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40"
              placeholder="Be honest with yourself..." />
          </div>
          <div>
            <label className="text-xs text-white/40 mb-1.5 block">Notes (optional)</label>
            <textarea value={relapseNotes} onChange={e => setRelapseNotes(e.target.value)}
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40 resize-none"
              rows={3} placeholder="How do you feel? What will you do differently?" />
          </div>
          <Button variant="danger" className="w-full" onClick={saveRelapse}>Log It — And Move Forward</Button>
        </div>
      </Modal>
    </div>
  )
}
