'use client'
import { useState } from 'react'
import { Plus, Trash2, TrendingUp, TrendingDown, DollarSign } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { uid, formatCurrency, today } from '@/lib/utils'
import type { FinanceCategory } from '@/types'

const CATEGORIES: FinanceCategory[] = ['income', 'food', 'transport', 'business', 'personal', 'savings']
const CAT_COLORS: Record<FinanceCategory, string> = {
  income: '#10B981', food: '#F59E0B', transport: '#3B82F6',
  business: '#8B5CF6', personal: '#EF4444', savings: '#D4AF37'
}
const CAT_EMOJI: Record<FinanceCategory, string> = {
  income: '💰', food: '🍽️', transport: '🚗', business: '💼', personal: '🛍️', savings: '🏦'
}

export default function FinancePage() {
  const { financeEntries, addFinanceEntry, deleteFinanceEntry } = useAppStore()
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ type: 'income' as 'income' | 'expense', amount: '', category: 'income' as FinanceCategory, description: '', date: today() })

  const totalIncome = financeEntries.filter(e => e.type === 'income').reduce((s, e) => s + e.amount, 0)
  const totalExpense = financeEntries.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0)
  const balance = totalIncome - totalExpense

  // Group by category for expenses
  const expenseByCategory = CATEGORIES.filter(c => c !== 'income').map(cat => ({
    cat,
    total: financeEntries.filter(e => e.type === 'expense' && e.category === cat).reduce((s, e) => s + e.amount, 0)
  })).filter(c => c.total > 0).sort((a, b) => b.total - a.total)

  function submit() {
    if (!form.amount || !form.description.trim()) return
    addFinanceEntry({
      id: uid(), type: form.type, amount: parseFloat(form.amount),
      category: form.category, description: form.description, date: form.date, createdAt: new Date().toISOString()
    })
    setForm({ type: 'income', amount: '', category: 'income', description: '', date: today() })
    setModal(false)
  }

  const recentEntries = [...financeEntries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 20)

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Finance</h1>
          <p className="text-white/40 text-sm mt-1">M-Pesa style income & expense tracker</p>
        </div>
        <Button onClick={() => setModal(true)}><Plus size={16} />Add Entry</Button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Income', value: formatCurrency(totalIncome), icon: TrendingUp, color: '#10B981' },
          { label: 'Total Expenses', value: formatCurrency(totalExpense), icon: TrendingDown, color: '#EF4444' },
          { label: 'Balance', value: formatCurrency(balance), icon: DollarSign, color: balance >= 0 ? '#D4AF37' : '#EF4444' },
        ].map(s => (
          <Card key={s.label} gold={s.label === 'Balance'}>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-xl" style={{ background: `${s.color}18` }}>
                <s.icon size={16} style={{ color: s.color }} />
              </div>
              <span className="text-xs text-white/40 uppercase tracking-wide">{s.label}</span>
            </div>
            <div className="text-xl font-bold" style={{ color: s.color }}>{s.value}</div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category breakdown */}
        {expenseByCategory.length > 0 && (
          <Card className="lg:col-span-1">
            <CardHeader><CardTitle>By Category</CardTitle></CardHeader>
            <div className="space-y-3">
              {expenseByCategory.map(({ cat, total }) => (
                <div key={cat}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-white/60 flex items-center gap-1.5">
                      {CAT_EMOJI[cat]} {cat}
                    </span>
                    <span className="text-xs font-semibold" style={{ color: CAT_COLORS[cat] }}>
                      {formatCurrency(total)}
                    </span>
                  </div>
                  <div className="w-full bg-dark-border rounded-full h-1.5">
                    <div className="h-full rounded-full" style={{ width: `${Math.min(100, (total / totalExpense) * 100)}%`, background: CAT_COLORS[cat] }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Recent entries */}
        <Card className={expenseByCategory.length > 0 ? 'lg:col-span-2' : 'lg:col-span-3'}>
          <CardHeader><CardTitle>Recent Transactions</CardTitle></CardHeader>
          {recentEntries.length === 0 ? (
            <div className="text-white/20 text-sm text-center py-8">No transactions yet. Add your first entry.</div>
          ) : (
            <div className="space-y-2">
              {recentEntries.map(entry => (
                <div key={entry.id} className="flex items-center gap-3 p-3 bg-dark-muted rounded-xl group">
                  <span className="text-lg shrink-0">{CAT_EMOJI[entry.category]}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white truncate">{entry.description}</div>
                    <div className="text-[10px] text-white/30">{entry.date} · {entry.category}</div>
                  </div>
                  <div className={`text-sm font-bold ${entry.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                    {entry.type === 'income' ? '+' : '-'}{formatCurrency(entry.amount)}
                  </div>
                  <button onClick={() => deleteFinanceEntry(entry.id)} className="opacity-0 group-hover:opacity-100 text-red-400/60 hover:text-red-400 transition-all ml-1">
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="Add Finance Entry">
        <div className="space-y-4">
          <div className="flex gap-2">
            {(['income', 'expense'] as const).map(t => (
              <button key={t} onClick={() => setForm(f => ({ ...f, type: t, category: t === 'income' ? 'income' : 'food' }))}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                  form.type === t ? (t === 'income' ? 'bg-green-500/20 border-green-500/40 text-green-400' : 'bg-red-500/20 border-red-500/40 text-red-400') : 'border-dark-border text-white/40 hover:text-white/60'
                }`}>{t === 'income' ? '💰 Income' : '💸 Expense'}</button>
            ))}
          </div>
          <div>
            <label className="text-xs text-white/40 mb-1.5 block">Amount (KES)</label>
            <input type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40" placeholder="0" />
          </div>
          <div>
            <label className="text-xs text-white/40 mb-1.5 block">Category</label>
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as FinanceCategory }))}
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40">
              {CATEGORIES.filter(c => form.type === 'income' ? c === 'income' : c !== 'income').map(c => (
                <option key={c} value={c}>{CAT_EMOJI[c]} {c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-white/40 mb-1.5 block">Description</label>
            <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40" placeholder="e.g. Royal Graphix client payment" />
          </div>
          <div>
            <label className="text-xs text-white/40 mb-1.5 block">Date</label>
            <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40" />
          </div>
          <Button className="w-full" onClick={submit}>Save Entry</Button>
        </div>
      </Modal>
    </div>
  )
}
