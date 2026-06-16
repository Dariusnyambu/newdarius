'use client'
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { DbQuitEntry } from '@/lib/db.types'

interface RelapseLog { id: string; trigger_reason: string; notes: string | null; created_at: string }

export function useQuit(userId: string | null) {
  const [entries, setEntries] = useState<DbQuitEntry[]>([])
  const [relapseLogs, setRelapseLogs] = useState<RelapseLog[]>([])
  const [quitStartDate, setQuitStartDateState] = useState<string>(new Date().toISOString().split('T')[0])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    if (!userId) return
    const [{ data: qData }, { data: rData }, { data: profile }] = await Promise.all([
      supabase.from('quit_entries').select('*').eq('user_id', userId).order('date', { ascending: false }),
      supabase.from('relapse_logs').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('profiles').select('quit_start_date').eq('id', userId).single(),
    ])
    setEntries(qData || [])
    setRelapseLogs(rData || [])
    if (profile?.quit_start_date) setQuitStartDateState(profile.quit_start_date)
    setLoading(false)
  }, [userId])

  useEffect(() => { fetch() }, [fetch])

  async function setQuitEntry(entry: Omit<DbQuitEntry, 'id' | 'user_id' | 'created_at' | 'updated_at'>) {
    if (!userId) return
    await supabase.from('quit_entries').upsert(
      { ...entry, user_id: userId, updated_at: new Date().toISOString() },
      { onConflict: 'user_id,date' }
    )
    await fetch()
  }

  async function addRelapseLog(trigger: string, notes?: string) {
    if (!userId) return
    await supabase.from('relapse_logs').insert({ user_id: userId, trigger_reason: trigger, notes: notes || null })
    // Reset quit start date
    const today = new Date().toISOString().split('T')[0]
    await supabase.from('profiles').update({ quit_start_date: today }).eq('id', userId)
    await fetch()
  }

  function getCleanStreak(): number {
    const relapseDates = new Set(relapseLogs.map(r => r.created_at.split('T')[0]))
    let streak = 0
    const cursor = new Date()
    for (let i = 0; i < 365; i++) {
      const ds = cursor.toISOString().split('T')[0]
      if (relapseDates.has(ds)) break
      const entry = entries.find(e => e.date === ds)
      if (!entry || entry.clean) { streak++; cursor.setDate(cursor.getDate() - 1) }
      else break
    }
    return streak
  }

  return { entries, relapseLogs, quitStartDate, loading, setQuitEntry, addRelapseLog, getCleanStreak, refetch: fetch }
}
