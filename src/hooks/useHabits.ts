'use client'
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { DbHabitEntry } from '@/lib/db.types'

type HabitKey = 'work' | 'gym' | 'prayer' | 'reading' | 'no_weed'

export function useHabits(userId: string | null) {
  const [entries, setEntries] = useState<DbHabitEntry[]>([])
  const [loading, setLoading] = useState(true)

  const fetchEntries = useCallback(async () => {
    if (!userId) return
    const { data } = await supabase
      .from('habit_entries')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false })
      .limit(60)
    setEntries(data || [])
    setLoading(false)
  }, [userId])

  useEffect(() => { fetchEntries() }, [fetchEntries])

  function getTodayEntry(date: string): DbHabitEntry {
    return entries.find(e => e.date === date) || {
      id: '', user_id: userId || '', date,
      work: false, gym: false, prayer: false, reading: false, no_weed: false,
      created_at: '', updated_at: ''
    }
  }

  async function setHabit(date: string, key: HabitKey, value: boolean) {
    if (!userId) return
    const existing = entries.find(e => e.date === date)
    const payload = {
      user_id: userId,
      date,
      [key]: value,
      updated_at: new Date().toISOString(),
    }

    if (existing) {
      await supabase.from('habit_entries')
        .update({ [key]: value, updated_at: new Date().toISOString() })
        .eq('user_id', userId).eq('date', date)
    } else {
      await supabase.from('habit_entries').upsert(
        { work: false, gym: false, prayer: false, reading: false, no_weed: false, ...payload },
        { onConflict: 'user_id,date' }
      )
    }
    await fetchEntries()
  }

  function getScore(date: string): number {
    const e = getTodayEntry(date)
    const vals = [e.work, e.gym, e.prayer, e.reading, e.no_weed]
    return Math.round((vals.filter(Boolean).length / 5) * 100)
  }

  function getLast7(today: string) {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today); d.setDate(d.getDate() - (6 - i))
      const ds = d.toISOString().split('T')[0]
      return { date: ds, label: d.toLocaleDateString('en-KE', { weekday: 'short' }), entry: entries.find(e => e.date === ds) }
    })
  }

  return { entries, loading, getTodayEntry, setHabit, getScore, getLast7, refetch: fetchEntries }
}
