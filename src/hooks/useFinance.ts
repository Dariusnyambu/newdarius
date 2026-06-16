'use client'
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { DbFinanceEntry } from '@/lib/db.types'

export function useFinance(userId: string | null) {
  const [entries, setEntries] = useState<DbFinanceEntry[]>([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    if (!userId) return
    const { data } = await supabase
      .from('finance_entries')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false })
      .limit(200)
    setEntries(data || [])
    setLoading(false)
  }, [userId])

  useEffect(() => { fetch() }, [fetch])

  async function addEntry(entry: Omit<DbFinanceEntry, 'id' | 'user_id' | 'created_at'>) {
    if (!userId) return { error: 'Not authenticated' }
    const { error } = await supabase.from('finance_entries').insert({ ...entry, user_id: userId })
    if (!error) await fetch()
    return { error: error?.message || null }
  }

  async function deleteEntry(id: string) {
    await supabase.from('finance_entries').delete().eq('id', id)
    await fetch()
  }

  const totalIncome = entries.filter(e => e.type === 'income').reduce((s, e) => s + e.amount, 0)
  const totalExpense = entries.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0)
  const balance = totalIncome - totalExpense

  return { entries, loading, addEntry, deleteEntry, totalIncome, totalExpense, balance, refetch: fetch }
}
