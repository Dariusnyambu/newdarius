'use client'
import { useState } from 'react'
import { Plus, Trash2, Sparkles } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { uid, formatDate } from '@/lib/utils'
import type { ContentPlatform, ContentStatus } from '@/types'

const PLATFORMS: { key: ContentPlatform; label: string; emoji: string; color: string }[] = [
  { key: 'instagram', label: 'Instagram', emoji: '📸', color: '#E1306C' },
  { key: 'tiktok', label: 'TikTok', emoji: '🎵', color: '#69C9D0' },
  { key: 'x', label: 'X (Twitter)', emoji: '✖️', color: '#FFFFFF' },
  { key: 'all', label: 'All Platforms', emoji: '📡', color: '#D4AF37' },
]

const STATUS_COLORS: Record<ContentStatus, string> = {
  idea: '#374151', draft: '#3B82F6', scheduled: '#F59E0B', posted: '#10B981'
}

export default function ContentPage() {
  const { contentPosts, addContentPost, updateContentPost, deleteContentPost } = useAppStore()
  const [modal, setModal] = useState(false)
  const [aiModal, setAiModal] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiResult, setAiResult] = useState('')
  const [aiPrompt, setAiPrompt] = useState('')
  const [form, setForm] = useState({ title: '', body: '', platform: 'instagram' as ContentPlatform, status: 'idea' as ContentStatus, scheduledDate: '' })
  const [filterPlatform, setFilterPlatform] = useState<ContentPlatform | 'all'>('all')

  const filtered = filterPlatform === 'all' ? contentPosts : contentPosts.filter(p => p.platform === filterPlatform || p.platform === 'all')

  function submit() {
    if (!form.title.trim()) return
    addContentPost({ id: uid(), ...form, createdAt: new Date().toISOString() })
    setForm({ title: '', body: '', platform: 'instagram', status: 'idea', scheduledDate: '' })
    setModal(false)
  }

  async function generateAIContent() {
    if (!aiPrompt.trim()) return
    setAiLoading(true)
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-6',
          max_tokens: 1000,
          messages: [{
            role: 'user',
            content: `You are a social media content creator for Darius, a web developer and designer running Royal Graphix in Nairobi, Kenya.
Create engaging social media content based on this idea: "${aiPrompt}"
Format: Write 3 variations — one for Instagram (visual + hashtags), one for TikTok (hook-first), one for X (punchy, max 280 chars).
Keep it authentic, confident, and relevant to web design / digital business in Kenya.`
          }]
        })
      })
      const data = await res.json()
      const text = data.content?.map((b: { type: string; text?: string }) => b.text || '').join('') || 'Failed to generate.'
      setAiResult(text)
    } catch {
      setAiResult('Could not generate content. Try again.')
    } finally {
      setAiLoading(false)
    }
  }

  const byStatus = (status: ContentStatus) => filtered.filter(p => p.status === status)

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Content Creator</h1>
          <p className="text-white/40 text-sm mt-1">{contentPosts.length} posts · manage your social media</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setAiModal(true)}>
            <Sparkles size={15} /> AI Write
          </Button>
          <Button onClick={() => setModal(true)}><Plus size={16} />New Post</Button>
        </div>
      </div>

      {/* Platform filter */}
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setFilterPlatform('all')}
          className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-all ${filterPlatform === 'all' ? 'bg-gold text-black border-gold' : 'border-dark-border text-white/40 hover:text-white'}`}>
          All
        </button>
        {PLATFORMS.map(p => (
          <button key={p.key} onClick={() => setFilterPlatform(p.key)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-all ${filterPlatform === p.key ? 'text-white border-transparent' : 'border-dark-border text-white/40 hover:text-white'}`}
            style={{ background: filterPlatform === p.key ? `${p.color}30` : 'transparent', borderColor: filterPlatform === p.key ? `${p.color}50` : undefined }}>
            {p.emoji} {p.label}
          </button>
        ))}
      </div>

      {/* Kanban by status */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {(['idea', 'draft', 'scheduled', 'posted'] as ContentStatus[]).map(status => {
          const posts = byStatus(status)
          return (
            <div key={status}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 rounded-full" style={{ background: STATUS_COLORS[status] }} />
                <span className="text-xs font-semibold text-white/50 uppercase tracking-wider capitalize">{status}</span>
                <span className="ml-auto text-xs text-white/25 bg-dark-border px-2 py-0.5 rounded-full">{posts.length}</span>
              </div>
              <div className="space-y-2 min-h-[80px]">
                {posts.map(post => {
                  const platform = PLATFORMS.find(p => p.key === post.platform)
                  return (
                    <Card key={post.id} className="group">
                      <div className="flex items-start justify-between gap-1 mb-2">
                        <span className="text-base">{platform?.emoji}</span>
                        <button onClick={() => deleteContentPost(post.id)} className="opacity-0 group-hover:opacity-100 text-red-400/60 hover:text-red-400 transition-all">
                          <Trash2 size={12} />
                        </button>
                      </div>
                      <div className="text-xs font-medium text-white leading-snug mb-2">{post.title}</div>
                      {post.body && <p className="text-[10px] text-white/30 mb-2 line-clamp-2">{post.body}</p>}
                      {post.scheduledDate && <div className="text-[10px] text-gold">{formatDate(post.scheduledDate)}</div>}
                      {/* Status moves */}
                      <div className="flex gap-1 mt-2 pt-2 border-t border-dark-border">
                        {(['idea','draft','scheduled','posted'] as ContentStatus[]).map(s => (
                          <button key={s} onClick={() => updateContentPost(post.id, { status: s })}
                            className={`flex-1 text-[9px] py-0.5 rounded transition-all ${post.status === s ? 'text-white' : 'text-white/20 hover:text-white/40'}`}
                            style={{ background: post.status === s ? `${STATUS_COLORS[s]}25` : 'transparent' }}>
                            {s[0].toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </Card>
                  )
                })}
                {posts.length === 0 && (
                  <div className="border-2 border-dashed border-dark-border rounded-2xl h-16 flex items-center justify-center text-white/20 text-[10px]">empty</div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* New Post Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="New Post">
        <div className="space-y-4">
          <div>
            <label className="text-xs text-white/40 mb-1.5 block">Title / Idea *</label>
            <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40"
              placeholder="e.g. Show behind the scenes of a client project" />
          </div>
          <div>
            <label className="text-xs text-white/40 mb-1.5 block">Content / Caption</label>
            <textarea value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40 resize-none"
              rows={4} placeholder="Write your post or caption..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-white/40 mb-1.5 block">Platform</label>
              <select value={form.platform} onChange={e => setForm(f => ({ ...f, platform: e.target.value as ContentPlatform }))}
                className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40">
                {PLATFORMS.map(p => <option key={p.key} value={p.key}>{p.emoji} {p.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-white/40 mb-1.5 block">Status</label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as ContentStatus }))}
                className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40">
                <option value="idea">💡 Idea</option>
                <option value="draft">✏️ Draft</option>
                <option value="scheduled">📅 Scheduled</option>
                <option value="posted">✅ Posted</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs text-white/40 mb-1.5 block">Schedule Date</label>
            <input type="date" value={form.scheduledDate} onChange={e => setForm(f => ({ ...f, scheduledDate: e.target.value }))}
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40" />
          </div>
          <Button className="w-full" onClick={submit}>Add Post</Button>
        </div>
      </Modal>

      {/* AI Write Modal */}
      <Modal open={aiModal} onClose={() => { setAiModal(false); setAiResult('') }} title="✨ AI Content Generator">
        <div className="space-y-4">
          <p className="text-xs text-white/40">Describe what you want to post about. AI will write 3 platform-specific variations.</p>
          <div>
            <label className="text-xs text-white/40 mb-1.5 block">Your Idea</label>
            <textarea value={aiPrompt} onChange={e => setAiPrompt(e.target.value)}
              className="w-full bg-dark-muted border border-dark-border rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-gold/40 resize-none"
              rows={3} placeholder="e.g. I just delivered a church website for a client in Nairobi — show my process" />
          </div>
          <Button className="w-full" onClick={generateAIContent} disabled={aiLoading}>
            {aiLoading ? <><Sparkles size={14} className="animate-spin" /> Generating...</> : <><Sparkles size={14} /> Generate Content</>}
          </Button>
          {aiResult && (
            <div className="bg-dark-muted border border-dark-border rounded-xl p-4 text-xs text-white/70 leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto">
              {aiResult}
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}
