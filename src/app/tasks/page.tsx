'use client'
import { useState } from 'react'
import { Plus, Trash2, GripVertical } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { uid, formatDate } from '@/lib/utils'
import type { Task, TaskStatus, TaskPriority } from '@/types'

const COLS: { key: TaskStatus; label: string; color: string }[] = [
  { key: 'todo',  label: '📋 To Do',  color: '#374151' },
  { key: 'doing', label: '⚡ Doing',  color: '#3B82F6' },
  { key: 'done',  label: '✅ Done',   color: '#10B981' },
]

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  low: '#374151', medium: '#F59E0B', high: '#EF4444'
}

export default function TasksPage() {
  const { tasks, addTask, updateTask, deleteTask } = useAppStore()
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium' as TaskPriority, dueDate: '' })

  function submit() {
    if (!form.title.trim()) return
    addTask({ id: uid(), ...form, status: 'todo', createdAt: new Date().toISOString() })
    setForm({ title: '', description: '', priority: 'medium', dueDate: '' })
    setModal(false)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Tasks</h1>
          <p className="text-white/40 text-sm mt-1">{tasks.filter(t => t.status !== 'done').length} pending · {tasks.filter(t => t.status === 'done').length} done</p>
        </div>
        <Button onClick={() => setModal(true)}><Plus size={16} />New Task</Button>
      </div>

      {/* Kanban */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {COLS.map(col => {
          const colTasks = tasks.filter(t => t.status === col.key)
          return (
            <div key={col.key}>
              <div className="flex items-center gap-2 mb-3 px-1">
                <div className="w-2 h-2 rounded-full" style={{ background: col.color }} />
                <span className="text-xs font-semibold text-white/60 uppercase tracking-wider">{col.label}</span>
                <span className="ml-auto text-xs text-white/30 bg-dark-border px-2 py-0.5 rounded-full">{colTasks.length}</span>
              </div>
              <div className="space-y-2 min-h-[120px]">
                {colTasks.map(task => (
                  <Card key={task.id} className="group relative">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="text-sm font-medium text-white mb-1">{task.title}</div>
                        {task.description && <p className="text-xs text-white/40 mb-2">{task.description}</p>}
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full border" style={{ color: PRIORITY_COLORS[task.priority], borderColor: `${PRIORITY_COLORS[task.priority]}40`, background: `${PRIORITY_COLORS[task.priority]}10` }}>
                            {task.priority}
                          </span>
                          {task.dueDate && <span className="text-[10px] text-white/30">{formatDate(task.dueDate)}</span>}
                        </div>
                      </div>
                      <button onClick={() => deleteTask(task.id)} className="opacity-0 group-hover:opacity-100 text-red-400/60 hover:text-red-400 transition-all">
                        <Trash2 size={13} />
                      </button>
                    </div>
                    {/* Status switcher */}
                    <div className="flex gap-1 mt-3 pt-3 border-t border-dark-border">
                      {COLS.map(c => (
                        <button key={c.key} onClick={() => updateTask(task.id, { status: c.key })}
                          className={`flex-1 text-[10px] py-1 rounded-lg transition-all ${task.status === c.key ? 'text-white font-semibold' : 'text-white/30 hover:text-white/60'}`}
                          style={{ background: task.status === c.key ? `${c.color}25` : 'transparent' }}>
                          {c.label.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </Card>
                ))}
                {colTasks.length === 0 && (
                  <div className="border-2 border-dashed border-dark-border rounded-2xl h-24 flex items-center justify-center text-white/20 text-xs">
                    Empty
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="New Task">
        <div className="space-y-4">
          <div>
            <label className="text-xs text-white/40 mb-1.5 block">Task Title *</label>
            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40"
              placeholder="What needs to be done?" />
          </div>
          <div>
            <label className="text-xs text-white/40 mb-1.5 block">Description</label>
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40 resize-none"
              rows={3} placeholder="Optional details..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-white/40 mb-1.5 block">Priority</label>
              <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value as TaskPriority }))}
                className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-white/40 mb-1.5 block">Due Date</label>
              <input type="date" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
                className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40" />
            </div>
          </div>
          <Button className="w-full" onClick={submit}>Add Task</Button>
        </div>
      </Modal>
    </div>
  )
}
